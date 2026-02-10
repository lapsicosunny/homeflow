# 🔐 FK Enforcement - Guía Completa e Implementación

## 📚 PARTE 1: Teoría - ¿Qué es FK Enforcement?

### Definición

**Foreign Key (FK) Enforcement** es un mecanismo que garantiza que las relaciones entre tablas sean válidas **automáticamente**, impidiendo la creación de registros que referencien datos inexistentes.

### Comparación: SQL vs IndexedDB

#### SQL (PostgreSQL, MySQL) - Con FK Enforcement Nativo

```sql
-- Definir tablas con FK constraint
CREATE TABLE tasks (
  id VARCHAR PRIMARY KEY,
  title VARCHAR
);

CREATE TABLE activity_logs (
  id VARCHAR PRIMARY KEY,
  task_id VARCHAR,
  user_id VARCHAR,
  completed BOOLEAN,

  -- ✅ FK CONSTRAINT: Automático
  FOREIGN KEY (task_id) REFERENCES tasks(id)
    ON DELETE CASCADE  -- Si se elimina tarea, elimina logs
);

-- Intentar crear log con tarea inexistente
INSERT INTO activity_logs (id, task_id, user_id, completed)
VALUES ('log-1', 'task-999', 'user-1', false);
-- ❌ ERROR: FK constraint violation
-- ERROR: insert or update on table "activity_logs" violates foreign key constraint
```

**Ventajas**:
- ✅ Validación automática
- ✅ Cascade delete automático
- ✅ Imposible crear datos huérfanos

#### IndexedDB (Tu caso) - Sin FK Enforcement Nativo

```typescript
// Definir tablas
db.version(7).stores({
  tasks: 'id, category, deleted',
  activityLogs: 'id, userId, taskId, completed, [userId+completed]'
  // ⚠️ NO HAY FORMA de declarar FK constraints
});

// Intentar crear log con tarea inexistente
await db.activityLogs.add({
  id: 'log-1',
  taskId: 'task-999',  // Tarea no existe
  userId: 'user-1',
  completed: false
});
// ✅ ÉXITO - Se crea SIN VALIDACIÓN
// ⚠️ Ahora tienes un registro huérfano
```

**Desventajas**:
- ❌ No hay validación automática
- ❌ No hay cascade delete automático
- ❌ Fácil crear datos huérfanos

---

## 🔍 PARTE 2: El Problema en HomeFlow

### Relaciones FK en tu DB

```
userProgress (userId PK)
     ↑
     │ userId (FK)
     ├─ activityLogs
     │      ↑
     │      │ taskId (FK)
     │      └─ tasks (id PK)
     │
     ├─ rooms
     ├─ userPatterns
     └─ userTCCProfiles
```

### Escenarios de Error Reales

#### Caso 1: Log Huérfano por Eliminación Directa

```typescript
// Usuario completa tarea
await db.activityLogs.add({
  id: 'log-1',
  taskId: 'task-123',
  userId: 'user-1',
  completed: true,
  moodBefore: 'bad',
  moodAfter: 'good'
});

// Developer elimina tarea desde DevTools (debugging)
await db.tasks.delete('task-123');

// Tu código intenta renderizar historial
const logs = await db.activityLogs.toArray();

for (const log of logs) {
  const task = await db.tasks.get(log.taskId);

  // ❌ CRASH: task es undefined para log-1
  return (
    <div>
      <h3>{task.title}</h3>  {/* Cannot read 'title' of undefined */}
    </div>
  );
}
```

#### Caso 2: Crear Log Sin Validar Usuario

