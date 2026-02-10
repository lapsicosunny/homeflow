# Informe de Pruebas del Motor Principal de HomeFlow

**Fecha:** Febrero 2026
**Objetivo:** Validar el funcionamiento del motor de almacenamiento, perfil TCC y sistema de recomendaciones

---

## Resumen Ejecutivo

El motor principal de HomeFlow ha sido analizado exhaustivamente. El sistema **funciona correctamente en su arquitectura base**, pero se han identificado **algunos problemas de integración** que deben corregirse para garantizar un funcionamiento óptimo.

### Estado General: **FUNCIONAL CON OBSERVACIONES**

| Componente | Estado | Observaciones |
|------------|--------|---------------|
| Base de datos (Dexie) | ✅ OK | 10 tablas, 8 versiones de migración |
| Perfil TCC | ✅ OK | Cuestionario + almacenamiento correcto |
| Motor de recomendación | ✅ OK | Estrategias TCC bien implementadas |
| Aprendizaje de patrones | ✅ OK | UserPatternsLearningService funcional |
| **Integración User/Progress** | ⚠️ BUG | Funciones duplicadas con comportamiento diferente |

---

## 1. Flujo de Almacenamiento de Datos

### Tablas Involucradas

```
users (V8)           → Tabla central de usuarios
userTCCProfiles      → Perfil del cuestionario inicial (DECLARADO)
userPatterns         → Patrones detectados automáticamente (OBSERVADO)
userProgress         → Racha, puntos, tareas completadas
activityLogs         → Historial de ejecución de tareas
tasks                → Biblioteca de tareas (14+ tareas seed)
rooms                → Habitaciones del usuario
```

### Flujo de Creación

```
1. Usuario inicia → getOrCreateUser() → Crea en tabla 'users'
2. Onboarding     → Guarda UserTCCProfile (cuestionario)
3. Config rooms   → Guarda Rooms (habitaciones)
4. Primera tarea  → Crea ActivityLog + UserProgress
5. Completar      → UserPatternsLearningService actualiza patterns
```

### Resultado: ✅ CORRECTO
El flujo de datos está bien diseñado con separación clara entre:
- **Lo que el usuario DICE** (UserTCCProfile)
- **Lo que el usuario HACE** (UserPatterns)

---

## 2. Creación del Perfil TCC

### Cuestionario Implementado (4 preguntas)

| Pregunta | Campo | Opciones |
|----------|-------|----------|
| Dificultad principal | mainDifficulty | decisions, energy, maintenance, accumulation, coordination |
| Hora de energía | reportedEnergyPeakTime | morning, afternoon, evening, variable |
| Estilo de trabajo | workStyle | blocks, micro, mood_dependent, needs_structure |
| Barrera emocional | emotionalBarrier | anxiety, guilt, frustration, neutral, motivated |

### Almacenamiento
```typescript
// Se guarda en userTCCProfiles con:
{
  userId: string,
  mainDifficulty: '...',
  reportedEnergyPeakTime: '...',
  workStyle: '...',
  emotionalBarrier: '...',
  effectiveTechniques: [],  // Se llena con el tiempo
  activeGoals: [],
  customTips: [],           // Tips personalizados generados
  createdAt: Date,
  lastUpdated: Date
}
```

### Resultado: ✅ CORRECTO
El perfil TCC se crea y almacena correctamente durante el onboarding.

---

## 3. Motor de Recomendación

### Dos Motores Disponibles

1. **TaskRecommendationEngine** (src/db/engines/TaskRecommendationEngine.ts)
   - Motor de bajo nivel con estrategias TCC
   - Usa scoring basado en historial + estado

2. **TaskRecommendationService** (src/services/taskRecommendationService.ts)
   - Servicio de alto nivel con explicaciones personalizadas
   - Integra perfil TCC + patterns + contexto

### Estrategias TCC por Estado Emocional

| Estado | Estrategia | Filtros |
|--------|------------|---------|
| `overwhelmed` | micro_activation | Solo micro-tareas, sin decisiones, max 3 min |
| `have_energy` | capitalize_activation | Impacto medio/alto, aprovechar momentum |
| `hard_to_start` | según barrera | Varía según la barrera específica |
| `need_planning` | planned_activation | Sin filtros restrictivos |

### Estrategias por Barrera

| Barrera | Estrategia | Comportamiento |
|---------|------------|----------------|
| `no_energy` | low_effort_activation | Sin movimiento físico |
| `dont_know_first` | remove_choice | Dirección clara |
| `not_perfect_time` | challenge_perfectionism | Tareas con niveles de intensidad |
| `too_much` | micro_fragmentation | Máx 2 minutos |
| `anxiety` | reduce_anxiety | Tareas previamente completadas |

### Cálculo de Score

```typescript
// Factores del scoring:
1. Historial de impacto emocional (30 pts max)
2. Prioridad de habitación (20 pts max)
3. Nivel de impacto visual (15 pts max)
4. Ajuste de tiempo disponible (10 pts max)
5. Penalización por repetición reciente (-20 pts)
6. Bonus micro-tareas si abrumado (+15 pts)
7. Bonus alto impacto si tiene energía (+10 pts)
```

### Resultado: ✅ CORRECTO
El motor de recomendación implementa correctamente los principios TCC.

