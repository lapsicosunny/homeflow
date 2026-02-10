# 📊 Análisis Profundo: moodImprovement y Mezcla de Idiomas

## PARTE 1: moodImprovement Calculado

### 🎯 ¿Qué es moodImprovement?

**moodImprovement** (mejora de ánimo) es una métrica central en tu app que mide **cuánto mejoró el estado emocional del usuario** después de completar una tarea.

Es la diferencia numérica entre:
- **moodBefore** (ánimo antes de la tarea)
- **moodAfter** (ánimo después de la tarea)

---

## 📐 Sistema de Medición

### Escala de Ánimo (MoodLevel)

Tu app usa una escala de 5 niveles:

```typescript
// src/db/database.ts:23-37

export const MOOD_MAP: Record<MoodLevelNumeric, MoodLevel> = {
  1: 'very_bad',     // Muy mal
  2: 'bad',          // Mal
  3: 'neutral',      // Regular/Neutral
  4: 'good',         // Bien
  5: 'very_good'     // Muy bien
} as const;

export const MOOD_REVERSE: Record<MoodLevel, MoodLevelNumeric> = {
  'very_bad': 1,
  'bad': 2,
  'neutral': 3,
  'good': 4,
  'very_good': 5
} as const;
```

### Conversión de Valores

```typescript
// src/db/database.ts:42-54

// Texto → Número
export function moodToNumber(mood: MoodLevel): MoodLevelNumeric {
  return MOOD_REVERSE[mood];
}

// Número → Texto
export function numberToMood(num: number): MoodLevel {
  if (num < 1 || num > 5) {
    throw new Error(`Invalid mood number: ${num}. Must be between 1 and 5`);
  }
  return MOOD_MAP[num as MoodLevelNumeric];
}
```

---

## 🧮 Cálculo de moodImprovement

### Fórmula Básica

```typescript
// src/db/database.ts:61-63

export function calculateMoodImprovement(before: MoodLevel, after: MoodLevel): number {
  return moodToNumber(after) - moodToNumber(before);
}
```

**Fórmula**: `moodImprovement = moodAfter - moodBefore`

### Rango de Valores

| Resultado | Significado | Ejemplo |
|-----------|-------------|---------|
| **+4** | Máxima mejora posible | very_bad (1) → very_good (5) |
| **+3** | Gran mejora | very_bad (1) → good (4) |
| **+2** | Mejora significativa | bad (2) → good (4) |
| **+1** | Mejora leve | neutral (3) → good (4) |
| **0** | Sin cambio | neutral (3) → neutral (3) |
| **-1** | Empeoramiento leve | good (4) → neutral (3) |
| **-2** | Empeoramiento moderado | good (4) → bad (2) |
| **-3** | Gran empeoramiento | very_good (5) → bad (2) |
| **-4** | Máximo empeoramiento | very_good (5) → very_bad (1) |

---

## 🔄 Flujo de Cálculo en tu App

### 1. Inicio de Tarea (createActivityLog)

```typescript
// src/db/operations/activityLogs.ts:19-34

export async function createActivityLog(
  userId: string,
  taskId: string,
  moodBeforeNumeric: MoodLevelNumeric,  // 1-5
  routeUsed: RouteType
): Promise<string> {
  const log: ActivityLog = {
    id: generateId(),
    userId,
    taskId,
    startTime: new Date(),
    completed: false,
    moodBefore: numberToMood(moodBeforeNumeric),  // Convertir a texto
    routeUsed,
  };

  await db.activityLogs.add(log);
  return log.id;
}
```

**Estado inicial**:
```json
{
  "id": "log-123",
  "moodBefore": "bad",  // Usuario empieza mal
  "completed": false,
  "moodAfter": undefined,
  "moodImprovement": undefined
}
```

### 2. Completar Tarea (completeActivityLog)

