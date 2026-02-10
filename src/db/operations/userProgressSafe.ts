/**
 * ✅ NIVEL 2 FK ENFORCEMENT - Operaciones Seguras para UserProgress
 *
 * Todas las operaciones en este archivo validan Foreign Keys automáticamente
 */

import { db, type UserProgress } from '../database';
import { validateUserId, validateTaskId, validatePositiveNumber } from './validators';
import { getOrCreateUser } from './users';

// Tipo para high impact tasks (inline del UserProgress interface)
type HighImpactTask = UserProgress['highImpactTasks'][number];

// ============================================================================
// CREATE (con validación)
// ============================================================================

/**
 * ✅ V8: Crea un UserProgress con validación de userId
 * Crea automáticamente el usuario en tabla central si no existe
 * @throws Error si el userId ya existe o es inválido
 */
export async function createUserProgress(
  userId: string,
  initialData?: Partial<UserProgress>
): Promise<void> {
  // Validar que el userId no esté vacío
  if (!userId || userId.trim() === '') {
    throw new Error('userId is required');
  }

  // ✅ V8: Crear usuario en tabla central PRIMERO
  await getOrCreateUser(userId);

  // Verificar que no exista ya
  const existing = await db.userProgress.get(userId);
  if (existing) {
    throw new Error(`UserProgress already exists for user ${userId}`);
  }

  const progress: UserProgress = {
    userId,
    currentStreak: initialData?.currentStreak ?? 0,
    longestStreak: initialData?.longestStreak ?? 0,
    lastActivityDate: initialData?.lastActivityDate ?? new Date(),
    totalTasksCompleted: initialData?.totalTasksCompleted ?? 0,
    weeklyPoints: initialData?.weeklyPoints ?? 0,
    weeklyGoal: initialData?.weeklyGoal ?? 10,
    highImpactTasks: initialData?.highImpactTasks ?? [],
  };

  await db.userProgress.put(progress);
}

// ============================================================================
// UPDATE (con validación)
// ============================================================================

/**
 * ✅ Actualiza puntos semanales con validación
 */
export async function updateWeeklyPoints(
  userId: string,
  pointsToAdd: number
): Promise<void> {
  await validateUserId(userId);
  validatePositiveNumber(pointsToAdd, 'pointsToAdd');

  const progress = await db.userProgress.get(userId);
  if (!progress) {
    throw new Error(`UserProgress not found for user ${userId}`);
  }

  await db.userProgress.update(userId, {
    weeklyPoints: progress.weeklyPoints + pointsToAdd,
  });
}

/**
 * ✅ Actualiza racha actual con validación
 */
export async function updateStreak(
  userId: string,
  newStreak: number
): Promise<void> {
  await validateUserId(userId);
  validatePositiveNumber(newStreak, 'newStreak');

  const progress = await db.userProgress.get(userId);
  if (!progress) {
    throw new Error(`UserProgress not found for user ${userId}`);
  }

  const updates: Partial<UserProgress> = {
    currentStreak: newStreak,
    lastActivityDate: new Date(),
  };

  // Actualizar longest streak si es necesario
  if (newStreak > progress.longestStreak) {
    updates.longestStreak = newStreak;
  }

  await db.userProgress.update(userId, updates);
}

/**
 * ✅ Incrementa tareas completadas con validación
 */
export async function incrementTasksCompleted(userId: string): Promise<void> {
  await validateUserId(userId);

  const progress = await db.userProgress.get(userId);
  if (!progress) {
    throw new Error(`UserProgress not found for user ${userId}`);
  }

  await db.userProgress.update(userId, {
    totalTasksCompleted: progress.totalTasksCompleted + 1,
  });
}

/**
 * ✅ Añade una tarea de alto impacto con validación de FKs
 */
export async function addHighImpactTask(
  userId: string,
  taskId: string,
  impact: number
): Promise<void> {
  // Validar FKs
  await validateUserId(userId);
  await validateTaskId(taskId);

  // Validar impact
  if (impact < 0 || impact > 100) {
    throw new Error('Impact must be between 0 and 100');
  }

  const progress = await db.userProgress.get(userId);
  if (!progress) {
    throw new Error(`UserProgress not found for user ${userId}`);
  }

  const newHighImpactTask: HighImpactTask = {
    taskId,
    avgMoodImprovement: impact,
    timesCompleted: 1,
  };

  // Añadir y limitar a últimas 10 tareas
  const updatedHighImpactTasks = [
    newHighImpactTask,
    ...progress.highImpactTasks,
  ].slice(0, 10);

  await db.userProgress.update(userId, {
    highImpactTasks: updatedHighImpactTasks,
  });
}

/**
 * ✅ Elimina una tarea de alto impacto con validación
 */
export async function removeHighImpactTask(
  userId: string,
  taskId: string
): Promise<void> {
  await validateUserId(userId);

  const progress = await db.userProgress.get(userId);
  if (!progress) {
    throw new Error(`UserProgress not found for user ${userId}`);
  }

  const filteredTasks = progress.highImpactTasks.filter(
    (hit) => hit.taskId !== taskId
  );

  await db.userProgress.update(userId, {
    highImpactTasks: filteredTasks,
  });
}

/**
 * ✅ Resetea puntos semanales con validación
 */
export async function resetWeeklyPoints(userId: string): Promise<void> {
  await validateUserId(userId);

  await db.userProgress.update(userId, {
    weeklyPoints: 0,
  });
}

/**
 * ✅ Actualiza meta semanal con validación
 */
export async function updateWeeklyGoal(
  userId: string,
  newGoal: number
): Promise<void> {
  await validateUserId(userId);
  validatePositiveNumber(newGoal, 'newGoal');

  if (newGoal > 100) {
    throw new Error('Weekly goal cannot exceed 100 tasks');
  }

  await db.userProgress.update(userId, {
    weeklyGoal: newGoal,
  });
}

// ============================================================================
// READ (con validación)
// ============================================================================

/**
 * ✅ Obtiene el progreso del usuario con validación
 */
export async function getUserProgress(userId: string): Promise<UserProgress | undefined> {
  await validateUserId(userId);
  return await db.userProgress.get(userId);
}

/**
 * ✅ Obtiene tareas de alto impacto del usuario con validación
 */
export async function getHighImpactTasks(userId: string): Promise<HighImpactTask[]> {
  await validateUserId(userId);

  const progress = await db.userProgress.get(userId);
  return progress?.highImpactTasks ?? [];
}

// ============================================================================
// DELETE (con validación)
// ============================================================================

/**
 * ✅ Elimina el progreso del usuario con validación
 */
export async function deleteUserProgress(userId: string): Promise<void> {
  await validateUserId(userId);

  await db.userProgress.delete(userId);
  console.log(`✅ UserProgress deleted for user ${userId}`);
}
