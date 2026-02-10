/**
 * Operaciones de Base de Datos - Jerarquía de Exposición
 *
 * La Exposición Gradual es una técnica TCC para superar evitaciones.
 * Se crea una "escalera" de situaciones de menor a mayor dificultad,
 * y se van enfrentando una a una hasta dominarlas.
 *
 * Principio TCC: "La evitación mantiene el miedo. La exposición lo reduce."
 */

import { db, ExposureHierarchy, ExposureHierarchyLevel, TCCTechnique } from '../database';
import { validateUserId } from './validators';

// ============================================================================
// TIPOS DE JERARQUÍAS PREDEFINIDAS
// ============================================================================

export const HIERARCHY_TEMPLATES = {
  messy_room: {
    id: 'messy_room',
    name: 'Habitación desordenada',
    description: 'Para cuando el desorden te paraliza',
    emoji: '🏠',
    targetBehavior: 'Limpiar habitación completa',
    defaultLevels: [
      { description: 'Mirar el cuarto sin juzgar', predictedAnxiety: 20, predictedDifficulty: 2 },
      { description: 'Identificar UNA cosa pequeña', predictedAnxiety: 30, predictedDifficulty: 3 },
      { description: 'Ordenar 1 cosa (2 min)', predictedAnxiety: 35, predictedDifficulty: 3 },
      { description: 'Zona pequeña (5 min)', predictedAnxiety: 45, predictedDifficulty: 5 },
      { description: 'Zona mediana (10 min)', predictedAnxiety: 55, predictedDifficulty: 6 },
      { description: 'Sesión completa (20 min)', predictedAnxiety: 70, predictedDifficulty: 8 },
    ],
  },
  difficult_task: {
    id: 'difficult_task',
    name: 'Tarea difícil/abrumadora',
    description: 'Para tareas que parecen imposibles',
    emoji: '📋',
    targetBehavior: 'Completar tarea pendiente',
    defaultLevels: [
      { description: 'Nombrar la tarea en voz alta', predictedAnxiety: 15, predictedDifficulty: 2 },
      { description: 'Abrir/Preparar materiales', predictedAnxiety: 25, predictedDifficulty: 3 },
      { description: 'Identificar el primer paso', predictedAnxiety: 30, predictedDifficulty: 3 },
      { description: 'Hacer 2 minutos', predictedAnxiety: 40, predictedDifficulty: 4 },
      { description: 'Hacer 5 minutos', predictedAnxiety: 50, predictedDifficulty: 5 },
      { description: 'Hacer 15 minutos', predictedAnxiety: 60, predictedDifficulty: 6 },
      { description: 'Completar una parte', predictedAnxiety: 75, predictedDifficulty: 8 },
    ],
  },
  email_inbox: {
    id: 'email_inbox',
    name: 'Bandeja de entrada llena',
    description: 'Para cuando los emails te abruman',
    emoji: '📧',
    targetBehavior: 'Procesar emails pendientes',
    defaultLevels: [
      { description: 'Abrir la bandeja', predictedAnxiety: 20, predictedDifficulty: 2 },
      { description: 'Borrar 3 spam', predictedAnxiety: 25, predictedDifficulty: 2 },
      { description: 'Leer 1 email fácil', predictedAnxiety: 35, predictedDifficulty: 3 },
      { description: 'Responder 1 email corto', predictedAnxiety: 45, predictedDifficulty: 4 },
      { description: 'Procesar 5 emails', predictedAnxiety: 55, predictedDifficulty: 5 },
      { description: 'Sesión de 15 min', predictedAnxiety: 70, predictedDifficulty: 7 },
    ],
  },
  custom: {
    id: 'custom',
    name: 'Crear mi propia escalera',
    description: 'Diseña tu jerarquía personalizada',
    emoji: '✨',
    targetBehavior: '',
    defaultLevels: [],
  },
} as const;

export type HierarchyTemplateId = keyof typeof HIERARCHY_TEMPLATES;

