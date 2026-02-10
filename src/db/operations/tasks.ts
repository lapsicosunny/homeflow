import { db, type Task, type EmotionalState, type Room } from '../database';
import {
  validateUserId as _validateUserId,
  validateRoomId,
  validateTaskDuration,
} from './validators';

// ============================================================================
// VALIDACIÓN DE FOREIGN KEYS CON CACHE
// ============================================================================

/**
 * Cache simple para validaciones de tareas
 * - Expira después de 30 segundos
 * - Se limpia automáticamente cuando está lleno (max 100 items)
 */
interface CacheEntry {
  task: Task;
  timestamp: number;
}

const taskCache = new Map<string, CacheEntry>();
const CACHE_TTL = 30000; // 30 segundos
const CACHE_MAX_SIZE = 100;

/**
 * Limpia entradas expiradas del cache
 */
function cleanExpiredCache(): void {
  const now = Date.now();
  const toDelete: string[] = [];

  for (const [taskId, entry] of taskCache.entries()) {
    if (now - entry.timestamp > CACHE_TTL) {
      toDelete.push(taskId);
    }
  }

  toDelete.forEach(id => taskCache.delete(id));
}

/**
 * Invalida el cache para una tarea específica
 */
export function invalidateTaskCache(taskId: string): void {
  taskCache.delete(taskId);
}

/**
 * Limpia todo el cache
 */
export function clearTaskCache(): void {
  taskCache.clear();
}

/**
 * Valida que una tarea exista y no esté eliminada (con cache)
 * @throws Error si la tarea no existe o está eliminada
 */
export async function validateTaskId(taskId: string): Promise<Task> {
  // Limpiar cache expirado periódicamente
  if (taskCache.size > CACHE_MAX_SIZE) {
    cleanExpiredCache();
  }

  // Verificar cache
  const cached = taskCache.get(taskId);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    if (cached.task.deleted) {
      throw new Error(`Task with id "${taskId}" has been deleted`);
    }
    return cached.task;
  }

  // Si no está en cache, consultar DB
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

/**
 * Valida que un usuario exista
 * @throws Error si el usuario no existe
 */
export async function validateUserId(userId: string): Promise<void> {
  const progress = await db.userProgress.get(userId);

  if (!progress) {
    throw new Error(`User with id "${userId}" does not exist`);
  }
}

/**
 * Obtiene una tarea por su ID
 */
export async function getTaskById(taskId: string): Promise<Task | undefined> {
  return await db.tasks.get(taskId);
}

/**
 * Obtiene todas las tareas
 */
export async function getAllTasks(): Promise<Task[]> {
  return await db.tasks.toArray();
}

/**
 * Filtra tareas según el estado emocional del usuario
 */
export function filterTasksByEmotionalState(
  tasks: Task[],
  emotionalState: EmotionalState
): Task[] {
  switch (emotionalState) {
    case 'overwhelmed':
      // Solo micro-tareas, sin decisiones, mínimo movimiento
      return tasks.filter(
        (t) =>
          t.isMicroTask &&
          !t.requiresDecisions &&
          t.estimatedMinutes <= 3
      );

    case 'hardtostart':
      // Micro-tareas + bajo esfuerzo
      return tasks.filter(
        (t) =>
          (t.isMicroTask || t.effortLevel === 'low') &&
          t.estimatedMinutes <= 10
      );

    case 'tengoalgodeenergia':
      // Excluir alto esfuerzo, priorizar medio impacto
      return tasks.filter(
        (t) =>
          t.effortLevel !== 'high' &&
          t.impactLevel !== 'low'
      );

    case 'good':
      // Todas las tareas disponibles
      return tasks;

    default:
      return tasks;
  }
}

/**
 * Prioriza tareas según habitaciones del usuario y progreso
 */
export function prioritizeTasks(
  tasks: Task[],
  userRooms: Room[],
  highImpactTasks: Array<{ taskId: string; avgMoodImprovement: number; timesCompleted: number }>
): Task[] {
  const scoredTasks = tasks.map((task) => {
    let score = 0;

    // Prioridad de habitación (0-30 puntos)
    const room = userRooms.find((r) => r.type === task.room);
    if (room?.priority === 'high') score += 30;
    else if (room?.priority === 'medium') score += 15;

    // Nivel de impacto (0-20 puntos)
    if (task.impactLevel === 'high') score += 20;
    else if (task.impactLevel === 'medium') score += 10;

    // Historial de high-impact (0-30 puntos)
    const historyData = highImpactTasks.find((h) => h.taskId === task.id);
    if (historyData && historyData.avgMoodImprovement > 0) {
      score += historyData.avgMoodImprovement * 10;
    }

    // Tiempo desde última limpieza (0-20 puntos)
    if (room?.lastCleaned) {
      const daysSince = Math.floor(
        (Date.now() - new Date(room.lastCleaned).getTime()) / (1000 * 60 * 60 * 24)
      );
      score += Math.min(daysSince * 2, 20);
    }

    return { task, score };
  });

  // Ordenar por score descendente
  scoredTasks.sort((a, b) => b.score - a.score);

  // Retornar top 8 tareas
  return scoredTasks.slice(0, 8).map((st) => st.task);
}

/**
 * Obtiene tareas recomendadas según estado emocional y contexto del usuario
 */
export async function getRecommendedTasks(
  emotionalState: EmotionalState,
  userId: string
): Promise<Task[]> {
  // Obtener todas las tareas
  const allTasks = await getAllTasks();

  // Obtener habitaciones del usuario
  const userRooms = await db.rooms.where('userId').equals(userId).toArray();

  // Obtener progreso del usuario
  const { getOrCreateUser } = await import('../database');
  const progress = await getOrCreateUser(userId);

  // Filtrar por estado emocional
  const filteredTasks = filterTasksByEmotionalState(allTasks, emotionalState);

  // Priorizar tareas
  const prioritizedTasks = prioritizeTasks(
    filteredTasks,
    userRooms,
    progress.highImpactTasks || []
  );

  return prioritizedTasks;
}