```typescript
// Función helper mal escrita
async function quickLog(userId: string, taskId: string) {
  // ❌ No valida FKs
  await db.activityLogs.add({
    id: generateId(),
    userId,
    taskId,
    completed: false,
    moodBefore: 'neutral'
  });
}

// Llamada con typo en userId
await quickLog('user-typo', 'task-1');  // ✅ Se crea sin error

// Luego intentas actualizar progreso
async function updateProgress(logId: string) {
  const log = await db.activityLogs.get(logId);
  const progress = await db.userProgress.get(log.userId);

  // ❌ CRASH: progress es undefined
  progress.currentStreak += 1;  // Cannot read 'currentStreak' of undefined
}
```

#### Caso 3: highImpactTasks con Referencias Muertas

```typescript
// Usuario tiene tareas de alto impacto
const progress = await db.userProgress.get('user-1');
console.log(progress.highImpactTasks);
// [
//   { taskId: 'task-1', avgMoodImprovement: 2.5 },
//   { taskId: 'task-2', avgMoodImprovement: 1.8 },
//   { taskId: 'task-999', avgMoodImprovement: 3.2 }  // ⚠️ task-999 no existe
// ]

// Eliminas task-2
await deleteTask('task-2');
// ✅ activityLogs cascade deleted
// ❌ highImpactTasks TODAVÍA tiene task-2

// Renderizas insights
const insights = [];
for (const hit of progress.highImpactTasks) {
  const task = await db.tasks.get(hit.taskId);

  // ❌ task puede ser undefined
  insights.push({
    title: task.title,  // CRASH si task es undefined
    improvement: hit.avgMoodImprovement
  });
}
```

---

## 🛡️ PARTE 3: Tu Protección Actual

### Lo que YA tienes (Protección Parcial)

#### 1. Validación Manual en createActivityLogSafe()

```typescript
// src/db/operations/activityLogs.ts:45-56

export async function createActivityLogSafe(
  userId: string,
  taskId: string,
  moodBeforeNumeric: MoodLevelNumeric,
  routeUsed: RouteType
): Promise<string> {
  // ✅ Validar foreign keys
  await validateUserId(userId);    // Verifica que user existe
  await validateTaskId(taskId);    // Verifica que task existe y no está deleted

  // Si las validaciones pasan, crear el log
  return await createActivityLog(userId, taskId, moodBeforeNumeric, routeUsed);
}
```

#### 2. Funciones de Validación

```typescript
// src/db/operations/tasks.ts:91-97

export async function validateUserId(userId: string): Promise<void> {
  const progress = await db.userProgress.get(userId);

  if (!progress) {
    throw new Error(`User with id "${userId}" does not exist`);
  }
}
```

```typescript
// src/db/operations/tasks.ts:55-88

export async function validateTaskId(taskId: string): Promise<Task> {
  // Verificar cache
  const cached = taskCache.get(taskId);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    if (cached.task.deleted) {
      throw new Error(`Task with id "${taskId}" has been deleted`);
    }
    return cached.task;
  }

  // Consultar DB
  const task = await db.tasks.get(taskId);

  if (!task) {
    throw new Error(`Task with id "${taskId}" does not exist`);
  }

  if (task.deleted) {
    throw new Error(`Task with id "${taskId}" has been deleted`);
  }

  // Guardar en cache
  taskCache.set(taskId, { task, timestamp: Date.now() });

  return task;
}
```

### ⚠️ El Problema: Protección OPCIONAL

```typescript
// ✅ SEGURO - Usa validación
await createActivityLogSafe(userId, taskId, mood, route);

// ❌ INSEGURO - Puede crear datos inválidos
await createActivityLog(userId, taskId, mood, route);  // No valida

// ❌ PEOR AÚN - Directo a DB
await db.activityLogs.add({
  userId: 'invalid-user',
  taskId: 'invalid-task',
  // ... sin validación
});
```

**Problema**: La validación es **manual y opcional**. Si alguien olvida usar `createActivityLogSafe()`, se crean datos inválidos.

---

## 🚀 PARTE 4: Soluciones Implementables

### Nivel 1: INMEDIATO (5 minutos) - Hacer Validación Obligatoria

#### Opción A: Hacer createActivityLog() Privado