```typescript
// src/db/operations/activityLogs.ts:61-80

export async function completeActivityLog(
  logId: string,
  moodAfterNumeric: MoodLevelNumeric,  // 1-5
  actualMinutes: number
): Promise<void> {
  const log = await db.activityLogs.get(logId);
  if (!log) {
    throw new Error(`Activity log ${logId} not found`);
  }

  const moodAfter = numberToMood(moodAfterNumeric);  // Convertir a texto

  // ✅ CÁLCULO DEL MOOD IMPROVEMENT
  const moodImprovement = calculateMoodImprovement(log.moodBefore, moodAfter);

  await db.activityLogs.update(logId, {
    completed: true,
    endTime: new Date(),
    moodAfter,
    actualMinutes,
    moodImprovement,  // ← Guardado en la DB
  });
}
```

**Estado final**:
```json
{
  "id": "log-123",
  "moodBefore": "bad",      // 2
  "moodAfter": "good",      // 4
  "moodImprovement": 2,     // 4 - 2 = +2 ✅
  "completed": true
}
```

### Ejemplo de Cálculo Paso a Paso

```typescript
// Usuario empieza MAL (2) y termina BIEN (4)

// Paso 1: Inicio
const log = await createActivityLog('user-1', 'task-1', 2, 'overwhelmed');
// log.moodBefore = 'bad' (número interno: 2)

// Paso 2: Usuario completa tarea

// Paso 3: Completar
await completeActivityLog(log.id, 4, 15);

// Internamente:
// moodBefore = 'bad' → moodToNumber('bad') = 2
// moodAfter = 'good' → moodToNumber('good') = 4
// moodImprovement = 4 - 2 = +2 ✅

// Resultado:
// {
//   moodBefore: 'bad',
//   moodAfter: 'good',
//   moodImprovement: 2  ← Mejora de 2 puntos
// }
```

---

## 💡 Uso de moodImprovement en el Sistema

### 1. Sistema de Puntos

```typescript
// src/shared/utils/points.ts:26-47

export function calculateTaskPoints(
  taskDuration: number,
  completed: boolean,
  moodImprovement: number,
  taskType: 'micro' | 'normal' = 'normal'
): number {
  if (!completed) return 0;

  let points = 0;

  // Puntos base por duración
  points += Math.floor(taskDuration / 5) * 10;

  // Bonus por micro-tarea
  if (taskType === 'micro') {
    points += 15;
  }

  // ✅ BONUS POR MEJORA DE ÁNIMO (5 puntos por cada punto de mejora)
  points += Math.max(0, moodImprovement * 5);

  return points;
}
```

**Ejemplo**:
```typescript
// Tarea de 15 minutos que mejoró ánimo +2
calculateTaskPoints(15, true, 2, 'normal');

// Cálculo:
// - Base: floor(15/5) * 10 = 30 puntos
// - Bonus mood: 2 * 5 = 10 puntos
// - TOTAL: 40 puntos ✅
```

### 2. Detección de Tareas Preferidas

```typescript
// src/services/userPatternsLearning.ts:46-50

if (activityLog.completed && activityLog.moodImprovement && activityLog.moodImprovement > 0) {
  // ✅ La tarea mejoró el mood → agregar a preferidas
  if (!patterns.preferredTaskTypes.includes(taskCategory)) {
    patterns.preferredTaskTypes.push(taskCategory);
  }
}
```

**Lógica**:
- Si `moodImprovement > 0` → La tarea te hace sentir mejor
- Marca ese tipo de tarea como "preferida"
- El sistema recomendará más tareas de ese tipo

### 3. Detección de Técnicas TCC Efectivas

```typescript
// src/services/userPatternsLearning.ts:115-119

if (activityLog.completed && activityLog.moodImprovement && activityLog.moodImprovement >= 2) {
  // ✅ Tarea completada con mejora significativa de mood (2+ puntos)

  if (taskWasMicroTask && !tccProfile.effectiveTechniques.includes('micro_tasks')) {
    tccProfile.effectiveTechniques.push('micro_tasks');
  }

  if (taskDuration >= 20 && !tccProfile.effectiveTechniques.includes('time_blocking')) {
    tccProfile.effectiveTechniques.push('time_blocking');
  }
}
```