// ============================================================================
// ESTADOS DE NIVEL
// ============================================================================

export const LEVEL_STATUS = {
  locked: {
    id: 'locked',
    name: 'Bloqueado',
    emoji: '🔒',
    description: 'Aún no disponible',
  },
  available: {
    id: 'available',
    name: 'Disponible',
    emoji: '🎯',
    description: 'Listo para intentar',
  },
  in_progress: {
    id: 'in_progress',
    name: 'En progreso',
    emoji: '⏳',
    description: 'Trabajando en esto',
  },
  completed: {
    id: 'completed',
    name: 'Completado',
    emoji: '✅',
    description: '¡Lo lograste!',
  },
} as const;

export type LevelStatus = 'locked' | 'available' | 'in_progress' | 'completed';

// ============================================================================
// OPERACIONES CRUD
// ============================================================================

/**
 * Crea una nueva jerarquía de exposición
 */
export async function createExposureHierarchy(
  hierarchy: Omit<ExposureHierarchy, 'id'>
): Promise<number> {
  await validateUserId(hierarchy.userId);

  const id = await db.exposureHierarchies.add({
    ...hierarchy,
    startedAt: hierarchy.startedAt || new Date(),
  });

  return id as number;
}

/**
 * Crea una jerarquía desde una plantilla
 */
export async function createHierarchyFromTemplate(
  userId: string,
  templateId: HierarchyTemplateId,
  customizations?: {
    targetBehavior?: string;
    targetSpace?: string;
  }
): Promise<number> {
  const template = HIERARCHY_TEMPLATES[templateId];

  if (!template) {
    throw new Error(`Template ${templateId} not found`);
  }

  // Crear niveles desde la plantilla
  const levels: ExposureHierarchyLevel[] = template.defaultLevels.map((level, index) => ({
    id: `level-${Date.now()}-${index}`,
    order: index + 1,
    description: level.description,
    predictedAnxiety: level.predictedAnxiety,
    predictedDifficulty: level.predictedDifficulty,
    status: index === 0 ? 'available' : 'locked',
    attempts: [],
    successCriteria: {
      minAttempts: 2,
      maxAnxietyThreshold: 30,
    },
  }));

  const hierarchy: Omit<ExposureHierarchy, 'id'> = {
    userId,
    targetBehavior: customizations?.targetBehavior || template.targetBehavior,
    targetSpace: customizations?.targetSpace,
    levels,
    currentLevelIndex: 0,
    startedAt: new Date(),
    totalAttempts: 0,
    totalSuccesses: 0,
    avgAnxietyReduction: 0,
    status: 'active',
  };

  return createExposureHierarchy(hierarchy);
}

/**
 * Obtiene una jerarquía por ID
 */
export async function getExposureHierarchy(
  id: number
): Promise<ExposureHierarchy | undefined> {
  return db.exposureHierarchies.get(id);
}

/**
 * Obtiene todas las jerarquías de un usuario
 */
export async function getUserExposureHierarchies(
  userId: string,
  options?: {
    activeOnly?: boolean;
    includeCompleted?: boolean;
  }
): Promise<ExposureHierarchy[]> {
  await validateUserId(userId);

  let results = await db.exposureHierarchies
    .where('userId')
    .equals(userId)
    .toArray();

  if (options?.activeOnly) {
    results = results.filter((h: ExposureHierarchy) => h.status === 'active');
  }

  if (!options?.includeCompleted) {
    results = results.filter((h: ExposureHierarchy) => h.status !== 'completed');
  }

  return results.sort((a: ExposureHierarchy, b: ExposureHierarchy) =>
    b.startedAt.getTime() - a.startedAt.getTime()
  );
}

/**
 * Actualiza una jerarquía
 */
export async function updateExposureHierarchy(
  id: number,
  updates: Partial<Omit<ExposureHierarchy, 'id' | 'userId'>>
): Promise<void> {
  await db.exposureHierarchies.update(id, updates);
}

