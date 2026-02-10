/**
 * ✅ NIVEL 2 FK ENFORCEMENT - Operaciones Seguras para UserPatterns
 *
 * Todas las operaciones en este archivo validan Foreign Keys automáticamente
 */

import { db, type UserPatterns } from '../database';
import { validateUserId, validateTaskId, validatePositiveNumber } from './validators';
import { getOrCreateUser } from './users';

// ============================================================================
// CREATE (con validación)
// ============================================================================

/**
 * ✅ V8: Crea UserPatterns con validación de userId
 * Crea automáticamente el usuario en tabla central si no existe
 * @throws Error si el userId ya existe o es inválido
 */
export async function createUserPatterns(
  userId: string,
  initialData?: Partial<UserPatterns>
): Promise<void> {
  // Validar que el userId no esté vacío
  if (!userId || userId.trim() === '') {
    throw new Error('userId is required');
  }

  // ✅ V8: Crear usuario en tabla central PRIMERO
  await getOrCreateUser(userId);

  // Verificar que no exista ya
  const existing = await db.userPatterns.get(userId);
  if (existing) {
    throw new Error(`UserPatterns already exists for user ${userId}`);
  }

  const patterns: UserPatterns = {
    userId,
    preferredTaskTypes: initialData?.preferredTaskTypes ?? [],
    avoidedTaskTypes: initialData?.avoidedTaskTypes ?? [],
    successfulTimeSlots: initialData?.successfulTimeSlots ?? {},
    taskDurations: initialData?.taskDurations ?? [],
    totalPointsEarned: initialData?.totalPointsEarned ?? 0,
    totalTasksCompleted: initialData?.totalTasksCompleted ?? 0,
    consistencyScore: initialData?.consistencyScore ?? 0,
    lastUpdated: new Date(),
  };

  await db.userPatterns.put(patterns);
}

// ============================================================================
// UPDATE (con validación)
// ============================================================================

/**
 * ✅ Añade un tipo de tarea preferida con validación
 */
export async function addPreferredTaskType(
  userId: string,
  taskType: string
): Promise<void> {
  await validateUserId(userId);

  const patterns = await db.userPatterns.get(userId);
  if (!patterns) {
    throw new Error(`UserPatterns not found for user ${userId}`);
  }

  // Evitar duplicados
  if (!patterns.preferredTaskTypes.includes(taskType)) {
    await db.userPatterns.update(userId, {
      preferredTaskTypes: [...patterns.preferredTaskTypes, taskType],
      lastUpdated: new Date(),
    });
  }
}

/**
 * ✅ Añade un tipo de tarea evitada con validación
 */
export async function addAvoidedTaskType(
  userId: string,
  taskType: string
): Promise<void> {
  await validateUserId(userId);

  const patterns = await db.userPatterns.get(userId);
  if (!patterns) {
    throw new Error(`UserPatterns not found for user ${userId}`);
  }

  // Evitar duplicados
  if (!patterns.avoidedTaskTypes.includes(taskType)) {
    await db.userPatterns.update(userId, {
      avoidedTaskTypes: [...patterns.avoidedTaskTypes, taskType],
      lastUpdated: new Date(),
    });
  }
}

/**
 * ✅ Elimina un tipo de tarea preferida con validación
 */
export async function removePreferredTaskType(
  userId: string,
  taskType: string
): Promise<void> {
  await validateUserId(userId);

  const patterns = await db.userPatterns.get(userId);
  if (!patterns) {
    throw new Error(`UserPatterns not found for user ${userId}`);
  }

  const filtered = patterns.preferredTaskTypes.filter((t) => t !== taskType);

  await db.userPatterns.update(userId, {
    preferredTaskTypes: filtered,
    lastUpdated: new Date(),
  });
}

/**
 * ✅ Actualiza slots de tiempo exitosos con validación
 */
export async function updateSuccessfulTimeSlot(
  userId: string,
  timeSlot: string,
  successRate: number
): Promise<void> {
  await validateUserId(userId);

  if (successRate < 0 || successRate > 1) {
    throw new Error('Success rate must be between 0 and 1');
  }

  const patterns = await db.userPatterns.get(userId);
  if (!patterns) {
    throw new Error(`UserPatterns not found for user ${userId}`);
  }

  const updatedSlots = {
    ...patterns.successfulTimeSlots,
    [timeSlot]: successRate,
  };

  await db.userPatterns.update(userId, {
    successfulTimeSlots: updatedSlots,
    lastUpdated: new Date(),
  });
}

/**
 * ✅ Añade una duración de tarea con validación
 */
