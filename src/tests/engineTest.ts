/**
 * ============================================================================
 * PRUEBA DEL MOTOR PRINCIPAL DE HOMEFLOW
 * ============================================================================
 *
 * Este script prueba el flujo completo:
 * 1. Creación de usuario y perfil TCC
 * 2. Almacenamiento de datos en IndexedDB
 * 3. Motor de recomendación según estado emocional
 * 4. Aprendizaje de patrones después de completar tareas
 * 5. Integración perfil TCC + patterns en recomendaciones
 *
 * Ejecutar con: npx tsx src/tests/engineTest.ts
 */

import { db, type UserTCCProfile, type UserPatterns, type ActivityLog, type MoodLevel, type RouteType } from '../db/database';
import { TaskRecommendationEngine, type UserState, type ScoredTask } from '../db/engines/TaskRecommendationEngine';
import { TaskRecommendationService } from '../services/taskRecommendationService';
import { UserPatternsLearningService } from '../services/userPatternsLearning';
import { seedTasksIfNeeded } from '../db/seed/taskLibrary';
import { getOrCreateUser } from '../db/operations/users';

// ============================================================================
// CONFIGURACIÓN DE PRUEBA
// ============================================================================

const TEST_USER_ID = 'test-user-engine-validation';

interface TestResult {
  testName: string;
  passed: boolean;
  details: string;
  data?: unknown;
}

const results: TestResult[] = [];

function logResult(testName: string, passed: boolean, details: string, data?: unknown) {
  results.push({ testName, passed, details, data });
  const emoji = passed ? '✅' : '❌';
  console.log(`${emoji} ${testName}: ${details}`);
  if (data && !passed) {
    console.log('   Data:', JSON.stringify(data, null, 2).substring(0, 500));
  }
}

// ============================================================================
// PRUEBA 1: CREACIÓN DE USUARIO EN TABLA CENTRAL
// ============================================================================

async function testUserCreation(): Promise<void> {
  console.log('\n📋 PRUEBA 1: Creación de Usuario');
  console.log('─'.repeat(50));

  try {
    // Limpiar usuario de prueba anterior si existe
    await db.users.delete(TEST_USER_ID);
    await db.userTCCProfiles.where('userId').equals(TEST_USER_ID).delete();
    await db.userPatterns.delete(TEST_USER_ID);
    await db.userProgress.delete(TEST_USER_ID);
    await db.activityLogs.where('userId').equals(TEST_USER_ID).delete();

    // Crear usuario
    const userProgress = await getOrCreateUser(TEST_USER_ID);

    // Verificar que se creó correctamente
    const user = await db.users.get(TEST_USER_ID);

    if (user && userProgress) {
      logResult(
        'Crear usuario en tabla central',
        true,
        `Usuario ${TEST_USER_ID} creado correctamente`,
        { userId: user.id, createdAt: user.createdAt }
      );
    } else {
      logResult(
        'Crear usuario en tabla central',
        false,
        'No se pudo crear el usuario o el progreso'
      );
    }

    // Verificar userProgress
    const progress = await db.userProgress.get(TEST_USER_ID);
    if (progress) {
      logResult(
        'Crear UserProgress inicial',
        progress.currentStreak === 0 && progress.totalTasksCompleted === 0,
        `Streak: ${progress.currentStreak}, Tasks: ${progress.totalTasksCompleted}`
      );
    } else {
      logResult('Crear UserProgress inicial', false, 'UserProgress no encontrado');
    }

  } catch (error) {
    logResult('Crear usuario en tabla central', false, `Error: ${error}`);
  }
}

// ============================================================================
// PRUEBA 2: CREACIÓN DE PERFIL TCC (CUESTIONARIO INICIAL)
// ============================================================================