**Lógica**:
- Si `moodImprovement >= 2` → Mejora significativa
- Identifica qué técnica usaste (micro-tareas, bloques de tiempo, etc.)
- Marca esa técnica como "efectiva para ti"

### 4. Tracking de High Impact Tasks

```typescript
// src/db/operations/userProgress.ts:27-44

if (moodImprovement > 0) {
  const existingIndex = highImpactTasks.findIndex((t) => t.taskId === taskId);

  if (existingIndex >= 0) {
    // Ya existe, actualizar promedio
    const existing = highImpactTasks[existingIndex];
    const newTimesCompleted = existing.timesCompleted + 1;

    // ✅ Calcular nuevo promedio de mejora de ánimo
    const newAvgMoodImprovement =
      (existing.avgMoodImprovement * existing.timesCompleted + moodImprovement) /
      newTimesCompleted;

    highImpactTasks[existingIndex] = {
      taskId,
      avgMoodImprovement: newAvgMoodImprovement,
      timesCompleted: newTimesCompleted
    };
  } else {
    // Nueva tarea de alto impacto
    highImpactTasks.push({
      taskId,
      avgMoodImprovement: moodImprovement,
      timesCompleted: 1
    });
  }
}
```

**Lógica**:
- Si `moodImprovement > 0` → Tarea mejoró tu ánimo
- Calcula el **promedio de mejora** a través del tiempo
- Identifica qué tareas tienen mayor impacto positivo

### 5. Feedback al Usuario

```typescript
// src/features/tasks/components/TaskCompletionModal.tsx:33-53

const moodImprovement = calculateMoodImprovement(moodBefore, moodAfter);

const feedback: FeedbackMessage[] = [];

if (moodImprovement > 0) {
  feedback.push({
    icon: '😊',
    text: `Tu ánimo mejoró ${moodImprovement} ${moodImprovement === 1 ? 'punto' : 'puntos'}`,
    color: 'green'
  });
} else if (moodImprovement < 0) {
  feedback.push({
    icon: '💙',
    text: 'No pasa nada si no te sientes mejor. Lo importante es que lo intentaste.',
    color: 'blue'
  });
}
```

**Feedback mostrado**:
```
moodImprovement = +2 → "😊 Tu ánimo mejoró 2 puntos"
moodImprovement = 0  → Sin mensaje especial
moodImprovement = -1 → "💙 No pasa nada si no te sientes mejor..."
```

---

## 📊 Ejemplos Prácticos de moodImprovement

### Caso 1: Usuario Abrumado que Mejora

```typescript
// ANTES DE LA TAREA
route: 'overwhelmed'
moodBefore: 'bad' (2)

// USUARIO COMPLETA: "Guardar 3 objetos fuera de lugar" (5 min)

// DESPUÉS DE LA TAREA
moodAfter: 'good' (4)
moodImprovement: 4 - 2 = +2

// RESULTADOS:
// ✅ +30 puntos (15 base + 10 bonus mood + 5 micro-tarea)
// ✅ Tipo "organizing" marcado como preferido
// ✅ Técnica "micro_tasks" marcada como efectiva
// ✅ Tarea agregada a highImpactTasks
// ✅ Feedback: "😊 Tu ánimo mejoró 2 puntos"
```

### Caso 2: Usuario con Energía que se Mantiene Bien

```typescript
// ANTES DE LA TAREA
route: 'tengoalgodeenergia'
moodBefore: 'good' (4)

// USUARIO COMPLETA: "Organizar armario" (30 min)

// DESPUÉS DE LA TAREA
moodAfter: 'very_good' (5)
moodImprovement: 5 - 4 = +1

// RESULTADOS:
// ✅ +65 puntos (60 base + 5 bonus mood)
// ✅ Tipo "organizing" marcado como preferido
// ✅ Tarea agregada a highImpactTasks
// ✅ Feedback: "😊 Tu ánimo mejoró 1 punto"
```

