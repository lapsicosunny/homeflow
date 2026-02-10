/**
 * ✅ NIVEL 2 FK ENFORCEMENT - Validadores Centralizados
 *
 * Este archivo contiene todos los validadores de Foreign Keys
 * para garantizar la integridad referencial en IndexedDB.
 */

import { db } from '../database';

// ============================================================================
// VALIDADORES DE FOREIGN KEYS
// ============================================================================

/**
 * ✅ V8: Valida que un userId existe en la base de datos
 * Verifica primero en tabla central de users (V8+), con fallback a tablas antiguas (pre-V8)
 * @param userId - ID del usuario a validar
 * @throws Error si el usuario no existe o está inactivo
 */
export async function validateUserId(userId: string): Promise<void> {
  if (!userId || userId.trim() === '') {
    throw new Error('userId is required');
  }

  // ✅ V8: Validación optimizada - 1 query en lugar de 3
  const user = await db.users.get(userId);

  if (user) {
    // Usuario encontrado en tabla central (V8+)
    if (!user.isActive) {
      throw new Error(`User ${userId} is inactive`);
    }
    return; // ✅ Usuario válido y activo
  }

  // Fallback para bases de datos pre-V8 (migración en progreso)
  // Verificar que el usuario existe en al menos una de las tablas relacionadas
  const [patterns, progress, tccProfile] = await Promise.all([
    db.userPatterns.get(userId),
    db.userProgress.get(userId),
    db.userTCCProfiles.where('userId').equals(userId).first(),
  ]);

  const userExists = patterns || progress || tccProfile;

  if (!userExists) {
    throw new Error(`User ${userId} not found`);
  }

  // ⚠️ Usuario encontrado en tablas antiguas pero no en users
  // Esto puede suceder durante la migración V7→V8
  console.warn(`⚠️ User ${userId} found in legacy tables but not in central users table. Migration may be in progress.`);
}

/**
 * Valida que un taskId existe y no está eliminado
 */
export async function validateTaskId(taskId: string): Promise<void> {
  if (!taskId || taskId.trim() === '') {
    throw new Error('taskId is required');
  }

  const task = await db.tasks.get(taskId);

  if (!task) {
    throw new Error(`Task ${taskId} not found`);
  }

  if (task.deleted) {
    throw new Error(`Task ${taskId} has been deleted`);
  }
}

/**
 * Valida que un roomId existe
 */
export async function validateRoomId(roomId: string, userId: string): Promise<void> {
  if (!roomId || roomId.trim() === '') {
    throw new Error('roomId is required');
  }

  const room = await db.rooms
    .where({ userId, name: roomId })
    .first();

  if (!room) {
    throw new Error(`Room ${roomId} not found for user ${userId}`);
  }
}

/**
 * Valida que un activityLogId existe
 */
export async function validateActivityLogId(logId: string): Promise<void> {
  if (!logId || logId.trim() === '') {
    throw new Error('logId is required');
  }

  const log = await db.activityLogs.get(logId);

  if (!log) {
    throw new Error(`Activity log ${logId} not found`);
  }
}

/**
 * Valida que un tccProfileId existe
 */
export async function validateTCCProfileId(profileId: number): Promise<void> {
  if (!profileId) {
    throw new Error('profileId is required');
  }

  const profile = await db.userTCCProfiles.get(profileId);

  if (!profile) {
    throw new Error(`TCC Profile ${profileId} not found`);
  }
}

// ============================================================================
// VALIDADORES DE DEPENDENCIAS (para deletes)
// ============================================================================

/**
 * Verifica si una tarea tiene activity logs dependientes
 * Retorna true si tiene logs, false si no
 */
export async function hasActivityLogs(taskId: string): Promise<boolean> {
  const count = await db.activityLogs
    .where('taskId')
    .equals(taskId)
    .count();

  return count > 0;
}

/**
 * Verifica si un usuario tiene datos relacionados
 * Útil antes de eliminar un usuario
 */
export async function getUserDependencies(userId: string): Promise<{
  hasTasks: boolean;
  hasActivityLogs: boolean;
  hasRooms: boolean;
  hasProgress: boolean;
  hasPatterns: boolean;
  hasTCCProfile: boolean;
}> {
  const [tasksCount, logsCount, roomsCount, progress, patterns, tccProfile] = await Promise.all([
    db.tasks.where('userId').equals(userId).count(),
    db.activityLogs.where('userId').equals(userId).count(),
    db.rooms.where('userId').equals(userId).count(),
    db.userProgress.get(userId),
    db.userPatterns.get(userId),
    db.userTCCProfiles.where('userId').equals(userId).first(),
  ]);

  return {
    hasTasks: tasksCount > 0,
    hasActivityLogs: logsCount > 0,
    hasRooms: roomsCount > 0,
    hasProgress: !!progress,
    hasPatterns: !!patterns,
    hasTCCProfile: !!tccProfile,
  };
}

// ============================================================================
// VALIDADORES DE DATOS (Type Safety)
// ============================================================================

/**
 * Valida que un valor es un MoodLevelNumeric válido (1-5)
 */
export function validateMoodLevel(mood: number): asserts mood is 1 | 2 | 3 | 4 | 5 {
  if (![1, 2, 3, 4, 5].includes(mood)) {
    throw new Error(`Invalid mood level: ${mood}. Must be between 1 and 5`);
  }
}

/**
 * Valida que una fecha no es futura
 */
export function validateNotFutureDate(date: Date): void {
  if (date > new Date()) {
    throw new Error('Date cannot be in the future');
  }
}

/**
 * Valida que un número es positivo
 */
export function validatePositiveNumber(value: number, fieldName: string): void {
  if (value < 0) {
    throw new Error(`${fieldName} must be a positive number`);
  }
}

/**
 * Valida que una duración en minutos es razonable (entre 1 y 480 minutos = 8 horas)
 */
export function validateTaskDuration(minutes: number): void {
  if (minutes < 1 || minutes > 480) {
    throw new Error(`Task duration must be between 1 and 480 minutes, got ${minutes}`);
  }
}