export async function addTaskDuration(
  userId: string,
  duration: number
): Promise<void> {
  await validateUserId(userId);
  validatePositiveNumber(duration, 'duration');

  const patterns = await db.userPatterns.get(userId);
  if (!patterns) {
    throw new Error(`UserPatterns not found for user ${userId}`);
  }

  // Limitar a últimas 50 duraciones
  const updatedDurations = [...patterns.taskDurations, duration].slice(-50);

  await db.userPatterns.update(userId, {
    taskDurations: updatedDurations,
    lastUpdated: new Date(),
  });
}

/**
 * ✅ Actualiza puntos totales ganados con validación
 */
export async function updateTotalPoints(
  userId: string,
  pointsToAdd: number
): Promise<void> {
  await validateUserId(userId);
  validatePositiveNumber(pointsToAdd, 'pointsToAdd');

  const patterns = await db.userPatterns.get(userId);
  if (!patterns) {
    throw new Error(`UserPatterns not found for user ${userId}`);
  }

  await db.userPatterns.update(userId, {
    totalPointsEarned: patterns.totalPointsEarned + pointsToAdd,
    lastUpdated: new Date(),
  });
}

/**
 * ✅ Incrementa tareas completadas con validación
 */
export async function incrementPatternsTasksCompleted(userId: string): Promise<void> {
  await validateUserId(userId);

  const patterns = await db.userPatterns.get(userId);
  if (!patterns) {
    throw new Error(`UserPatterns not found for user ${userId}`);
  }

  await db.userPatterns.update(userId, {
    totalTasksCompleted: patterns.totalTasksCompleted + 1,
    lastUpdated: new Date(),
  });
}

/**
 * ✅ Actualiza score de consistencia con validación
 */
export async function updateConsistencyScore(
  userId: string,
  newScore: number
): Promise<void> {
  await validateUserId(userId);

  if (newScore < 0 || newScore > 100) {
    throw new Error('Consistency score must be between 0 and 100');
  }

  await db.userPatterns.update(userId, {
    consistencyScore: newScore,
    lastUpdated: new Date(),
  });
}

/**
 * ✅ Actualiza pico de energía detectado con validación
 */
export async function updateDetectedEnergyPeakTime(
  userId: string,
  peakTime: 'morning' | 'afternoon' | 'evening'
): Promise<void> {
  await validateUserId(userId);

  await db.userPatterns.update(userId, {
    detectedEnergyPeakTime: peakTime,
    lastUpdated: new Date(),
  });
}

// ============================================================================
// READ (con validación)
// ============================================================================

/**
 * ✅ Obtiene los patrones del usuario con validación
 */
export async function getUserPatterns(userId: string): Promise<UserPatterns | undefined> {
  await validateUserId(userId);
  return await db.userPatterns.get(userId);
}

/**
 * ✅ Obtiene tipos de tareas preferidas con validación
 */
export async function getPreferredTaskTypes(userId: string): Promise<string[]> {
  await validateUserId(userId);

  const patterns = await db.userPatterns.get(userId);
  return patterns?.preferredTaskTypes ?? [];
}

/**
 * ✅ Obtiene tipos de tareas evitadas con validación
 */
export async function getAvoidedTaskTypes(userId: string): Promise<string[]> {
  await validateUserId(userId);

  const patterns = await db.userPatterns.get(userId);
  return patterns?.avoidedTaskTypes ?? [];
}

/**
 * ✅ Obtiene duración promedio de tareas con validación
 */
export async function getAverageTaskDuration(userId: string): Promise<number> {
  await validateUserId(userId);

  const patterns = await db.userPatterns.get(userId);
  if (!patterns || patterns.taskDurations.length === 0) {
    return 0;
  }

  const sum = patterns.taskDurations.reduce((acc, val) => acc + val, 0);
  return sum / patterns.taskDurations.length;
}

// ============================================================================
// DELETE (con validación)
// ============================================================================

/**
 * ✅ Elimina los patrones del usuario con validación
 */
export async function deleteUserPatterns(userId: string): Promise<void> {
  await validateUserId(userId);

  await db.userPatterns.delete(userId);
  console.log(`✅ UserPatterns deleted for user ${userId}`);
}

/**
 * ✅ Resetea patrones a valores por defecto con validación
 */
export async function resetUserPatterns(userId: string): Promise<void> {
  await validateUserId(userId);

  const resetPatterns: UserPatterns = {
    userId,
    preferredTaskTypes: [],
    avoidedTaskTypes: [],
    successfulTimeSlots: {},
    taskDurations: [],
    totalPointsEarned: 0,
    totalTasksCompleted: 0,
    consistencyScore: 0,
    lastUpdated: new Date(),
  };

  await db.userPatterns.put(resetPatterns);
  console.log(`✅ UserPatterns reset for user ${userId}`);
}