async function testTCCProfileCreation(): Promise<void> {
  console.log('\n📋 PRUEBA 2: Creación de Perfil TCC');
  console.log('─'.repeat(50));

  try {
    // Simular respuestas del cuestionario inicial
    const tccProfile: UserTCCProfile = {
      userId: TEST_USER_ID,
      mainDifficulty: 'energy',           // "Encontrar energía para empezar"
      reportedEnergyPeakTime: 'morning',  // "Mañanas"
      workStyle: 'micro',                  // "Paso a paso"
      emotionalBarrier: 'anxiety',         // "Ansiedad/Abrumamiento"
      effectiveTechniques: [],             // Se llena con el tiempo
      activeGoals: [],
      customTips: [],
      createdAt: new Date(),
      lastUpdated: new Date()
    };

    await db.userTCCProfiles.add(tccProfile);

    // Verificar que se guardó
    const savedProfile = await db.userTCCProfiles
      .where('userId')
      .equals(TEST_USER_ID)
      .first();

    if (savedProfile) {
      logResult(
        'Guardar perfil TCC en BD',
        true,
        `Perfil guardado con mainDifficulty=${savedProfile.mainDifficulty}`,
        {
          mainDifficulty: savedProfile.mainDifficulty,
          workStyle: savedProfile.workStyle,
          emotionalBarrier: savedProfile.emotionalBarrier
        }
      );

      // Verificar campos específicos
      logResult(
        'Campos TCC correctos',
        savedProfile.mainDifficulty === 'energy' &&
        savedProfile.workStyle === 'micro' &&
        savedProfile.emotionalBarrier === 'anxiety',
        'Todos los campos del cuestionario guardados correctamente'
      );
    } else {
      logResult('Guardar perfil TCC en BD', false, 'Perfil no encontrado');
    }

  } catch (error) {
    logResult('Guardar perfil TCC en BD', false, `Error: ${error}`);
  }
}

// ============================================================================
// PRUEBA 3: MOTOR DE RECOMENDACIÓN - ESTADO ABRUMADO
// ============================================================================

async function testRecommendationEngineOverwhelmed(): Promise<void> {
  console.log('\n📋 PRUEBA 3: Motor de Recomendación - Estado ABRUMADO');
  console.log('─'.repeat(50));

  try {
    // Asegurar que hay tareas en la BD
    await seedTasksIfNeeded();

    const engine = new TaskRecommendationEngine();

    // Estado: Usuario abrumado
    const userState: UserState = {
      timestamp: new Date(),
      intention: 'overwhelmed',
      energyLevel: 'low',
      barrier: 'overwhelmed'
    };

    const recommendations = await engine.recommendTasks(userState, TEST_USER_ID, 5);

    if (recommendations.length > 0) {
      logResult(
        'Obtener recomendaciones para estado abrumado',
        true,
        `${recommendations.length} tareas recomendadas`,
        recommendations.map(r => ({ title: r.task.title, score: r.score, isMicro: r.task.isMicroTask }))
      );

      // Verificar que son micro-tareas (la estrategia para abrumado)
      const allMicroOrLowEffort = recommendations.every(
        r => r.task.isMicroTask || r.task.effortLevel === 'micro'
      );
      logResult(
        'Todas son micro-tareas (estrategia TCC correcta)',
        allMicroOrLowEffort,
        allMicroOrLowEffort
          ? 'Filtro correcto: solo micro-tareas para estado abrumado'
          : 'ERROR: Se incluyeron tareas de mayor esfuerzo'
      );

      // Verificar que no requieren decisiones
      const noDecisions = recommendations.every(r => !r.task.requiresDecisions);
      logResult(
        'Ninguna requiere decisiones (minimizar carga cognitiva)',
        noDecisions,
        noDecisions
          ? 'Filtro correcto: sin tareas que requieran decidir'
          : 'ERROR: Se incluyeron tareas con decisiones'
      );

    } else {
      logResult('Obtener recomendaciones para estado abrumado', false, 'No se obtuvieron recomendaciones');
    }

  } catch (error) {
    logResult('Motor de recomendación - abrumado', false, `Error: ${error}`);
  }
}

// ============================================================================
// PRUEBA 4: MOTOR DE RECOMENDACIÓN - CON ENERGÍA
// ============================================================================

async function testRecommendationEngineWithEnergy(): Promise<void> {
  console.log('\n📋 PRUEBA 4: Motor de Recomendación - Estado CON ENERGÍA');
  console.log('─'.repeat(50));

  try {
    const engine = new TaskRecommendationEngine();

    // Estado: Usuario con energía, tiempo disponible
    const userState: UserState = {
      timestamp: new Date(),
      intention: 'have_energy',
      availableTime: '15-20',
      energyLevel: 'medium'
    };

    const recommendations = await engine.recommendTasks(userState, TEST_USER_ID, 5);

    if (recommendations.length > 0) {
      logResult(
        'Obtener recomendaciones para estado con energía',
        true,
        `${recommendations.length} tareas recomendadas`,
        recommendations.map(r => ({
          title: r.task.title,
          score: r.score,
          impact: r.task.impactLevel,
          effort: r.task.effortLevel
        }))
      );

      // Verificar que prioriza impacto medio/alto (capitalizar momentum)
      const hasHighImpact = recommendations.some(
        r => r.task.impactLevel === 'high' || r.task.impactLevel === 'medium'
      );
      logResult(
        'Incluye tareas de impacto medio/alto (capitalizar energía)',
        hasHighImpact,
        hasHighImpact
          ? 'Estrategia correcta: aprovechar momentum'
          : 'ADVERTENCIA: No hay tareas de alto impacto'
      );

    } else {
      logResult('Obtener recomendaciones con energía', false, 'No se obtuvieron recomendaciones');
    }

  } catch (error) {
    logResult('Motor de recomendación - con energía', false, `Error: ${error}`);
  }
}