/**
 * Elimina una jerarquía
 */
export async function deleteExposureHierarchy(id: number): Promise<void> {
  await db.exposureHierarchies.delete(id);
}

// ============================================================================
// GESTIÓN DE NIVELES
// ============================================================================

/**
 * Registra un intento en un nivel
 */
export async function recordLevelAttempt(
  hierarchyId: number,
  levelIndex: number,
  attempt: {
    completed: boolean;
    anxietyBefore: number;
    anxietyAfter: number;
    notes?: string;
    copingStrategiesUsed?: string[];
  }
): Promise<{
  levelCompleted: boolean;
  nextLevelUnlocked: boolean;
  streakUpdated: number;
  feedback: string;
}> {
  const hierarchy = await getExposureHierarchy(hierarchyId);

  if (!hierarchy) {
    throw new Error('Hierarchy not found');
  }

  if (levelIndex < 0 || levelIndex >= hierarchy.levels.length) {
    throw new Error('Level not found');
  }

  const level = hierarchy.levels[levelIndex];

  // Agregar el intento
  level.attempts.push({
    date: new Date(),
    completed: attempt.completed,
    anxietyBefore: attempt.anxietyBefore,
    anxietyAfter: attempt.anxietyAfter,
    notes: attempt.notes,
    copingStrategiesUsed: attempt.copingStrategiesUsed,
  });

  // Actualizar progreso general
  hierarchy.totalAttempts++;
  if (attempt.completed) {
    hierarchy.totalSuccesses++;
  }

  // Calcular reducción de ansiedad promedio
  const allAttempts = hierarchy.levels.flatMap((l: ExposureHierarchyLevel) => l.attempts);
  const totalReduction = allAttempts.reduce(
    (sum: number, a: { anxietyBefore: number; anxietyAfter: number }) =>
      sum + (a.anxietyBefore - a.anxietyAfter), 0
  );
  hierarchy.avgAnxietyReduction = allAttempts.length > 0
    ? totalReduction / allAttempts.length
    : 0;

  // Determinar si el nivel se completó
  const successfulAttempts = level.attempts.filter((a: { completed: boolean }) => a.completed).length;
  let levelCompleted = false;
  let nextLevelUnlocked = false;

  // Criterio: 2+ intentos exitosos con ansiedad final < umbral
  const meetsSuccessCriteria = successfulAttempts >= level.successCriteria.minAttempts &&
    level.attempts.some((a: { completed: boolean; anxietyAfter: number }) =>
      a.completed && a.anxietyAfter <= level.successCriteria.maxAnxietyThreshold
    );

  if (meetsSuccessCriteria && level.status !== 'completed') {
    levelCompleted = true;
    level.status = 'completed';
    level.completedAt = new Date();

    // Desbloquear siguiente nivel
    if (levelIndex + 1 < hierarchy.levels.length) {
      const nextLevel = hierarchy.levels[levelIndex + 1];
      if (nextLevel.status === 'locked') {
        nextLevel.status = 'available';
        nextLevelUnlocked = true;
        hierarchy.currentLevelIndex = levelIndex + 1;
      }
    } else {
      // Todos los niveles completados
      hierarchy.status = 'completed';
      hierarchy.completedAt = new Date();
    }
  } else if (attempt.completed && level.status === 'available') {
    level.status = 'in_progress';
  }

  // Generar feedback
  let feedback = '';
  if (levelCompleted) {
    feedback = '✅ ¡Nivel completado! Puedes avanzar al siguiente.';
  } else if (attempt.completed) {
    feedback = '👍 ¡Buen intento! Sigue practicando.';
  } else if (attempt.anxietyAfter < attempt.anxietyBefore) {
    feedback = '💪 Tu ansiedad bajó. ¡Eso es progreso!';
  } else {
    feedback = '🌱 Cada intento cuenta. La exposición funciona con la práctica.';
  }

  // Guardar cambios
  await updateExposureHierarchy(hierarchyId, {
    levels: hierarchy.levels,
    currentLevelIndex: hierarchy.currentLevelIndex,
    totalAttempts: hierarchy.totalAttempts,
    totalSuccesses: hierarchy.totalSuccesses,
    avgAnxietyReduction: hierarchy.avgAnxietyReduction,
    status: hierarchy.status,
    completedAt: hierarchy.completedAt,
  });

  return {
    levelCompleted,
    nextLevelUnlocked,
    streakUpdated: hierarchy.totalSuccesses,
    feedback,
  };
}

