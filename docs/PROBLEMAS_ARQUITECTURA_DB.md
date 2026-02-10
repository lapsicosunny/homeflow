# 🔍 Problemas de Arquitectura en HomeFlow DB

## 📌 Índice
1. [Duplicación UserPatterns vs UserTCCProfile](#duplicación)
2. [Falta de Cascade Delete](#cascade-delete)
3. [Soluciones Propuestas](#soluciones)

---

## 🔴 PROBLEMA 1: Duplicación UserPatterns vs UserTCCProfile

### ¿Qué es la duplicación?

Tienes **DOS tablas diferentes** que almacenan información **muy similar** sobre el comportamiento del usuario:

#### 📊 Comparación de Campos:

| Campo | UserPatterns | UserTCCProfile | Duplicado? |
|-------|--------------|----------------|------------|
| Mejor hora del día | `bestTimeOfDay` | `energyPeakTime` + `actualEnergyPattern` | ✅ SÍ |
| Tipos de tareas preferidas | - | `preferredTaskTypes` | ❌ Solo en TCC |
| Tipos de tareas evitadas | `avoidsTasksWith` | `avoidedTaskTypes` | ✅ SÍ |
| Duración preferida | `preferredTaskDuration` | - | ❌ Solo en Patterns |
| Puntos ganados | `totalPointsEarned` | - | ❌ Solo en Patterns |
| Conteo de tareas | - | `completedTasksCount` | ❌ Solo en TCC |
| Tendencias emocionales | - | `emotionalTrends` | ❌ Solo en TCC |

### 🎯 Schema Actual:

```typescript
// TABLA 1: UserPatterns
export interface UserPatterns {
  userId: string;
  bestTimeOfDay?: 'morning' | 'afternoon' | 'evening';
  bestDayOfWeek?: string[];
  preferredTaskDuration?: number;
  successfulTimeSlots: Record<string, number>;
  taskDurations: number[];
  avoidsTasksWith?: string[];        // ⚠️ DUPLICADO
  totalPointsEarned: number;
}

// TABLA 2: UserTCCProfile
export interface UserTCCProfile {
  id?: number;
  userId: string;

  // Cuestionario inicial
  mainDifficulty: 'decisions' | 'energy' | 'maintenance' | 'accumulation' | 'coordination';
  energyPeakTime: 'morning' | 'afternoon' | 'evening' | 'variable';  // ⚠️ DUPLICADO
  workStyle: 'blocks' | 'micro' | 'mood_dependent' | 'needs_structure';
  emotionalBarrier: 'anxiety' | 'guilt' | 'frustration' | 'neutral' | 'motivated';

  // Datos recopilados con el tiempo
  completedTasksCount: number;
  preferredTaskTypes: string[];
  avoidedTaskTypes: string[];        // ⚠️ DUPLICADO
  consistencyScore: number;

  // Patrón de energía real (detectado automáticamente)
  actualEnergyPattern: Array<{       // ⚠️ DUPLICADO (más detallado)
    time: 'morning' | 'afternoon' | 'evening';
    successRate: number;
    totalAttempts: number;
  }>;

  // Tendencias emocionales
  emotionalTrends: Array<{
    date: string;
    route: RouteType;
    moodLevel: MoodLevel;
  }>;

  // TCC adaptativo
  effectiveTechniques: Array<...>;
  activeGoals: string[];
  customTips: string[];

  createdAt: Date;
  lastUpdated: Date;
}
```

### ❌ Problemas de tener datos duplicados:

#### 1. **Data Inconsistency (Inconsistencia de Datos)**

```typescript
// Ejemplo real que puede pasar:

// Usuario completa tarea a las 8 AM
await updatePatternsAfterTask(...);
// ✅ UserPatterns actualizado: bestTimeOfDay = 'morning'

// PERO...
// UserTCCProfile NO se actualizó
// ❌ actualEnergyPattern.morning no se incrementó

// RESULTADO:
UserPatterns.bestTimeOfDay = 'morning'       // ✅ Correcto
UserTCCProfile.energyPeakTime = 'afternoon'  // ❌ Desactualizado!
```

**Consecuencia:**
- La app usa `UserPatterns` en un componente → Recomienda tareas de mañana ✅
- La app usa `UserTCCProfile` en otro → Recomienda tareas de tarde ❌
- **El usuario recibe recomendaciones contradictorias**

#### 2. **Double Write Problem (Problema de Escritura Doble)**

Cada vez que actualizas un patrón del usuario, **debes recordar actualizar AMBAS tablas**:

```typescript
// ❌ CÓDIGO ACTUAL (propenso a errores):

async function updateUserBehavior(userId: string, taskCompleted: Task) {
  // Actualizar UserPatterns
  await db.userPatterns.update(userId, {
    avoidsTasksWith: [...],
    bestTimeOfDay: '...'
  });

  // ⚠️ TAMBIÉN debes actualizar UserTCCProfile
  const profile = await db.userTCCProfiles.where('userId').equals(userId).first();
  await db.userTCCProfiles.update(profile.id, {
    avoidedTaskTypes: [...],
    actualEnergyPattern: [...]
  });

  // Si olvidas uno de los dos → INCONSISTENCIA
}
```

#### 3. **Confusion - ¿Cuál usar?**

En diferentes partes de tu código, usas una u otra tabla sin criterio claro:

```typescript
// TaskRecommendationEngine.ts
const patterns = await db.userPatterns.get(userId);
const bestTime = patterns?.bestTimeOfDay;  // Usa UserPatterns

// OnboardingTCCProfile.tsx
const profile = await db.userTCCProfiles.where('userId').equals(userId).first();
const energyPeak = profile?.energyPeakTime;  // Usa UserTCCProfile

// ⚠️ Ambos representan lo mismo, pero pueden tener valores diferentes
```

### 🔍 ¿Por qué existe esta duplicación?

**Historia evolutiva:**

1. **V1-V2**: Se creó `UserPatterns` para aprendizaje automático simple
2. **V4**: Se añadió `UserTCCProfile` para funcionalidades TCC más avanzadas
3. **Problema**: No se consolidó la información, se añadió **encima**

**Es como tener dos agendas diferentes:**
- Una agenda física con tus citas
- Una agenda digital con las mismas citas
- Si olvidas actualizar una → Llegas tarde a reuniones

---

## 🔴 PROBLEMA 2: Falta de Cascade Delete

### ¿Qué es CASCADE DELETE?

En bases de datos relacionales (SQL), cuando eliminas un registro padre, automáticamente se eliminan todos sus registros hijos:

```sql
-- SQL (Base de datos relacional)
CREATE TABLE tasks (
  id VARCHAR PRIMARY KEY,
  title VARCHAR
);

CREATE TABLE activity_logs (
  id VARCHAR PRIMARY KEY,
  task_id VARCHAR,
  FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE
  --                                           ^^^^^^^^^^^^^^^^
  --                                           "Si eliminas la tarea,
  --                                            elimina TODOS sus logs"
);

-- Ejemplo:
DELETE FROM tasks WHERE id = 'task-123';
-- ✅ Se eliminan automáticamente TODOS los activity_logs con task_id = 'task-123'
```

### ❌ Problema en IndexedDB (tu caso):

**IndexedDB NO soporta CASCADE DELETE automático**. Tienes que implementarlo manualmente:

```typescript
// Tu código actual:
export async function deleteTask(taskId: string): Promise<void> {
  // 1. Marcar tarea como eliminada (soft delete)
  await db.tasks.update(taskId, {
    deleted: true,
    deletedAt: new Date()
  });

  // 2. ✅ Limpiar highImpactTasks (lo haces)
  const allProgress = await db.userProgress.toArray();
  for (const progress of allProgress) {
    const filteredTasks = progress.highImpactTasks.filter(
      (hit) => hit.taskId !== taskId
    );
    await db.userProgress.update(progress.userId, {
      highImpactTasks: filteredTasks
    });
  }

  // 3. ❌ PERO NO limpias activityLogs inmediatamente
  // Los logs huérfanos se quedan hasta que se ejecute cleanOrphanedData()
}
```

### 🎯 Problema Real:

#### Escenario de Error:

```typescript
// DÍA 1: Usuario tiene 100 activity logs de una tarea
await db.activityLogs.add({
  taskId: 'clean-kitchen',
  userId: 'user-1',
  completed: true,
  // ... 100 logs de esta tarea
});

// DÍA 2: Eliminas la tarea
await deleteTask('clean-kitchen');
// ✅ tasks.deleted = true
// ❌ activityLogs TODAVÍA contiene 100 logs con taskId = 'clean-kitchen'

// DÍA 3: Intentas obtener estadísticas
const completedTasks = await db.activityLogs
  .where({ userId: 'user-1', completed: true })
  .toArray();

// Procesas los logs
for (const log of completedTasks) {
  const task = await db.tasks.get(log.taskId);

  if (!task || task.deleted) {
    // ❌ ERROR: Estás procesando logs de tareas eliminadas
    // Contamina tus estadísticas
    continue;
  }

  // ...
}
```

### 📊 Impacto en Queries:

```typescript
// QUERY 1: Conteo de tareas completadas hoy
export async function getTodayActivityCount(userId: string): Promise<number> {
  const logs = await db.activityLogs
    .where({ userId, completed: true })
    .toArray();

  // ❌ PROBLEMA: logs incluye tareas eliminadas
  // Resultado: 50 logs (pero 10 son de tareas eliminadas)
  // El usuario ve "50 tareas completadas" pero realmente fueron 40

  const todayLogs = logs.filter((log) => {
    const logDate = startOfDay(new Date(log.startTime));
    return isSameDay(logDate, today);
  });

  return todayLogs.length;  // ❌ Inflado
}
```

### 🕐 Limpieza Retrasada:

Tu solución actual usa `cleanOrphanedData()` que se ejecuta:
- 5 segundos después del mount
- Cada 24 horas

```typescript
// useOrphanedDataCleaner.ts
export function useOrphanedDataCleaner(
  enabled: boolean = true,
  intervalHours: number = 24  // ⚠️ 24 horas de retraso
): void {
  // ...
  const initialTimeout = setTimeout(() => {
    runCleanup();
  }, 5000);  // ⚠️ 5 segundos mínimo

  const intervalMs = intervalHours * 60 * 60 * 1000;
  const interval = setInterval(runCleanup, intervalMs);
}
```

**Problema:**
- Usuario elimina tarea a las 10:00 AM
- Los logs huérfanos permanecen hasta las 10:00 AM del día siguiente
- Durante 24 horas, las queries están contaminadas con datos inválidos

### 🔍 Comparación con Cascade Delete Automático:

```typescript
// ❌ TU CÓDIGO ACTUAL:
async function deleteTask(taskId: string) {
  await db.tasks.update(taskId, { deleted: true });
  // ⏳ Esperar hasta 24h para limpieza
}

// ✅ CON CASCADE DELETE (ideal):
async function deleteTask(taskId: string) {
  // 1. Eliminar tarea
  await db.tasks.delete(taskId);

  // 2. ✅ INMEDIATAMENTE eliminar todos los logs relacionados
  await db.activityLogs
    .where('taskId')
    .equals(taskId)
    .delete();

  // 3. ✅ Limpiar highImpactTasks
  await cleanHighImpactReferences(taskId);

  // TODO en una transacción atómica
}
```

---

## 🎯 SOLUCIONES PROPUESTAS

### Solución 1: Consolidar UserPatterns + UserTCCProfile

#### Opción A: Fusionar en una sola tabla (RECOMENDADO)

```typescript
export interface UserProfile {
  userId: string;

  // === SECCIÓN 1: Datos del Cuestionario Inicial (TCC) ===
  tccProfile: {
    mainDifficulty: 'decisions' | 'energy' | 'maintenance' | 'accumulation' | 'coordination';
    workStyle: 'blocks' | 'micro' | 'mood_dependent' | 'needs_structure';
    emotionalBarrier: 'anxiety' | 'guilt' | 'frustration' | 'neutral' | 'motivated';
    activeGoals: string[];
    customTips: string[];
    effectiveTechniques: Array<'micro_tasks' | 'gradual_exposure' | ...>;
  };

  // === SECCIÓN 2: Patrones Detectados Automáticamente (Patterns) ===
  behaviorPatterns: {
    // Energía
    energyPeakTime: 'morning' | 'afternoon' | 'evening' | 'variable';  // ✅ ÚNICO
    actualEnergyPattern: Array<{
      time: 'morning' | 'afternoon' | 'evening';
      successRate: number;
      totalAttempts: number;
    }>;

    // Tareas
    preferredTaskTypes: string[];      // ✅ ÚNICO
    avoidedTaskTypes: string[];        // ✅ ÚNICO
    preferredTaskDuration: number;

    // Tiempo
    bestDayOfWeek: string[];
    successfulTimeSlots: Record<string, number>;

    // Métricas
    completedTasksCount: number;
    totalPointsEarned: number;
    consistencyScore: number;
  };

  // === SECCIÓN 3: Tendencias Emocionales ===
  emotionalTrends: Array<{
    date: string;
    route: RouteType;
    moodLevel: MoodLevel;
  }>;

  createdAt: Date;
  lastUpdated: Date;
}
```

**Ventajas:**
- ✅ UN solo lugar para actualizar
- ✅ No hay inconsistencias
- ✅ Código más simple
- ✅ Queries más rápidas (un solo .get())

**Desventajas:**
- ⚠️ Requiere migración de datos
- ⚠️ Schema más grande

#### Opción B: Separar claramente responsabilidades

```typescript
// UserTCCProfile: SOLO cuestionario inicial (NO se actualiza automáticamente)
export interface UserTCCProfile {
  userId: string;
  mainDifficulty: 'decisions' | 'energy' | 'maintenance' | ...;
  energyPeakTime: 'morning' | 'afternoon' | 'evening';  // Declarado por usuario
  workStyle: 'blocks' | 'micro' | 'mood_dependent' | ...;
  emotionalBarrier: 'anxiety' | 'guilt' | 'frustration' | ...;
  createdAt: Date;
}

// UserPatterns: SOLO datos detectados automáticamente
export interface UserPatterns {
  userId: string;

  // Energía detectada (puede diferir del cuestionario)
  actualEnergyPeakTime: 'morning' | 'afternoon' | 'evening';
  energyPattern: Array<{ time: ..., successRate: ... }>;

  // Tareas
  preferredTaskTypes: string[];
  avoidedTaskTypes: string[];

  // Tiempo
  bestTimeOfDay: 'morning' | 'afternoon' | 'evening';
  bestDayOfWeek: string[];

  // Métricas
  totalPointsEarned: number;
  completedTasksCount: number;
}
```

**Ventajas:**
- ✅ Separación clara: "Lo que el usuario DICE" vs "Lo que el sistema DETECTA"
- ✅ Permite comparar declaración vs realidad
- ✅ Útil para insights TCC ("Dijiste que eras de mañana, pero trabajas mejor de noche")

**Desventajas:**
- ⚠️ Aún requiere sincronizar algunos campos
- ⚠️ Más complejo de mantener

---

### Solución 2: Implementar Cascade Delete Manual Inmediato

#### Opción A: Delete inmediato en deleteTask()

```typescript
export async function deleteTask(taskId: string): Promise<void> {
  // Usar transacción para atomicidad
  await db.transaction('rw', [db.tasks, db.activityLogs, db.userProgress], async () => {
    // 1. Validar tarea
    const task = await validateTaskId(taskId);

    // 2. Soft delete en tasks
    await db.tasks.update(taskId, {
      deleted: true,
      deletedAt: new Date()
    });

    // 3. ✅ INMEDIATAMENTE eliminar activity logs
    const deletedLogs = await db.activityLogs
      .where('taskId')
      .equals(taskId)
      .delete();

    console.log(`🗑️  Deleted ${deletedLogs} activity logs for task ${taskId}`);

    // 4. Limpiar highImpactTasks
    const allProgress = await db.userProgress.toArray();
    for (const progress of allProgress) {
      if (progress.highImpactTasks?.length > 0) {
        const filtered = progress.highImpactTasks.filter(h => h.taskId !== taskId);
        if (filtered.length !== progress.highImpactTasks.length) {
          await db.userProgress.update(progress.userId, {
            highImpactTasks: filtered
          });
        }
      }
    }

    // 5. Invalidar cache
    invalidateTaskCache(taskId);
  });
}
```

**Ventajas:**
- ✅ Limpieza inmediata
- ✅ No contamina queries
- ✅ Datos consistentes
- ✅ Transacción atómica

**Desventajas:**
- ⚠️ Pérdida de historial (si usas hard delete en logs)

#### Opción B: Soft delete en cascade

```typescript
export async function deleteTask(taskId: string): Promise<void> {
  await db.transaction('rw', [db.tasks, db.activityLogs, db.userProgress], async () => {
    // 1. Soft delete tarea
    await db.tasks.update(taskId, {
      deleted: true,
      deletedAt: new Date()
    });

    // 2. ✅ SOFT delete en activity logs también
    const logsToMark = await db.activityLogs
      .where('taskId')
      .equals(taskId)
      .toArray();

    for (const log of logsToMark) {
      await db.activityLogs.update(log.id, {
        taskDeleted: true,  // Flag nuevo
        taskDeletedAt: new Date()
      });
    }

    // 3. Queries ahora filtran por taskDeleted
    // ...
  });
}
```

**Ventajas:**
- ✅ Preserva historial
- ✅ Permite "restaurar" tarea
- ✅ Auditoría completa

**Desventajas:**
- ⚠️ Queries más complejas
- ⚠️ Base de datos más grande

---

## 📋 Recomendación Final

### Priority 1: Consolidar UserPatterns + UserTCCProfile

**Acción:** Implementar **Opción B** (Separar responsabilidades)

1. **UserTCCProfile**: Solo cuestionario inicial (inmutable)
2. **UserPatterns**: Solo datos detectados (se actualiza automáticamente)
3. Renombrar campos duplicados para evitar confusión

### Priority 2: Cascade Delete Inmediato

**Acción:** Implementar **Opción A** (Delete inmediato)

1. Modificar `deleteTask()` para eliminar logs inmediatamente
2. Usar transacciones para atomicidad
3. Mantener `cleanOrphanedData()` como safety net (no como solución principal)

---

## 🚀 Plan de Migración

### Fase 1: Consolidación de Perfiles (Versión 7)

1. Crear `UserBehaviorPatterns` consolidado
2. Migrar datos de `userPatterns` y `userTCCProfiles`
3. Actualizar todos los componentes que usan estas tablas

### Fase 2: Cascade Delete (Versión 7)

1. Añadir `taskDeleted` flag a `ActivityLog`
2. Modificar `deleteTask()` para cascade
3. Actualizar queries para filtrar logs eliminados

¿Quieres que implemente alguna de estas soluciones?