```typescript
// src/db/operations/activityLogs.ts

// ❌ ELIMINAR export
// export async function createActivityLog(...) { ... }

// ✅ Hacer PRIVADO con guión bajo
async function _createActivityLog(
  userId: string,
  taskId: string,
  moodBeforeNumeric: MoodLevelNumeric,
  routeUsed: RouteType
): Promise<string> {
  const log: ActivityLog = {
    id: generateId(),
    userId,
    taskId,
    startTime: new Date(),
    completed: false,
    moodBefore: numberToMood(moodBeforeNumeric),
    routeUsed,
  };

  await db.activityLogs.add(log);
  return log.id;
}

// ✅ ÚNICA función exportada
export async function createActivityLogSafe(
  userId: string,
  taskId: string,
  moodBeforeNumeric: MoodLevelNumeric,
  routeUsed: RouteType
): Promise<string> {
  // Validar FKs
  await validateUserId(userId);
  await validateTaskId(taskId);

  // Llamar versión privada
  return await _createActivityLog(userId, taskId, moodBeforeNumeric, routeUsed);
}

// ✅ Renombrar para claridad
export { createActivityLogSafe as createActivityLog };
```

**Resultado**: Imposible crear logs sin validación

#### Opción B: TypeScript Nominal Types

```typescript
// src/db/database.ts

// Crear branded types
export type ValidatedUserId = string & { readonly __brand: 'ValidatedUserId' };
export type ValidatedTaskId = string & { readonly __brand: 'ValidatedTaskId' };

// Funciones de validación retornan branded types
export async function validateUserId(userId: string): Promise<ValidatedUserId> {
  const progress = await db.userProgress.get(userId);

  if (!progress) {
    throw new Error(`User with id "${userId}" does not exist`);
  }

  return userId as ValidatedUserId;
}

export async function validateTaskId(taskId: string): Promise<ValidatedTaskId> {
  const task = await db.tasks.get(taskId);

  if (!task || task.deleted) {
    throw new Error(`Task "${taskId}" does not exist or is deleted`);
  }

  return taskId as ValidatedTaskId;
}

// Función requiere branded types
export async function createActivityLog(
  userId: ValidatedUserId,  // ✅ Solo acepta validados
  taskId: ValidatedTaskId,  // ✅ Solo acepta validados
  moodBeforeNumeric: MoodLevelNumeric,
  routeUsed: RouteType
): Promise<string> {
  // Ya no necesita validar, tipos garantizan validez
  const log: ActivityLog = {
    id: generateId(),
    userId,
    taskId,
    // ...
  };

  await db.activityLogs.add(log);
  return log.id;
}

// Uso:
const validUserId = await validateUserId('user-1');      // ValidatedUserId
const validTaskId = await validateTaskId('task-123');    // ValidatedTaskId

await createActivityLog(validUserId, validTaskId, 3, 'overwhelmed');  // ✅ OK

await createActivityLog('user-1', 'task-123', 3, 'overwhelmed');
// ❌ ERROR de TypeScript: string no es ValidatedUserId
```

**Ventaja**: Compile-time safety - imposible llamar sin validar

---

### Nivel 2: CORTO PLAZO (2 horas) - Wrapper de DB con Validación