---

## 4. Sistema de Aprendizaje de Patrones

### UserPatternsLearningService

```typescript
// Después de cada tarea completada:
updateAfterTaskCompletion(userId, activityLog, taskCategory, duration, isMicroTask, route)
```

### Datos Detectados Automáticamente

```typescript
interface UserPatterns {
  preferredTaskTypes: string[];       // Categorías con éxito
  avoidedTaskTypes: string[];         // Categorías abandonadas
  detectedEnergyPeakTime: string;     // Mejor momento del día
  successfulTimeSlots: Record<string, number>;
  taskDurations: number[];            // Historial de duraciones
  consistencyScore: number;           // 0-100 basado en 7 días
  totalTasksCompleted: number;
}
```

### Detección de Técnicas TCC Efectivas

```typescript
// Se agregan a effectiveTechniques si:
- micro_tasks: Micro-tarea con mejora de mood >= 2
- time_blocking: Tarea >= 20 min con mejora de mood >= 2
- momentum_building: 3+ tareas completadas seguidas
```

### Tips Personalizados Generados

El sistema genera tips automáticamente basados en:
1. Contradicciones entre perfil declarado vs detectado
2. Consistency score del usuario
3. Técnicas que han funcionado
4. Barrera emocional del perfil

### Resultado: ✅ CORRECTO
El aprendizaje de patrones funciona como se esperaba.

---

## 5. PROBLEMAS IDENTIFICADOS

### **BUG CRÍTICO: Funciones getOrCreateUser Duplicadas**

Existen DOS funciones con el mismo nombre pero comportamiento diferente:

#### Versión en `database.ts:792`:
```typescript
export async function getOrCreateUser(userId: string = 'default-user'): Promise<UserProgress> {
  let progress = await db.userProgress.get(userId);
  if (!progress) {
    progress = { userId, currentStreak: 0, ... };
    await db.userProgress.add(progress);  // ✅ Crea UserProgress
  }
  return progress;
}
```

#### Versión en `users.ts:56`:
```typescript
export async function getOrCreateUser(userId: string): Promise<User> {
  let user = await db.users.get(userId);
  if (!user) {
    user = await createUser(userId);  // ✅ Crea User
    // ❌ NO CREA UserProgress
  }
  return user;
}
```

### Impacto del Bug

| Archivo | Import | Problema |
|---------|--------|----------|
| `OnboardingTCCProfile.tsx` | `users.ts` | No crea UserProgress |
| `userProgress.ts` | `database.ts` | OK |
| `tasks.ts` | `database.ts` (dinámico) | OK |
| `userPatternsSafe.ts` | `users.ts` | No crea UserProgress |

### Consecuencia
Un usuario nuevo que complete el onboarding podría NO tener `UserProgress` creado, causando:
- Errores en el cálculo de racha
- Errores en el sistema de puntos
- Fallas en recomendaciones que dependen de `highImpactTasks`

---

## 6. RECOMENDACIONES

### Corrección del Bug (Prioridad Alta)

**Opción A: Unificar funciones**
```typescript
// En users.ts, modificar getOrCreateUser para también crear UserProgress:
export async function getOrCreateUser(userId: string): Promise<User> {
  let user = await db.users.get(userId);
  if (!user) {
    user = await createUser(userId);

    // ✅ AGREGAR: También crear UserProgress
    const existingProgress = await db.userProgress.get(userId);
    if (!existingProgress) {
      await db.userProgress.add({
        userId,
        currentStreak: 0,
        longestStreak: 0,
        totalTasksCompleted: 0,
        weeklyPoints: 0,
        weeklyGoal: 10,
        highImpactTasks: [],
      });
    }
  }
  return user;
}
```

**Opción B: Deprecar función en database.ts**
- Marcar `database.ts::getOrCreateUser` como deprecated
- Migrar todos los imports a usar `users.ts`
- Asegurar que `users.ts` cree todos los registros necesarios

### Mejoras Sugeridas (Prioridad Media)

1. **Agregar pruebas unitarias automatizadas** con Vitest
2. **Crear hooks de validación** en el flujo de onboarding
3. **Implementar logs de auditoría** para debug en producción

---

## 7. Archivos de Prueba Creados

| Archivo | Descripción |
|---------|-------------|
| `src/tests/engineTest.ts` | Pruebas ejecutables con Node.js (requiere tsx) |
| `src/tests/runEngineTest.html` | Pruebas ejecutables en el navegador |

### Ejecutar Pruebas

**En navegador (recomendado):**
1. `npm run dev`
2. Abrir `http://localhost:5174/src/tests/runEngineTest.html`

**En Node.js:**
```bash
npm install -D tsx fake-indexeddb
npx tsx src/tests/engineTest.ts
```

---

## 8. Conclusión

El motor principal de HomeFlow **está bien diseñado** y sigue correctamente los principios de Terapia Cognitivo-Conductual. La arquitectura de datos con separación entre "declarado" (TCC Profile) y "observado" (Patterns) es sólida.

**Acción requerida:** Corregir el bug de funciones duplicadas `getOrCreateUser` antes de ir a producción.

---

*Informe generado automáticamente por el sistema de pruebas de HomeFlow*