### Caso 3: Usuario que Empeora (Tarea Muy Difícil)

```typescript
// ANTES DE LA TAREA
route: 'good'
moodBefore: 'very_good' (5)

// USUARIO INTENTA: "Limpiar toda la casa" (60 min)

// DESPUÉS DE LA TAREA
moodAfter: 'neutral' (3)
moodImprovement: 3 - 5 = -2

// RESULTADOS:
// ✅ +120 puntos (120 base + 0 bonus mood, no penaliza)
// ❌ Tipo NO marcado como preferido (mood no mejoró)
// ❌ NO agregada a highImpactTasks
// ⚠️ Feedback: "💙 No pasa nada si no te sientes mejor..."
// 📝 Sistema aprende: Esta tarea es demasiado para esta ruta
```

### Caso 4: Sin Cambio de Ánimo

```typescript
// ANTES DE LA TAREA
route: 'hardtostart'
moodBefore: 'neutral' (3)

// USUARIO COMPLETA: "Hacer lista de compras" (10 min)

// DESPUÉS DE LA TAREA
moodAfter: 'neutral' (3)
moodImprovement: 3 - 3 = 0

// RESULTADOS:
// ✅ +20 puntos (20 base + 0 bonus mood)
// ❌ Tipo NO marcado como preferido (mood no mejoró)
// ❌ NO agregada a highImpactTasks
// Sin feedback especial sobre ánimo
```

---

## 🎯 Impacto de moodImprovement en el Sistema Adaptativo

### 1. Recomendaciones Futuras

El sistema TCC usa `moodImprovement` histórico para:

```typescript
// Priorizar tareas que han mejorado tu ánimo en el pasado
const highImpactTasks = progress.highImpactTasks
  .filter(t => t.avgMoodImprovement > 0)
  .sort((a, b) => b.avgMoodImprovement - a.avgMoodImprovement);

// Recomendar el tipo de tarea que más te ayuda
if (patterns.preferredTaskTypes.includes('organizing')) {
  // Recomendar más tareas de organización
}
```

### 2. Detección de Patrones

```typescript
// Aprender qué momento del día te funciona mejor
if (activityLog.moodImprovement >= 0) {
  patterns.successfulTimeSlots[timeOfDay] += 1;

  // Si morning tiene 15 éxitos y afternoon solo 3:
  // patterns.detectedEnergyPeakTime = 'morning'
}
```

### 3. Insights Personalizados

```typescript
// src/db/operations/userPatterns.ts:169-178

const topTask = progress.highImpactTasks[0];
const task = await db.tasks.get(topTask.taskId);

insights.push({
  type: 'mood',
  icon: '💡',
  message: `"${task.title}" suele hacerte sentir mejor (${Math.round(topTask.avgMoodImprovement * 100)}% mejora de ánimo)`
});
```

**Ejemplo de insight**:
```
💡 "Guardar 3 objetos" suele hacerte sentir mejor (200% mejora de ánimo)
```
(200% = promedio de +2 puntos de mejora)

---

## PARTE 2: Mezcla de Idiomas en el Código

### 🌐 Problema Actual: Inglés + Español Mezclados

Tu código mezcla **inglés** (nombres de variables, funciones) con **español** (comentarios, mensajes UI).

---

## 📊 Análisis de Mezcla de Idiomas

### Categorías de Código

#### 1. **INGLÉS - Nombres de Variables/Funciones/Tipos** ✅

```typescript
// Variables
const moodImprovement = calculateMoodImprovement(before, after);
const preferredTaskTypes = patterns.preferredTaskTypes;
const highImpactTasks = progress.highImpactTasks;

// Funciones
export async function createActivityLog() {}
export async function completeActivityLog() {}
export async function deleteUserCascade() {}

// Tipos/Interfaces
export interface UserPatterns {}
export interface ActivityLog {}
export type MoodLevel = 'very_bad' | 'bad' | 'neutral' | 'good' | 'very_good';
```