```typescript
// src/db/safeDb.ts

import { db } from './database';
import { validateUserId, validateTaskId } from './operations/tasks';

/**
 * Wrapper de Dexie con validación FK automática
 */
export class SafeDb {
  /**
   * Agregar ActivityLog con validación FK automática
   */
  static async addActivityLog(log: Omit<ActivityLog, 'id'>): Promise<string> {
    // ✅ Validar FKs automáticamente
    await validateUserId(log.userId);
    await validateTaskId(log.taskId);

    // Generar ID y agregar
    const id = generateId();
    await db.activityLogs.add({ ...log, id });

    return id;
  }

  /**
   * Agregar Room con validación FK automática
   */
  static async addRoom(room: Omit<Room, 'id'>): Promise<string> {
    // ✅ Validar userId existe
    await validateUserId(room.userId);

    const id = generateId();
    await db.rooms.add({ ...room, id });

    return id;
  }

  /**
   * Agregar Task (custom) con validación FK automática
   */
  static async addCustomTask(task: Omit<Task, 'id'>): Promise<string> {
    // ✅ Validar createdByUser si es custom
    if (task.isCustom && task.createdByUser) {
      await validateUserId(task.createdByUser);
    }

    // ✅ Validar room si existe
    if (task.room) {
      const roomExists = await db.rooms
        .where('type')
        .equals(task.room)
        .first();

      if (!roomExists) {
        throw new Error(`Room type "${task.room}" does not exist`);
      }
    }

    const id = generateId();
    await db.tasks.add({ ...task, id });

    return id;
  }
}

// Uso en tu app:
// ❌ ANTES (sin validación):
await db.activityLogs.add({ ... });

// ✅ AHORA (con validación):
await SafeDb.addActivityLog({ ... });  // Valida automáticamente
```

---

### Nivel 3: MEDIO PLAZO (1 día) - Schema Validation con Zod

```typescript
// src/db/schemas.ts

import { z } from 'zod';

// Schema con validación de FKs
const ActivityLogSchema = z.object({
  id: z.string(),
  userId: z.string().refine(async (userId) => {
    const progress = await db.userProgress.get(userId);
    return !!progress;
  }, { message: 'User does not exist' }),

  taskId: z.string().refine(async (taskId) => {
    const task = await db.tasks.get(taskId);
    return task && !task.deleted;
  }, { message: 'Task does not exist or is deleted' }),

  completed: z.boolean(),
  moodBefore: z.enum(['very_bad', 'bad', 'neutral', 'good', 'very_good']),
  // ...
});

// Wrapper con validación
export async function safeAddActivityLog(
  data: z.infer<typeof ActivityLogSchema>
): Promise<string> {
  // ✅ Validar schema (incluye FKs)
  const validated = await ActivityLogSchema.parseAsync(data);

  // Agregar a DB
  await db.activityLogs.add(validated);

  return validated.id;
}
```

**Ventaja**: Validación completa de tipos + FKs + reglas de negocio

---

### Nivel 4: LARGO PLAZO (1 semana) - Proxy de Dexie con Hooks

```typescript
// src/db/enforcedDb.ts

import Dexie from 'dexie';

/**
 * Extensión de Dexie con hooks de validación FK
 */
class EnforcedDb extends Dexie {
  constructor() {
    super('HomeFlow');

    // Hook: ANTES de agregar ActivityLog
    this.activityLogs.hook('creating', async (primKey, obj, trans) => {
      // ✅ Validar userId
      const userExists = await trans.table('userProgress').get(obj.userId);
      if (!userExists) {
        throw new Error(`FK violation: userId "${obj.userId}" not found`);
      }

      // ✅ Validar taskId
      const task = await trans.table('tasks').get(obj.taskId);
      if (!task || task.deleted) {
        throw new Error(`FK violation: taskId "${obj.taskId}" not found or deleted`);
      }

      // Continuar con inserción
    });

    // Hook: ANTES de eliminar Task
    this.tasks.hook('deleting', async (primKey, obj, trans) => {
      // ✅ Cascade delete: eliminar activity logs
      await trans.table('activityLogs')
        .where('taskId')
        .equals(primKey)
        .delete();

      console.log(`Cascade deleted activityLogs for task ${primKey}`);
    });

    // Hook: ANTES de actualizar Task (soft delete)
    this.tasks.hook('updating', async (mods, primKey, obj, trans) => {
      if (mods.deleted === true) {
        // ✅ Cascade: eliminar logs al marcar deleted
        await trans.table('activityLogs')
          .where('taskId')
          .equals(primKey)
          .delete();

        console.log(`Cascade deleted activityLogs for soft-deleted task ${primKey}`);
      }
    });
  }
}

export const db = new EnforcedDb();
```