// ============================================================================
// ANÁLISIS Y ESTADÍSTICAS
// ============================================================================

/**
 * Calcula el progreso de una jerarquía
 */
export function calculateHierarchyProgress(
  hierarchy: ExposureHierarchy
): {
  percentComplete: number;
  averageAnxietyReduction: number;
  totalTimeSpent: number;
} {
  const totalLevels = hierarchy.levels.length;
  const completedLevels = hierarchy.levels.filter(
    (l: ExposureHierarchyLevel) => l.status === 'completed'
  ).length;

  return {
    percentComplete: totalLevels > 0 ? Math.round((completedLevels / totalLevels) * 100) : 0,
    averageAnxietyReduction: Math.round(hierarchy.avgAnxietyReduction * 10) / 10,
    totalTimeSpent: hierarchy.totalAttempts * 10, // Estimado
  };
}

/**
 * Obtiene el siguiente paso recomendado
 */
export function getNextRecommendedAction(
  hierarchy: ExposureHierarchy
): {
  action: 'practice_current' | 'try_next' | 'complete';
  level: ExposureHierarchyLevel | null;
  reason: string;
  suggestedTechnique?: TCCTechnique;
} {
  // Verificar si está completo
  if (hierarchy.status === 'completed') {
    return {
      action: 'complete',
      level: null,
      reason: '¡Felicidades! Has completado toda la jerarquía.',
    };
  }

  // Encontrar nivel actual
  const currentLevel = hierarchy.levels[hierarchy.currentLevelIndex];

  if (!currentLevel) {
    return {
      action: 'complete',
      level: null,
      reason: 'No hay más niveles disponibles.',
    };
  }

  // Si el nivel actual tiene muchos intentos fallidos recientes
  const recentAttempts = currentLevel.attempts.slice(-3);
  const recentFailures = recentAttempts.filter((a: { completed: boolean }) => !a.completed).length;

  if (recentFailures >= 2) {
    return {
      action: 'practice_current',
      level: currentLevel,
      reason: 'Tomemos un respiro y preparémonos mejor.',
      suggestedTechnique: 'relaxation',
    };
  }

  return {
    action: 'practice_current',
    level: currentLevel,
    reason: 'Sigue practicando este nivel para ganar confianza.',
    suggestedTechnique: 'gradual_exposure',
  };
}

/**
 * Obtiene estadísticas generales de exposición del usuario
 */
export async function getExposureStats(
  userId: string
): Promise<{
  totalHierarchies: number;
  activeHierarchies: number;
  completedHierarchies: number;
  totalAttempts: number;
  overallSuccessRate: number;
  averageAnxietyReduction: number;
}> {
  const hierarchies = await getUserExposureHierarchies(userId, {
    includeCompleted: true,
  });

  if (hierarchies.length === 0) {
    return {
      totalHierarchies: 0,
      activeHierarchies: 0,
      completedHierarchies: 0,
      totalAttempts: 0,
      overallSuccessRate: 0,
      averageAnxietyReduction: 0,
    };
  }

  let totalAttempts = 0;
  let totalSuccesses = 0;
  let totalReduction = 0;

  hierarchies.forEach((h: ExposureHierarchy) => {
    totalAttempts += h.totalAttempts;
    totalSuccesses += h.totalSuccesses;
    totalReduction += h.avgAnxietyReduction * h.totalAttempts;
  });

  const completedHierarchies = hierarchies.filter(
    (h: ExposureHierarchy) => h.status === 'completed'
  ).length;

  const activeHierarchies = hierarchies.filter(
    (h: ExposureHierarchy) => h.status === 'active'
  ).length;

  return {
    totalHierarchies: hierarchies.length,
    activeHierarchies,
    completedHierarchies,
    totalAttempts,
    overallSuccessRate: totalAttempts > 0
      ? Math.round((totalSuccesses / totalAttempts) * 100)
      : 0,
    averageAnxietyReduction: totalAttempts > 0
      ? Math.round((totalReduction / totalAttempts) * 10) / 10
      : 0,
  };
}