#### 2. **ESPAÑOL - Comentarios Explicativos** ✅

```typescript
// ✅ BUENO: Comentarios en español
/**
 * Elimina una tarea usando soft delete (marca como eliminada sin borrar físicamente)
 * También limpia referencias en highImpactTasks de todos los usuarios
 * ✅ CASCADE DELETE: Elimina activity logs relacionados inmediatamente
 */

// Actualizar datos recopilados
profile.completedTasksCount += 1;

// Limpiar referencias en highImpactTasks
const allProgress = await db.userProgress.toArray();
```

#### 3. **ESPAÑOL - Mensajes de Usuario (UI)** ✅

```typescript
// ✅ BUENO: Mensajes en español para usuarios hispanohablantes
toast.success('Tarea eliminada correctamente');
toast.error('Error al eliminar tarea');

feedback.push({
  icon: '😊',
  text: `Tu ánimo mejoró ${moodImprovement} ${moodImprovement === 1 ? 'punto' : 'puntos'}`,
  color: 'green'
});

insights.push({
  message: `"${task.title}" suele hacerte sentir mejor`
});
```

#### 4. **ESPAÑOL - Logs de Consola** ✅

```typescript
// ✅ BUENO: Logs en español para debugging local
console.log(`🗑️ Cascade delete: Eliminando activity logs para task ${taskId}`);
console.log(`✅ Cascade delete: Eliminados ${deletedCount} activity logs`);
console.log(`📊 Resumen de cascade delete para ${userId}:`);
```

---

## 🔍 Ejemplos de Mezcla en tu Código

### Ejemplo 1: Bien Mezclado (Estándar Común)

```typescript
// src/db/operations/activityLogs.ts:61-80

/**
 * Completa un activity log después de terminar la tarea
 * ✅ Calcula moodImprovement automáticamente
 */
export async function completeActivityLog(
  logId: string,
  moodAfterNumeric: MoodLevelNumeric,
  actualMinutes: number
): Promise<void> {
  const log = await db.activityLogs.get(logId);

  if (!log) {
    throw new Error(`Activity log ${logId} not found`);
  }

  const moodAfter = numberToMood(moodAfterNumeric);

  // Calcular mejora de ánimo
  const moodImprovement = calculateMoodImprovement(log.moodBefore, moodAfter);

  await db.activityLogs.update(logId, {
    completed: true,
    endTime: new Date(),
    moodAfter,
    actualMinutes,
    moodImprovement,
  });
}
```

**✅ Esto está bien**:
- Variables/funciones en inglés
- Comentarios en español
- Estructura clara

### Ejemplo 2: Mezcla en Propiedades de Objetos

```typescript
// src/db/database.ts:195-208

export interface UserProgress {
  userId: string;                    // ← Inglés
  currentStreak: number;             // ← Inglés
  longestStreak: number;             // ← Inglés
  lastActivityDate?: Date;           // ← Inglés
  totalTasksCompleted: number;       // ← Inglés
  weeklyPoints: number;              // ← Inglés
  weeklyGoal: number;                // ← Inglés
  highImpactTasks: {                 // ← Inglés
    taskId: string;
    avgMoodImprovement: number;      // ← Inglés
    timesCompleted: number;          // ← Inglés
  }[];
}
```

**✅ Esto está bien**: Todo en inglés para consistencia de API

### Ejemplo 3: Mezcla en Mensajes de Error

```typescript
// ❌ INCONSISTENTE: Mezcla inglés-español en mensajes técnicos

throw new Error(`Activity log ${logId} not found`);  // ← Inglés
throw new Error(`Tarea ${taskId} no encontrada`);    // ← Español

// ✅ MEJOR: Elegir un idioma consistente para errores técnicos
throw new Error(`Activity log ${logId} not found`);
throw new Error(`Task ${taskId} not found`);

// O todos en español si prefieres:
throw new Error(`Registro de actividad ${logId} no encontrado`);
throw new Error(`Tarea ${taskId} no encontrada`);
```