**Ventaja**: FK enforcement **automático** en TODA la app

---

## 🎯 PARTE 5: Implementación Recomendada (Paso a Paso)

### FASE 1: Esta Semana (30 min)

#### 1.1 Hacer createActivityLog() Privado

```typescript
// src/db/operations/activityLogs.ts

// Renombrar función interna
async function _createActivityLog(...) {
  // ... implementación original
}

// Exportar solo la versión segura
export async function createActivityLog(
  userId: string,
  taskId: string,
  moodBeforeNumeric: MoodLevelNumeric,
  routeUsed: RouteType
): Promise<string> {
  // Validar FKs
  await validateUserId(userId);
  await validateTaskId(taskId);

  // Llamar versión interna
  return await _createActivityLog(userId, taskId, moodBeforeNumeric, routeUsed);
}
```

#### 1.2 Agregar Comentarios de FK

```typescript
// src/db/database.ts

export interface ActivityLog {
  id: string;
  userId: string;  // FK → userProgress.userId (REQUIRED, validated in createActivityLog)
  taskId: string;  // FK → tasks.id (REQUIRED, validated in createActivityLog, excludes deleted)
  completed: boolean;
  // ...
}

export interface Task {
  id: string;
  room?: string;  // FK → rooms.type (MANUAL, string reference, not enforced)
  createdByUser?: string;  // FK → userProgress.userId (for custom tasks only)
  // ...
}
```

#### 1.3 Verificar deleteTask() Cleanup

```typescript
// src/db/operations/tasks.ts

export async function deleteTask(taskId: string): Promise<void> {
  // ...

  // ✅ VERIFICAR: Cascade a activityLogs
  const deletedLogsCount = await db.activityLogs
    .where('taskId')
    .equals(taskId)
    .delete();

  console.log(`✅ Cascade deleted ${deletedLogsCount} activity logs`);

  // ✅ VERIFICAR: Limpiar highImpactTasks
  const allProgress = await db.userProgress.toArray();

  let cleanedCount = 0;
  for (const progress of allProgress) {
    const filtered = progress.highImpactTasks.filter(hit => hit.taskId !== taskId);

    if (filtered.length !== progress.highImpactTasks.length) {
      await db.userProgress.update(progress.userId, {
        highImpactTasks: filtered
      });
      cleanedCount++;
    }
  }

  console.log(`✅ Cleaned highImpactTasks in ${cleanedCount} user records`);
}
```

---

### FASE 2: Próximas 2 Semanas (4 horas)

#### 2.1 Crear SafeDb Wrapper

Crear archivo: `src/db/safeDb.ts`

```typescript
import { db } from './database';
import { validateUserId, validateTaskId } from './operations/tasks';
import { generateId } from '../shared/utils/ids';
import type { ActivityLog, Room, Task } from './database';

/**
 * Wrapper de DB con validación FK automática
 * Usar SIEMPRE en lugar de db.* directo
 */
export class SafeDb {
  // ============================================================================
  // ACTIVITY LOGS
  // ============================================================================

  static async addActivityLog(
    data: Omit<ActivityLog, 'id'>
  ): Promise<string> {
    // Validar FKs
    await validateUserId(data.userId);
    await validateTaskId(data.taskId);

    const id = generateId();
    await db.activityLogs.add({ ...data, id });

    return id;
  }

  // ============================================================================
  // ROOMS
  // ============================================================================

  static async addRoom(data: Omit<Room, 'id'>): Promise<string> {
    // Validar FK
    await validateUserId(data.userId);

    const id = generateId();
    await db.rooms.add({ ...data, id });

    return id;
  }

  // ============================================================================
  // CUSTOM TASKS
  // ============================================================================

  static async addCustomTask(data: Omit<Task, 'id'>): Promise<string> {
    // Validar createdByUser si es custom
    if (data.isCustom && data.createdByUser) {
      await validateUserId(data.createdByUser);
    }

    // Validar room type si existe
    if (data.room) {
      const roomExists = await db.rooms
        .where('type')
        .equals(data.room)
        .first();

      if (!roomExists) {
        throw new Error(`Room type "${data.room}" does not exist`);
      }
    }

    const id = generateId();
    await db.tasks.add({ ...data, id });

    return id;
  }

  // ============================================================================
  // FREQUENT ITEMS (Shopping)
  // ============================================================================

  static async addFrequentItem(
    userId: string,
    name: string,
    category: string
  ): Promise<void> {
    // Validar FK
    await validateUserId(userId);

    await db.frequentItems.add({
      userId,
      name: name.toLowerCase(),
      category,
      purchaseCount: 1,
      averageDaysBetweenPurchases: 0,
      lastPurchased: new Date()
    });
  }
}
```