// ============================================================================
// HELPERS PARA UI
// ============================================================================

/**
 * Obtiene el color de dificultad para un nivel
 */
export function getDifficultyColor(rating: number): string {
  if (rating <= 2) return '#4CAF50'; // Verde - Fácil
  if (rating <= 4) return '#8BC34A'; // Verde claro
  if (rating <= 6) return '#FFC107'; // Amarillo
  if (rating <= 8) return '#FF9800'; // Naranja
  return '#F44336'; // Rojo - Muy difícil
}

/**
 * Obtiene etiqueta de dificultad
 */
export function getDifficultyLabel(rating: number): string {
  if (rating <= 2) return 'Muy fácil';
  if (rating <= 4) return 'Fácil';
  if (rating <= 6) return 'Moderado';
  if (rating <= 8) return 'Difícil';
  return 'Muy difícil';
}

/**
 * Formatea el progreso de ansiedad
 */
export function formatAnxietyProgress(before: number, after: number): {
  text: string;
  emoji: string;
  color: string;
} {
  const change = before - after;

  if (change >= 20) {
    return { text: `↓${change} (¡Gran mejora!)`, emoji: '🎉', color: '#4CAF50' };
  }
  if (change >= 10) {
    return { text: `↓${change} (Buena mejora)`, emoji: '😊', color: '#8BC34A' };
  }
  if (change >= 1) {
    return { text: `↓${change} (Leve mejora)`, emoji: '🙂', color: '#FFC107' };
  }
  if (change === 0) {
    return { text: 'Sin cambio', emoji: '😐', color: '#9E9E9E' };
  }
  return { text: `↑${Math.abs(change)}`, emoji: '😰', color: '#F44336' };
}

/**
 * Genera mensaje motivacional basado en el progreso
 */
export function getMotivationalMessage(
  hierarchy: ExposureHierarchy
): string {
  const progress = calculateHierarchyProgress(hierarchy);
  const { totalAttempts, totalSuccesses } = hierarchy;

  const messages: string[] = [];

  // Basado en porcentaje completado
  if (progress.percentComplete >= 75) {
    messages.push('¡Ya casi llegas a la cima de tu escalera! 🏔️');
  } else if (progress.percentComplete >= 50) {
    messages.push('¡Estás a mitad de camino! El progreso es real. 💪');
  } else if (progress.percentComplete >= 25) {
    messages.push('Has dado pasos importantes. ¡Sigue así! 🚶');
  }

  // Basado en tasa de éxito
  const successRate = totalAttempts > 0 ? totalSuccesses / totalAttempts : 0;
  if (successRate >= 0.7 && totalAttempts >= 5) {
    messages.push('¡Tu tasa de éxito es impresionante! 🌟');
  }

  // Basado en reducción de ansiedad
  if (progress.averageAnxietyReduction >= 15) {
    messages.push('Tu ansiedad está bajando significativamente. 📉');
  }

  // Mensaje por defecto
  if (messages.length === 0) {
    messages.push('Cada intento es un paso adelante. La exposición funciona. 🌱');
  }

  // Devolver un mensaje aleatorio
  return messages[Math.floor(Math.random() * messages.length)];
}
