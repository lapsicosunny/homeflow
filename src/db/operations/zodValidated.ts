/**
 * ✅ NIVEL 3 FK ENFORCEMENT - Operaciones con Validación Zod
 *
 * Este archivo proporciona versiones de operaciones que combinan:
 * - Validación de Foreign Keys (Nivel 1 & 2)
 * - Validación de schemas con Zod (Nivel 3)
 *
 * Todas las funciones aquí validan TANTO FKs como datos en runtime.
 */

import { z } from 'zod';
import { db } from '../database';
import {
  validateUserId,
  validateTaskId,
  validatePositiveNumber,
} from './validators';
import {
  CreateActivityLogSchema,
  CompleteActivityLogSchema,
  UpdateWeeklyPointsSchema,
  UpdateStreakSchema,
  AddHighImpactTaskSchema,
  CreateUserProgressSchema,
  CreateUserPatternsSchema,
  UpdateConsistencyScoreSchema,
  AddTaskTypeSchema,
  UpdateTimeSlotSchema,
  CreateRoomSchema,
  MoodLevelNumericSchema,
  validateOrThrow,
  safeValidate,
} from '../schemas/zodSchemas';
import type { RouteType, MoodLevelNumeric } from '../database';

// ============================================================================
// ACTIVITY LOGS (con Zod + FK validation)
// ============================================================================

/**
 * ✅ Crea un ActivityLog con validación Zod + FK
 * @throws Error si los datos no pasan validación o FK no existe
 */
export async function createActivityLogZod(
  userId: string,
  taskId: string,
  moodBeforeNumeric: MoodLevelNumeric,
  routeUsed: RouteType
): Promise<string> {
  // 1. Validar con Zod
  validateOrThrow(CreateActivityLogSchema, {
    userId,
    taskId,
    moodBefore: moodToLevelString(moodBeforeNumeric),
    routeUsed,
  }, 'ActivityLog');

  // 2. Validar FKs
  await validateUserId(userId);
  await validateTaskId(taskId);

  // 3. Crear (delegar a función existente)
  const { createActivityLog } = await import('./activityLogs');
  return await createActivityLog(userId, taskId, moodBeforeNumeric, routeUsed);
}

/**
 * ✅ Completa un ActivityLog con validación Zod
 */
export async function completeActivityLogZod(
  logId: string,
  moodAfterNumeric: MoodLevelNumeric,
  actualMinutes: number
): Promise<void> {
  // Validar con Zod
  const validated = validateOrThrow(CompleteActivityLogSchema, {
    logId,
    moodAfter: moodToLevelString(moodAfterNumeric),
    actualMinutes,
  }, 'CompleteActivityLog');

  // Validar que el log existe
  const log = await db.activityLogs.get(validated.logId);
  if (!log) {
    throw new Error(`Activity log ${validated.logId} not found`);
  }

  // Completar (delegar a función existente)
  const { completeActivityLog } = await import('./activityLogs');
  return await completeActivityLog(logId, moodAfterNumeric, actualMinutes);
}

// ============================================================================
// USER PROGRESS (con Zod + FK validation)
// ============================================================================

/**
 * ✅ Actualiza puntos semanales con validación Zod + FK
 */
export async function updateWeeklyPointsZod(
  userId: string,
  pointsToAdd: number
): Promise<void> {
  // Validar con Zod
  validateOrThrow(UpdateWeeklyPointsSchema, {
    userId,
    pointsToAdd,
  }, 'UpdateWeeklyPoints');

  // Delegar a función Safe
  const { updateWeeklyPoints } = await import('./userProgressSafe');
  return await updateWeeklyPoints(userId, pointsToAdd);
}

/**
 * ✅ Actualiza racha con validación Zod + FK
 */
export async function updateStreakZod(
  userId: string,
  newStreak: number
): Promise<void> {
  // Validar con Zod
  validateOrThrow(UpdateStreakSchema, {
    userId,
    newStreak,
  }, 'UpdateStreak');

  // Delegar a función Safe
  const { updateStreak } = await import('./userProgressSafe');
  return await updateStreak(userId, newStreak);
}

/**
 * ✅ Añade tarea de alto impacto con validación Zod + FK
 */
export async function addHighImpactTaskZod(
  userId: string,
  taskId: string,
  impact: number
): Promise<void> {
  // Validar con Zod
  validateOrThrow(AddHighImpactTaskSchema, {
    userId,
    taskId,
    impact,
  }, 'AddHighImpactTask');

  // Delegar a función Safe
  const { addHighImpactTask } = await import('./userProgressSafe');
  return await addHighImpactTask(userId, taskId, impact);
}