// ============================================================================
// PRUEBA 5: SIMULACIÓN DE COMPLETAR TAREA + APRENDIZAJE DE PATRONES
// ============================================================================

async function testTaskCompletionAndLearning(): Promise<void> {
  console.log('\n📋 PRUEBA 5: Completar Tarea y Aprendizaje de Patrones');
  console.log('─'.repeat(50));

  try {
    // Obtener una tarea para "completar"
    const task = await db.tasks.get('task_bedroom_make_bed');

    if (!task) {
      logResult('Obtener tarea de prueba', false, 'Tarea no encontrada');
      return;
    }

    // Crear activity log simulando completar la tarea
    const activityLog: ActivityLog = {
      id: `test_log_${Date.now()}`,
      userId: TEST_USER_ID,
      taskId: task.id,
      startTime: new Date(Date.now() - 5 * 60 * 1000), // Hace 5 minutos
      endTime: new Date(),
      completed: true,
      actualMinutes: 3,
      moodBefore: 'bad' as MoodLevel,      // Empezó sintiéndose mal
      moodAfter: 'good' as MoodLevel,       // Terminó sintiéndose bien
      moodImprovement: 2,                    // Mejora de 2 puntos
      routeUsed: 'overwhelmed' as RouteType
    };

    await db.activityLogs.add(activityLog);

    logResult(
      'Guardar ActivityLog',
      true,
      `Log guardado: ${activityLog.id}`,
      { moodBefore: activityLog.moodBefore, moodAfter: activityLog.moodAfter, improvement: activityLog.moodImprovement }
    );

    // Ejecutar el servicio de aprendizaje de patrones
    await UserPatternsLearningService.updateAfterTaskCompletion(
      TEST_USER_ID,
      activityLog,
      task.category,      // 'organizing'
      task.estimatedMinutes,
      task.isMicroTask,
      'overwhelmed'
    );

    // Verificar que se actualizaron los patrones
    const patterns = await db.userPatterns.get(TEST_USER_ID);

    if (patterns) {
      logResult(
        'Crear/Actualizar UserPatterns',
        true,
        `Patterns actualizados: ${patterns.totalTasksCompleted} tareas completadas`,
        {
          totalTasksCompleted: patterns.totalTasksCompleted,
          preferredTaskTypes: patterns.preferredTaskTypes,
          successfulTimeSlots: patterns.successfulTimeSlots
        }
      );

      // Verificar que se agregó a preferredTaskTypes (porque mejoró el mood)
      const addedToPreferred = patterns.preferredTaskTypes.includes(task.category);
      logResult(
        'Aprendizaje: Categoría agregada a preferidas',
        addedToPreferred,
        addedToPreferred
          ? `${task.category} agregada porque mejoró el mood`
          : 'No se agregó la categoría (puede ser por lógica de umbrales)'
      );

    } else {
      logResult('Crear UserPatterns', false, 'Patterns no encontrados');
    }

    // Verificar que se actualizó el perfil TCC con técnicas efectivas
    const tccProfile = await db.userTCCProfiles
      .where('userId')
      .equals(TEST_USER_ID)
      .first();

    if (tccProfile) {
      const hasMicroTasksTechnique = tccProfile.effectiveTechniques.includes('micro_tasks');
      logResult(
        'Aprendizaje: Técnica TCC detectada como efectiva',
        hasMicroTasksTechnique,
        hasMicroTasksTechnique
          ? 'micro_tasks agregada a effectiveTechniques'
          : 'Técnica no agregada (puede requerir más datos)'
      );
    }

  } catch (error) {
    logResult('Completar tarea y aprendizaje', false, `Error: ${error}`);
  }
}

// ============================================================================
// PRUEBA 6: RECOMENDACIÓN PERSONALIZADA CON PERFIL TCC
// ============================================================================