---

## 🎯 Convenciones Recomendadas (Ya las estás usando)

### ✅ Lo que YA haces bien:

1. **Variables/Funciones en Inglés**
   - Es el estándar internacional
   - Facilita colaboración con otros devs
   - Compatible con librerías/frameworks

2. **Comentarios en Español**
   - Ayuda a tu equipo hispanohablante
   - Explica lógica de negocio en tu idioma nativo
   - Más claro para contexto local

3. **UI en Español**
   - Tu app es para usuarios hispanohablantes
   - Mensajes, toasts, insights en español
   - Mejora UX para tu audiencia

4. **Logs de Debug en Español**
   - Como desarrollador hispanohablante, es más rápido leer
   - Logs de consola son para ti, no para producción

---

## 🔧 Áreas de Mejora (Opcionales)

### 1. Consistencia en Mensajes de Error

**Actual** (mezclado):
```typescript
throw new Error(`Activity log ${logId} not found`);
throw new Error(`Task ${taskId} no encontrada`);
```

**Recomendación** (elegir uno):
```typescript
// Opción A: Todo en inglés (estándar técnico)
throw new Error(`Activity log ${logId} not found`);
throw new Error(`Task ${taskId} not found`);

// Opción B: Todo en español
throw new Error(`Registro de actividad ${logId} no encontrado`);
throw new Error(`Tarea ${taskId} no encontrada`);
```

### 2. Valores Enum en Inglés (Ya lo haces)

**✅ Correcto**:
```typescript
export type MoodLevel = 'very_bad' | 'bad' | 'neutral' | 'good' | 'very_good';
export type RouteType = 'overwhelmed' | 'hardtostart' | 'tengoalgodeenergia' | 'good';
```

**❌ Evitar**:
```typescript
// No uses español en tipos de datos
type MoodLevel = 'muy_mal' | 'mal' | 'neutral' | 'bien' | 'muy_bien';
```

### 3. Nombres de Archivos en Inglés (Ya lo haces)

**✅ Correcto**:
```
src/db/operations/tasks.ts
src/db/operations/users.ts
src/features/home/components/HomePage.tsx
```

**❌ Evitar**:
```
src/db/operaciones/tareas.ts
src/db/operaciones/usuarios.ts
```

---

## 📋 Resumen de Convenciones (Tu Estándar Actual)

| Elemento | Idioma | Ejemplo |
|----------|--------|---------|
| **Variables** | Inglés | `moodImprovement`, `taskId` |
| **Funciones** | Inglés | `calculateMoodImprovement()` |
| **Tipos/Interfaces** | Inglés | `UserPatterns`, `ActivityLog` |
| **Propiedades** | Inglés | `userId`, `avgMoodImprovement` |
| **Nombres de Archivos** | Inglés | `tasks.ts`, `userPatterns.ts` |
| **Comentarios** | Español | `// Calcular mejora de ánimo` |
| **Logs de Debug** | Español | `console.log('✅ Eliminados...')` |
| **Mensajes UI** | Español | `'Tu ánimo mejoró 2 puntos'` |
| **Errores Técnicos** | Inglés (recomendado) | `'Activity log not found'` |

---

## 💡 Conclusión

### moodImprovement:
- ✅ Métrica central del sistema adaptativo
- ✅ Calculada como `moodAfter - moodBefore`
- ✅ Rango: -4 a +4
- ✅ Usa para: puntos, preferencias, técnicas efectivas, high impact tasks

### Mezcla de Idiomas:
- ✅ Tu enfoque actual es **correcto y profesional**
- ✅ Sigue estándares internacionales (código en inglés)
- ✅ Adaptado a tu audiencia (UI en español)
- ⚠️ Pequeña mejora: Unificar mensajes de error en inglés

¡Tu código está muy bien estructurado en ambos aspectos! 🎉