/**
 * ✅ Crea UserProgress con validación Zod + FK
 */
export async function createUserProgressZod(
  userId: string,
  initialData?: Partial<Parameters<typeof import('./userProgressSafe').createUserProgress>[1]>
): Promise<void> {
  // Validar con Zod
  validateOrThrow(CreateUserProgressSchema, {
    userId,
    ...initialData,
  }, 'CreateUserProgress');

  // Delegar a función Safe
  const { createUserProgress } = await import('./userProgressSafe');
  return await createUserProgress(userId, initialData);
}

// ============================================================================
// USER PATTERNS (con Zod + FK validation)
// ============================================================================

/**
 * ✅ Actualiza consistency score con validación Zod + FK
 */
export async function updateConsistencyScoreZod(
  userId: string,
  newScore: number
): Promise<void> {
  // Validar con Zod
  validateOrThrow(UpdateConsistencyScoreSchema, {
    userId,
    newScore,
  }, 'UpdateConsistencyScore');

  // Delegar a función Safe
  const { updateConsistencyScore } = await import('./userPatternsSafe');
  return await updateConsistencyScore(userId, newScore);
}

/**
 * ✅ Añade tipo de tarea preferida con validación Zod + FK
 */
export async function addPreferredTaskTypeZod(
  userId: string,
  taskType: string
): Promise<void> {
  // Validar con Zod
  validateOrThrow(AddTaskTypeSchema, {
    userId,
    taskType,
  }, 'AddPreferredTaskType');

  // Delegar a función Safe
  const { addPreferredTaskType } = await import('./userPatternsSafe');
  return await addPreferredTaskType(userId, taskType);
}

/**
 * ✅ Actualiza time slot con validación Zod + FK
 */
export async function updateSuccessfulTimeSlotZod(
  userId: string,
  timeSlot: string,
  successRate: number
): Promise<void> {
  // Validar con Zod
  validateOrThrow(UpdateTimeSlotSchema, {
    userId,
    timeSlot,
    successRate,
  }, 'UpdateTimeSlot');

  // Delegar a función Safe
  const { updateSuccessfulTimeSlot } = await import('./userPatternsSafe');
  return await updateSuccessfulTimeSlot(userId, timeSlot, successRate);
}

/**
 * ✅ Crea UserPatterns con validación Zod + FK
 */
export async function createUserPatternsZod(
  userId: string,
  initialData?: Partial<Parameters<typeof import('./userPatternsSafe').createUserPatterns>[1]>
): Promise<void> {
  // Validar con Zod
  validateOrThrow(CreateUserPatternsSchema, {
    userId,
    ...initialData,
  }, 'CreateUserPatterns');

  // Delegar a función Safe
  const { createUserPatterns } = await import('./userPatternsSafe');
  return await createUserPatterns(userId, initialData);
}

// ============================================================================
// ROOMS (con Zod + FK validation)
// ============================================================================

/**
 * ✅ Crea Room con validación Zod + FK
 */
export async function createRoomZod(
  userId: string,
  name: string,
  type?: string,
  icon?: string,
  priority?: 'high' | 'medium' | 'low'
): Promise<string> {
  // Validar con Zod
  validateOrThrow(CreateRoomSchema, {
    userId,
    name,
    type,
    icon,
    priority,
  }, 'CreateRoom');

  // Delegar a función Safe
  const { createRoom } = await import('./roomsSafe');
  return await createRoom(userId, name, type, icon, priority);
}

// ============================================================================
// VALIDATION WRAPPERS
// ============================================================================

/**
 * ✅ Valida datos con Zod de forma segura (no lanza error)
 * Retorna { success: true, data } o { success: false, errors }
 */
export function validateData<T>(
  schema: z.ZodSchema<T>,
  data: unknown
): ReturnType<typeof safeValidate<T>> {
  return safeValidate(schema, data);
}

/**
 * ✅ Valida MoodLevelNumeric con Zod
 */
export function validateMoodLevelZod(mood: number): 1 | 2 | 3 | 4 | 5 {
  return validateOrThrow(MoodLevelNumericSchema, mood, 'MoodLevel') as 1 | 2 | 3 | 4 | 5;
}

// ============================================================================
// HELPERS
// ============================================================================

/**
 * Convierte MoodLevelNumeric a MoodLevel string para validación
 */
function moodToLevelString(mood: MoodLevelNumeric): string {
  const map: Record<MoodLevelNumeric, string> = {
    1: 'very_bad',
    2: 'bad',
    3: 'neutral',
    4: 'good',
    5: 'very_good',
  };
  return map[mood];
}