async function testPersonalizedRecommendation(): Promise<void> {
  console.log('\n📋 PRUEBA 6: Recomendación Personalizada con Perfil TCC');
  console.log('─'.repeat(50));

  try {
    // Usar el TaskRecommendationService que integra perfil TCC + patterns
    const recommendation = await TaskRecommendationService.getRecommendation({
      emotionalState: 'overwhelmed',
      barrier: 'anxiety',
      userContext: {
        userId: TEST_USER_ID,
        rooms: ['bedroom', 'bathroom', 'kitchen', 'living_room'],
        completedTasksCount: 1,
        completedToday: 1,
        lastTask: {
          room: 'bedroom',
          type: 'organizing',
          completedAt: new Date()
        },
        preferredTimes: ['morning'],
        energyPatterns: [{ time: 'morning', level: 'medium' }],
        preferences: {
          taskTypes: ['organizing', 'cleaning'],
          avoidances: []
        },
        timeOfDay: 'morning',
        currentLocation: 'bedroom',
        availableTime: 10,
        recentSuccesses: true
      }
    });

    logResult(
      'Obtener recomendación personalizada',
      !!recommendation.id,
      `Tarea recomendada: "${recommendation.title}"`,
      {
        title: recommendation.title,
        duration: recommendation.duration,
        effort: recommendation.effort,
        score: recommendation.score
      }
    );

    // Verificar explicación personalizada
    const hasExplanation = recommendation.explanation.length > 50;
    logResult(
      'Explicación TCC personalizada generada',
      hasExplanation,
      hasExplanation
        ? `Explicación: "${recommendation.explanation.substring(0, 100)}..."`
        : 'Explicación muy corta o vacía'
    );

    // Verificar principio TCC
    const hasTCCPrinciple = recommendation.tccPrinciple.length > 10;
    logResult(
      'Principio TCC aplicado',
      hasTCCPrinciple,
      `Principio: "${recommendation.tccPrinciple}"`
    );

    // Verificar reasoning
    const hasReasoning = recommendation.reasoning.length > 0;
    logResult(
      'Razonamiento de recomendación',
      hasReasoning,
      `${recommendation.reasoning.length} razones generadas`,
      recommendation.reasoning.slice(0, 3)
    );

    // Verificar alternativas
    const hasAlternatives = recommendation.alternatives.length > 0;
    logResult(
      'Alternativas generadas',
      hasAlternatives,
      `${recommendation.alternatives.length} alternativas disponibles`
    );

  } catch (error) {
    logResult('Recomendación personalizada', false, `Error: ${error}`);
  }
}

// ============================================================================
// PRUEBA 7: COMPARACIÓN PERFIL DECLARADO VS DETECTADO
// ============================================================================

async function testProfileVsPatternComparison(): Promise<void> {
  console.log('\n📋 PRUEBA 7: Comparación Perfil Declarado vs Detectado');
  console.log('─'.repeat(50));

  try {
    const tccProfile = await db.userTCCProfiles
      .where('userId')
      .equals(TEST_USER_ID)
      .first();

    const patterns = await db.userPatterns.get(TEST_USER_ID);

    if (tccProfile && patterns) {
      // Comparar hora de energía declarada vs detectada
      console.log('\n  📊 Comparación de datos:');
      console.log(`     Hora energía DECLARADA (TCC):  ${tccProfile.reportedEnergyPeakTime}`);
      console.log(`     Hora energía DETECTADA:        ${patterns.detectedEnergyPeakTime || 'Aún no hay suficientes datos'}`);
      console.log(`     Estilo de trabajo DECLARADO:   ${tccProfile.workStyle}`);
      console.log(`     Tipos preferidos DETECTADOS:   ${patterns.preferredTaskTypes.join(', ') || 'Ninguno aún'}`);
      console.log(`     Tareas completadas:            ${patterns.totalTasksCompleted}`);
      console.log(`     Consistency score:             ${patterns.consistencyScore}%`);

      logResult(
        'Perfiles separados correctamente',
        tccProfile.userId === patterns.userId,
        'TCC Profile (declarado) y UserPatterns (detectado) almacenados por separado'
      );

      // Si hay suficientes datos, verificar si coinciden o difieren
      if (patterns.detectedEnergyPeakTime) {
        const match = tccProfile.reportedEnergyPeakTime === patterns.detectedEnergyPeakTime;
        logResult(
          'Hora de energía coincide',
          true, // No es error que no coincidan, es información
          match
            ? 'El usuario actúa como declaró'
            : `Contradicción detectada: declara ${tccProfile.reportedEnergyPeakTime}, actúa ${patterns.detectedEnergyPeakTime}`
        );
      }

    } else {
      logResult(
        'Comparación perfil vs patterns',
        false,
        `TCC Profile: ${!!tccProfile}, Patterns: ${!!patterns}`
      );
    }

  } catch (error) {
    logResult('Comparación perfil vs patterns', false, `Error: ${error}`);
  }
}

