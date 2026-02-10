import {
  db,
  type ActivityLog,
  type RouteType,
  type MoodLevel,
  type MoodLevelNumeric,
  numberToMood,
  moodToNumber,
  calculateMoodImprovement,
  generateId
} from '../database';
import { startOfDay, isSameDay } from '../../shared/utils/dateUtils';
import { validateTaskId, validateUserId } from './tasks';

/**
 * ⚠️ FUNCIÓN INTERNA - NO EXPORTAR
 * Crea un nuevo log de actividad SIN validación de foreign keys
 * Usar createActivityLog() (la versión pública) que incluye validación
 */
async function _createActivityLogUnsafe(
  userId: string,
  taskId: string,
  moodBeforeNumeric: MoodLevelNumeric,
  routeUsed: RouteType
): Promise<string> {
  const logId = generateId();

  const log: ActivityLog = {
    id: logId,
    userId,
    taskId,
    startTime: new Date(),
    completed: false,
    moodBefore: numberToMood(moodBeforeNumeric),
    routeUsed,
  };

  await db.activityLogs.add(log);
  return logId;
}

/**
 * ✅ NIVEL 1 FK ENFORCEMENT
 * Crea un nuevo log de actividad con validación automática de foreign keys
 * Esta es la ÚNICA forma segura de crear activity logs
 * @throws Error si taskId o userId no son válidos
 */
export async function createActivityLog(
  userId: string,
  taskId: string,
  moodBeforeNumeric: MoodLevelNumeric,
  routeUsed: RouteType
): Promise<string> {
  // ✅ Validar foreign keys SIEMPRE
  await validateUserId(userId);
  await validateTaskId(taskId);

  // Si las validaciones pasan, crear el log
  return await _createActivityLogUnsafe(userId, taskId, moodBeforeNumeric, routeUsed);
}

/**
 * Actualiza un log de actividad cuando el usuario completa la tarea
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
  const moodImprovement = calculateMoodImprovement(log.moodBefore, moodAfter);

  await db.activityLogs.update(logId, {
    completed: true,
    endTime: new Date(),
    moodAfter,
    actualMinutes,
    moodImprovement,
  });
}

/**
 * Obtiene el conteo de tareas completadas hoy
 * ✅ Optimizado: Usa índice compuesto [userId+completed]
 */
export async function getTodayActivityCount(userId: string): Promise<number> {
  const today = startOfDay(new Date());

  // ✅ Usar índice compuesto [userId+completed] para filtrar directamente
  const logs = await db.activityLogs
    .where({ userId, completed: true })
    .toArray();

  // Filtrar por fecha manualmente (IndexedDB no puede usar índice triple para rangos complejos)
  const todayLogs = logs.filter((log) => {
    const logDate = startOfDay(new Date(log.startTime));
    return isSameDay(logDate, today);
  });

  return todayLogs.length;
}

/**
 * Obtiene los IDs de tareas completadas hoy
 * ✅ Optimizado: Usa índice compuesto [userId+completed]
 */
export async function getCompletedTaskIdsToday(userId: string): Promise<Set<string>> {
  const today = startOfDay(new Date());

  // ✅ Usar índice compuesto [userId+completed] para filtrar directamente
  const logs = await db.activityLogs
    .where({ userId, completed: true })
    .toArray();

  // Filtrar por fecha manualmente
  const todayLogs = logs.filter((log) => {
    const logDate = startOfDay(new Date(log.startTime));
    return isSameDay(logDate, today);
  });

  return new Set(todayLogs.map(log => log.taskId));
}

/**
 * Obtiene los logs recientes del usuario
 * ✅ Optimizado: Usa índice compuesto [userId+completed]
 */
export async function getRecentLogs(
  userId: string,
  limit: number = 10
): Promise<ActivityLog[]> {
  // ✅ Usar índice compuesto [userId+completed] para filtrar directamente
  const logs = await db.activityLogs
    .where({ userId, completed: true })
    .reverse()
    .limit(limit)
    .toArray();

  return logs;
}

/**
 * Obtiene logs completados del usuario
 * ✅ Optimizado: Usa índice compuesto [userId+completed]
 */
export async function getCompletedLogs(userId: string): Promise<ActivityLog[]> {
  // ✅ Usar índice compuesto [userId+completed] para filtrar directamente
  return await db.activityLogs
    .where({ userId, completed: true })
    .reverse()
    .sortBy('startTime');
}