#### 2.2 Migrar Código Existente

```typescript
// ❌ ANTES:
await db.activityLogs.add({ ... });
await db.rooms.add({ ... });
await db.tasks.add({ ... });

// ✅ DESPUÉS:
await SafeDb.addActivityLog({ ... });
await SafeDb.addRoom({ ... });
await SafeDb.addCustomTask({ ... });
```

#### 2.3 Agregar Tests

```typescript
// src/db/__tests__/safeDb.test.ts

import { SafeDb } from '../safeDb';
import { db } from '../database';

describe('SafeDb FK Validation', () => {
  beforeEach(async () => {
    // Limpiar DB
    await db.delete();
    await db.open();

    // Crear usuario válido
    await db.userProgress.add({
      userId: 'user-1',
      currentStreak: 0,
      longestStreak: 0,
      totalTasksCompleted: 0,
      weeklyPoints: 0,
      weeklyGoal: 10,
      highImpactTasks: []
    });

    // Crear tarea válida
    await db.tasks.add({
      id: 'task-1',
      title: 'Test Task',
      category: 'cleaning',
      deleted: false,
      // ...
    });
  });

  test('addActivityLog - valida userId', async () => {
    // ❌ userId inválido
    await expect(
      SafeDb.addActivityLog({
        userId: 'invalid-user',
        taskId: 'task-1',
        completed: false,
        moodBefore: 'neutral',
        routeUsed: 'good'
      })
    ).rejects.toThrow('User with id "invalid-user" does not exist');
  });

  test('addActivityLog - valida taskId', async () => {
    // ❌ taskId inválido
    await expect(
      SafeDb.addActivityLog({
        userId: 'user-1',
        taskId: 'invalid-task',
        completed: false,
        moodBefore: 'neutral',
        routeUsed: 'good'
      })
    ).rejects.toThrow('Task with id "invalid-task" does not exist');
  });

  test('addActivityLog - éxito con FKs válidos', async () => {
    // ✅ FKs válidos
    const logId = await SafeDb.addActivityLog({
      userId: 'user-1',
      taskId: 'task-1',
      completed: false,
      moodBefore: 'neutral',
      routeUsed: 'good',
      startTime: new Date()
    });

    expect(logId).toBeDefined();

    const log = await db.activityLogs.get(logId);
    expect(log).toBeDefined();
    expect(log!.userId).toBe('user-1');
    expect(log!.taskId).toBe('task-1');
  });

  test('addRoom - valida userId', async () => {
    // ❌ userId inválido
    await expect(
      SafeDb.addRoom({
        userId: 'invalid-user',
        type: 'bedroom',
        name: 'Habitación',
        icon: '🛏️',
        enabled: true,
        priority: 'high',
        points: 0
      })
    ).rejects.toThrow('User with id "invalid-user" does not exist');
  });
});
```

---

### FASE 3: Próximo Mes (1 día)

#### 3.1 Implementar Zod Validation