// ============================================================================
// SOFT DELETE
// ============================================================================

/**
 * ✅ CASCADE DELETE INMEDIATO Y ATÓMICO
 * Elimina una tarea usando soft delete (marca como eliminada sin borrar físicamente)
 * También limpia referencias en highImpactTasks de todos los usuarios
 *
 * GARANTÍAS:
 * - Usa transacción atómica de Dexie (todo o nada)
 * - Elimina activity logs inmediatamente (no espera 24h)
 * - Limpia highImpactTasks en userProgress
 * - Invalida cache de validación
 *
 * @param taskId - ID de la tarea a eliminar
 * @returns Promise con resumen de la operación
 * @throws Error si la tarea no existe o ya está eliminada
 */
export async function deleteTask(taskId: string): Promise<{
  taskId: string;
  deletedActivityLogs: number;
  cleanedHighImpactReferences: number;
}> {
  // Validar que la tarea existe (fuera de la transacción para fail-fast)
  const task = await validateTaskId(taskId);

  console.log(`🗑️ Iniciando cascade delete para task ${taskId} (${task.title})`);

  // ============================================================================
  // TRANSACCIÓN ATÓMICA: Todo o nada
  // ============================================================================
  const result = await db.transaction(
    'rw',
    [db.tasks, db.activityLogs, db.userProgress],
    async () => {
      const summary = {
        taskId,
        deletedActivityLogs: 0,
        cleanedHighImpactReferences: 0,
      };

      // ========== PASO 1: Soft delete en tasks ==========
      await db.tasks.update(taskId, {
        deleted: true,
        deletedAt: new Date(),
      });
      console.log(`  ✅ Task ${taskId} marcada como eliminada`);

      // ========== PASO 2: CASCADE DELETE - Activity Logs ==========
      const deletedLogsCount = await db.activityLogs
        .where('taskId')
        .equals(taskId)
        .delete();

      summary.deletedActivityLogs = deletedLogsCount;

      if (deletedLogsCount > 0) {
        console.log(`  ✅ Cascade delete: Eliminados ${deletedLogsCount} activity logs`);
      } else {
        console.log(`  ℹ️  No hay activity logs para eliminar`);
      }

      // ========== PASO 3: Limpiar highImpactTasks references ==========
      const allProgress = await db.userProgress.toArray();

      for (const progress of allProgress) {
        if (progress.highImpactTasks && progress.highImpactTasks.length > 0) {
          const originalLength = progress.highImpactTasks.length;
          const filteredTasks = progress.highImpactTasks.filter(
            (hit) => hit.taskId !== taskId
          );

          if (filteredTasks.length !== originalLength) {
            await db.userProgress.update(progress.userId, {
              highImpactTasks: filteredTasks,
            });
            summary.cleanedHighImpactReferences++;
          }
        }
      }

      if (summary.cleanedHighImpactReferences > 0) {
        console.log(
          `  ✅ Limpiadas ${summary.cleanedHighImpactReferences} referencias en highImpactTasks`
        );
      }

      return summary;
    }
  );

  // ========== PASO 4: Invalidar cache (fuera de transacción) ==========
  invalidateTaskCache(taskId);

  // ========== RESUMEN FINAL ==========
  console.log(`✅ Cascade delete completado para task ${taskId}:`);
  console.log(`   - Activity logs eliminados: ${result.deletedActivityLogs}`);
  console.log(`   - HighImpact referencias limpiadas: ${result.cleanedHighImpactReferences}`);

  return result;
}

/**
 * Limpia datos huérfanos en la base de datos
 * Encuentra y reporta activity logs que referencian tareas eliminadas o inexistentes
 */
export async function cleanOrphanedData(): Promise<{
  orphanedLogs: number;
  orphanedHighImpact: number;
}> {
  let orphanedLogs = 0;
  let orphanedHighImpact = 0;

  console.log('🔍 Buscando datos huérfanos...');

  // 1. Limpiar activity logs con tareas inexistentes o eliminadas
  const allLogs = await db.activityLogs.toArray();
  const allTasks = await db.tasks.toArray();
  const validTaskIds = new Set(
    allTasks.filter((t) => !t.deleted).map((t) => t.id)
  );

  for (const log of allLogs) {
    if (!validTaskIds.has(log.taskId)) {
      console.warn(`⚠️  Activity log ${log.id} references non-existent or deleted task ${log.taskId}`);
      orphanedLogs++;
    }
  }

  // 2. Limpiar highImpactTasks con referencias inválidas
  const allProgress = await db.userProgress.toArray();

  for (const progress of allProgress) {
    if (progress.highImpactTasks && progress.highImpactTasks.length > 0) {
      const originalLength = progress.highImpactTasks.length;
      const cleanedTasks = progress.highImpactTasks.filter(
        (hit) => validTaskIds.has(hit.taskId)
      );

      if (cleanedTasks.length < originalLength) {
        await db.userProgress.update(progress.userId, {
          highImpactTasks: cleanedTasks
        });
        orphanedHighImpact += originalLength - cleanedTasks.length;
      }
    }
  }

  console.log(`✅ Limpieza completada:`);
  console.log(`   - ${orphanedLogs} activity logs huérfanos encontrados`);
  console.log(`   - ${orphanedHighImpact} highImpactTasks inválidos limpiados`);

  return { orphanedLogs, orphanedHighImpact };
}