// ============================================================================
// PRUEBA 8: FILTROS TCC SEGÚN BARRERA EMOCIONAL
// ============================================================================

async function testTCCFiltersForBarriers(): Promise<void> {
  console.log('\n📋 PRUEBA 8: Filtros TCC según Barrera Emocional');
  console.log('─'.repeat(50));

  const engine = new TaskRecommendationEngine();

  // Test para cada tipo de barrera
  const barriers: Array<{ barrier: string; expectedBehavior: string }> = [
    { barrier: 'no_energy', expectedBehavior: 'Tareas sin movimiento físico' },
    { barrier: 'dont_know_first', expectedBehavior: 'Dirección clara, sin parálisis' },
    { barrier: 'too_much', expectedBehavior: 'Micro-tareas de máximo 2 min' },
    { barrier: 'anxiety', expectedBehavior: 'Tareas previamente completadas (familiares)' }
  ];

  for (const { barrier, expectedBehavior } of barriers) {
    try {
      const userState: UserState = {
        timestamp: new Date(),
        intention: 'hard_to_start',
        barrier: barrier as any,
        energyLevel: 'low'
      };

      const recommendations = await engine.recommendTasks(userState, TEST_USER_ID, 3);

      logResult(
        `Barrera: ${barrier}`,
        recommendations.length > 0,
        `${recommendations.length} recomendaciones. Comportamiento esperado: ${expectedBehavior}`
      );

    } catch (error) {
      logResult(`Barrera: ${barrier}`, false, `Error: ${error}`);
    }
  }
}

// ============================================================================
// LIMPIEZA Y RESUMEN
// ============================================================================

async function cleanup(): Promise<void> {
  console.log('\n🧹 Limpiando datos de prueba...');

  try {
    await db.activityLogs.where('userId').equals(TEST_USER_ID).delete();
    await db.userPatterns.delete(TEST_USER_ID);
    await db.userTCCProfiles.where('userId').equals(TEST_USER_ID).delete();
    await db.userProgress.delete(TEST_USER_ID);
    await db.users.delete(TEST_USER_ID);
    console.log('   Datos de prueba eliminados correctamente');
  } catch (error) {
    console.log('   Error al limpiar:', error);
  }
}

function printSummary(): void {
  console.log('\n' + '═'.repeat(60));
  console.log(' RESUMEN DE PRUEBAS DEL MOTOR');
  console.log('═'.repeat(60));

  const passed = results.filter(r => r.passed).length;
  const failed = results.filter(r => !r.passed).length;
  const total = results.length;

  console.log(`\n  Total de pruebas: ${total}`);
  console.log(`  ✅ Pasadas: ${passed}`);
  console.log(`  ❌ Fallidas: ${failed}`);
  console.log(`  📊 Tasa de éxito: ${Math.round((passed / total) * 100)}%`);

  if (failed > 0) {
    console.log('\n  Pruebas fallidas:');
    results.filter(r => !r.passed).forEach(r => {
      console.log(`    - ${r.testName}: ${r.details}`);
    });
  }

  console.log('\n' + '═'.repeat(60));

  if (failed === 0) {
    console.log('  🎉 ¡TODAS LAS PRUEBAS PASARON!');
    console.log('  El motor de HomeFlow funciona correctamente.');
  } else {
    console.log('  ⚠️  Algunas pruebas fallaron. Revisar los errores arriba.');
  }

  console.log('═'.repeat(60) + '\n');
}

// ============================================================================
// EJECUTAR TODAS LAS PRUEBAS
// ============================================================================

async function runAllTests(): Promise<void> {
  console.log('╔══════════════════════════════════════════════════════════╗');
  console.log('║     PRUEBAS DEL MOTOR PRINCIPAL DE HOMEFLOW              ║');
  console.log('║     Testing: Perfil TCC + Patterns + Recomendaciones     ║');
  console.log('╚══════════════════════════════════════════════════════════╝');

  await testUserCreation();
  await testTCCProfileCreation();
  await testRecommendationEngineOverwhelmed();
  await testRecommendationEngineWithEnergy();
  await testTaskCompletionAndLearning();
  await testPersonalizedRecommendation();
  await testProfileVsPatternComparison();
  await testTCCFiltersForBarriers();

  printSummary();

  // Preguntar si limpiar datos (por defecto no limpiar para inspección)
  // await cleanup();
}

// Ejecutar
runAllTests().catch(console.error);