```bash
npm install zod
```

```typescript
// src/db/schemas.ts

import { z } from 'zod';
import { db } from './database';

// Validadores async de FKs
const userIdExists = z.string().refine(
  async (userId) => {
    const progress = await db.userProgress.get(userId);
    return !!progress;
  },
  { message: 'User does not exist' }
);

const taskIdExists = z.string().refine(
  async (taskId) => {
    const task = await db.tasks.get(taskId);
    return task && !task.deleted;
  },
  { message: 'Task does not exist or is deleted' }
);

// Schema completo de ActivityLog
export const ActivityLogCreateSchema = z.object({
  userId: userIdExists,
  taskId: taskIdExists,
  completed: z.boolean(),
  moodBefore: z.enum(['very_bad', 'bad', 'neutral', 'good', 'very_good']),
  moodAfter: z.enum(['very_bad', 'bad', 'neutral', 'good', 'very_good']).optional(),
  routeUsed: z.enum(['overwhelmed', 'hardtostart', 'tengoalgodeenergia', 'good']),
  startTime: z.date(),
  endTime: z.date().optional(),
  actualMinutes: z.number().min(0).max(1440).optional(),
  moodImprovement: z.number().min(-4).max(4).optional()
});

// Uso
export async function createActivityLogValidated(
  data: z.infer<typeof ActivityLogCreateSchema>
): Promise<string> {
  // ✅ Validar schema completo (tipos + FKs + reglas)
  const validated = await ActivityLogCreateSchema.parseAsync(data);

  const id = generateId();
  await db.activityLogs.add({ ...validated, id });

  return id;
}
```

---

## 📊 PARTE 6: Comparación de Soluciones

| Solución | Tiempo Implementación | Esfuerzo | FK Enforcement | Type Safety | Mantenibilidad |
|----------|----------------------|----------|----------------|-------------|----------------|
| **Status Quo** (validación manual) | 0 | - | ⚠️ Parcial (opcional) | ⭐⭐⭐ | ⭐⭐ |
| **Nivel 1**: Función privada | 5 min | Muy bajo | ✅ Obligatorio | ⭐⭐⭐ | ⭐⭐⭐ |
| **Nivel 2**: SafeDb Wrapper | 2 horas | Bajo | ✅ Obligatorio | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ |
| **Nivel 3**: Zod Validation | 1 día | Medio | ✅ Obligatorio + Reglas | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| **Nivel 4**: Dexie Hooks | 1 semana | Alto | ✅ Automático | ⭐⭐⭐⭐ | ⭐⭐⭐ |

---

## 🎯 RECOMENDACIÓN FINAL

### Implementa en este orden:

**ESTA SEMANA** (30 min):
1. ✅ Hacer `createActivityLog()` con validación obligatoria
2. ✅ Agregar comentarios `// FK:` a todos los campos
3. ✅ Verificar que `deleteTask()` hace cleanup completo

**PRÓXIMAS 2 SEMANAS** (4 horas):
4. ✅ Crear `SafeDb` wrapper
5. ✅ Migrar 5-10 lugares críticos a SafeDb
6. ✅ Escribir tests de validación FK

**PRÓXIMO MES** (1 día):
7. ✅ Implementar Zod schemas
8. ✅ Migrar resto del código a validación con Zod
9. ✅ Documentar matriz de FKs

---

## 📚 RECURSOS

### Lecturas:
- [Dexie Best Practices](https://dexie.org/docs/Tutorial/Best-Practices)
- [Zod Documentation](https://zod.dev/)
- [TypeScript Branded Types](https://egghead.io/blog/using-branded-types-in-typescript)

### Testing:
- [fake-indexeddb](https://www.npmjs.com/package/fake-indexeddb) - Para testing
- [jest-dexie](https://www.npmjs.com/package/jest-dexie)

---

*Guía creada: 2026-01-20*
*Para proyecto: HomeFlow DB v7*
