import { db, type User } from '../database';
import { deleteTask } from './tasks';

// ============================================================================
// ✅ V8: OPERACIONES CRUD PARA TABLA CENTRAL DE USERS
// ============================================================================

/**
 * ✅ Crea un nuevo usuario en la tabla central
 * @param userId - ID del usuario (generalmente desde localStorage)
 * @param data - Datos opcionales del usuario
 * @returns Promise<User>
 * @throws Error si el usuario ya existe
 */
export async function createUser(
  userId: string,
  data?: Partial<Omit<User, 'id' | 'createdAt' | 'lastActive' | 'isActive'>>
): Promise<User> {
  if (!userId || userId.trim() === '') {
    throw new Error('userId is required');
  }

  // Verificar que no exista
  const existing = await db.users.get(userId);
  if (existing) {
    throw new Error(`User ${userId} already exists`);
  }

  const user: User = {
    id: userId,
    createdAt: new Date(),
    lastActive: new Date(),
    isActive: true,
    ...data,
  };

  await db.users.add(user);
  console.log(`✅ User ${userId} created in central table`);

  return user;
}

/**
 * ✅ Obtiene un usuario por su ID
 * @param userId - ID del usuario
 * @returns Promise<User | undefined>
 */
export async function getUser(userId: string): Promise<User | undefined> {
  return await db.users.get(userId);
}

/**
 * ✅ Crea usuario si no existe, o lo retorna si ya existe
 * También crea UserProgress y UserPatterns si no existen (datos relacionados obligatorios)
 * Útil para inicialización automática
 */
export async function getOrCreateUser(userId: string): Promise<User> {
  let user = await db.users.get(userId);

  if (!user) {
    user = await createUser(userId);

    // ✅ TAMBIÉN CREAR UserProgress si no existe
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
      console.log(`✅ UserProgress created for ${userId}`);
    }

    // ✅ TAMBIÉN CREAR UserPatterns si no existe
    const existingPatterns = await db.userPatterns.get(userId);
    if (!existingPatterns) {
      await db.userPatterns.add({
        userId,
        preferredTaskTypes: [],
        avoidedTaskTypes: [],
        successfulTimeSlots: {},
        taskDurations: [],
        totalPointsEarned: 0,
        totalTasksCompleted: 0,
        consistencyScore: 0,
        lastUpdated: new Date(),
      });
      console.log(`✅ UserPatterns created for ${userId}`);
    }
  } else {
    // Actualizar lastActive
    await updateUserActivity(userId);
  }

  return user;
}

/**
 * ✅ Actualiza lastActive del usuario
 * Se llama automáticamente en cada interacción
 */
export async function updateUserActivity(userId: string): Promise<void> {
  await db.users.update(userId, {
    lastActive: new Date(),
  });
}

/**
 * ✅ Actualiza datos del usuario
 */
export async function updateUser(
  userId: string,
  updates: Partial<Omit<User, 'id' | 'createdAt'>>
): Promise<void> {
  const user = await db.users.get(userId);
  if (!user) {
    throw new Error(`User ${userId} not found`);
  }

  await db.users.update(userId, updates);
  console.log(`✅ User ${userId} updated`);
}

/**
 * ✅ Desactiva un usuario (soft delete)
 */
export async function deactivateUser(userId: string): Promise<void> {
  const user = await db.users.get(userId);
  if (!user) {
    throw new Error(`User ${userId} not found`);
  }

  await db.users.update(userId, {
    isActive: false,
  });

  console.log(`✅ User ${userId} deactivated`);
}

/**
 * ✅ Reactiva un usuario
 */
export async function reactivateUser(userId: string): Promise<void> {
  const user = await db.users.get(userId);
  if (!user) {
    throw new Error(`User ${userId} not found`);
  }

  await db.users.update(userId, {
    isActive: true,
    lastActive: new Date(),
  });

  console.log(`✅ User ${userId} reactivated`);
}

/**
 * ✅ Obtiene todos los usuarios activos
 */
export async function getActiveUsers(): Promise<User[]> {
  return await db.users
    .where('isActive')
    .equals(1)  // Dexie usa 1 para true en índices
    .toArray();
}

/**
 * ✅ Obtiene el conteo total de usuarios
 */
export async function getUsersCount(): Promise<number> {
  return await db.users.count();
}

// ============================================================================
// OPERACIONES DE ELIMINACIÓN CON CASCADE DELETE
// ============================================================================

/**
 * Elimina un usuario y TODOS sus datos relacionados (Cascade Delete Completo)
 *
 * Este método implementa CASCADE DELETE manual para IndexedDB, eliminando:
 * 1. Perfil TCC (UserTCCProfile)
 * 2. Patrones detectados (UserPatterns)
 * 3. Progreso del usuario (UserProgress)
 * 4. Activity logs del usuario
 * 5. Tareas del usuario (que a su vez eliminará sus activity logs por cascade)
 * 6. Habitaciones del usuario (Rooms)
 * 7. Finalmente, el usuario mismo
 *
 * @param userId - ID del usuario a eliminar
 * @returns Promise con resumen de eliminación
 */
export async function deleteUserCascade(userId: string): Promise<{
  deletedTCCProfiles: number;
  deletedPatterns: boolean;
  deletedProgress: boolean;
  deletedActivityLogs: number;
  deletedTasks: number;
  deletedRooms: number;
  deletedUser: boolean;
}> {
  console.log(`🗑️ Iniciando cascade delete para usuario: ${userId}`);

  const summary = {
    deletedTCCProfiles: 0,
    deletedPatterns: false,
    deletedProgress: false,
    deletedActivityLogs: 0,
    deletedTasks: 0,
    deletedRooms: 0,
    deletedUser: false,
  };

  // ============================================================================
  // 1. ELIMINAR PERFIL TCC
  // ============================================================================
  const tccProfiles = await db.userTCCProfiles
    .where('userId')
    .equals(userId)
    .toArray();

  for (const profile of tccProfiles) {
    if (profile.id) {
      await db.userTCCProfiles.delete(profile.id);
      summary.deletedTCCProfiles++;
    }
  }

  if (summary.deletedTCCProfiles > 0) {
    console.log(`✅ Cascade delete: Eliminados ${summary.deletedTCCProfiles} perfiles TCC`);
  }

  // ============================================================================
  // 2. ELIMINAR PATTERNS
  // ============================================================================
  try {
    await db.userPatterns.delete(userId);
    summary.deletedPatterns = true;
    console.log(`✅ Cascade delete: Eliminado UserPatterns`);
  } catch (error) {
    console.warn(`⚠️ UserPatterns no encontrado o ya eliminado`);
  }

  // ============================================================================
  // 3. ELIMINAR PROGRESS
  // ============================================================================
  try {
    await db.userProgress.delete(userId);
    summary.deletedProgress = true;
    console.log(`✅ Cascade delete: Eliminado UserProgress`);
  } catch (error) {
    console.warn(`⚠️ UserProgress no encontrado o ya eliminado`);
  }

  // ============================================================================
  // 4. ELIMINAR ACTIVITY LOGS (antes de eliminar tareas)
  // ============================================================================
  const logsCount = await db.activityLogs
    .where('userId')
    .equals(userId)
    .delete();

  summary.deletedActivityLogs = logsCount;

  if (logsCount > 0) {
    console.log(`✅ Cascade delete: Eliminados ${logsCount} activity logs`);
  }

  // ============================================================================
  // 5. ELIMINAR TAREAS (esto eliminará sus activity logs por cascade interno)
  // ============================================================================
  const userTasks = await db.tasks
    .where('userId')
    .equals(userId)
    .toArray();

  let totalLogsFromTasks = 0;

  for (const task of userTasks) {
    // deleteTask ahora retorna un resumen de la operación
    const taskResult = await deleteTask(task.id);
    summary.deletedTasks++;
    totalLogsFromTasks += taskResult.deletedActivityLogs;
  }

  if (summary.deletedTasks > 0) {
    console.log(`✅ Cascade delete: Eliminadas ${summary.deletedTasks} tareas`);
    console.log(`   └─ Activity logs eliminados desde tareas: ${totalLogsFromTasks}`);
  }

  // ============================================================================
  // 6. ELIMINAR ROOMS
  // ============================================================================
  const roomsCount = await db.rooms
    .where('userId')
    .equals(userId)
    .delete();

  summary.deletedRooms = roomsCount;

  if (roomsCount > 0) {
    console.log(`✅ Cascade delete: Eliminadas ${roomsCount} habitaciones`);
  }

  // ============================================================================
  // 7. ✅ V8: ELIMINAR USUARIO DE TABLA CENTRAL
  // ============================================================================
  try {
    await db.users.delete(userId);
    summary.deletedUser = true;
    console.log(`✅ Cascade delete: Usuario ${userId} eliminado de tabla central`);
  } catch (error) {
    console.warn(`⚠️ Usuario no encontrado en tabla central (pre-V8 database)`);
    summary.deletedUser = true;  // Marcar como eliminado de todas formas
  }

  // ============================================================================
  // RESUMEN FINAL
  // ============================================================================
  console.log(`\n📊 Resumen de cascade delete para ${userId}:`);
  console.log(`   - TCC Profiles: ${summary.deletedTCCProfiles}`);
  console.log(`   - Patterns: ${summary.deletedPatterns ? 'Sí' : 'No'}`);
  console.log(`   - Progress: ${summary.deletedProgress ? 'Sí' : 'No'}`);
  console.log(`   - Activity Logs: ${summary.deletedActivityLogs}`);
  console.log(`   - Tasks: ${summary.deletedTasks}`);
  console.log(`   - Rooms: ${summary.deletedRooms}`);
  console.log(`   - Usuario: ${summary.deletedUser ? 'Sí' : 'No'}`);

  return summary;
}

/**
 * Elimina múltiples usuarios con cascade delete
 * Útil para limpieza masiva o testing
 *
 * @param userIds - Array de IDs de usuarios a eliminar
 * @returns Promise con resumen total
 */
export async function deleteMultipleUsersCascade(userIds: string[]): Promise<{
  totalUsers: number;
  successfulDeletes: number;
  failedDeletes: number;
  details: Array<{ userId: string; success: boolean; summary?: any }>;
}> {
  const result = {
    totalUsers: userIds.length,
    successfulDeletes: 0,
    failedDeletes: 0,
    details: [] as Array<{ userId: string; success: boolean; summary?: any }>,
  };

  for (const userId of userIds) {
    try {
      const summary = await deleteUserCascade(userId);
      result.successfulDeletes++;
      result.details.push({ userId, success: true, summary });
    } catch (error) {
      result.failedDeletes++;
      result.details.push({ userId, success: false });
      console.error(`❌ Error eliminando usuario ${userId}:`, error);
    }
  }

  console.log(`\n📊 Resumen de eliminación múltiple:`);
  console.log(`   Total usuarios: ${result.totalUsers}`);
  console.log(`   ✅ Exitosos: ${result.successfulDeletes}`);
  console.log(`   ❌ Fallidos: ${result.failedDeletes}`);

  return result;
}

/**
 * Limpia TODOS los datos de un usuario específico sin eliminar el registro de usuario
 * Útil para "resetear" un usuario manteniendo su cuenta
 *
 * @param userId - ID del usuario a limpiar
 */
export async function cleanUserData(userId: string): Promise<void> {
  console.log(`🧹 Limpiando datos del usuario: ${userId}`);

  // 1. Eliminar perfil TCC
  const tccProfiles = await db.userTCCProfiles
    .where('userId')
    .equals(userId)
    .toArray();

  for (const profile of tccProfiles) {
    if (profile.id) {
      await db.userTCCProfiles.delete(profile.id);
    }
  }

  // 2. Resetear patterns (no eliminar, sino resetear a valores por defecto)
  await db.userPatterns.put({
    userId,
    preferredTaskTypes: [],
    avoidedTaskTypes: [],
    successfulTimeSlots: {},
    taskDurations: [],
    totalPointsEarned: 0,
    totalTasksCompleted: 0,
    consistencyScore: 0,
    lastUpdated: new Date(),
  });

  // 3. Resetear progress
  await db.userProgress.put({
    userId,
    currentStreak: 0,
    longestStreak: 0,
    lastActivityDate: new Date(),
    totalTasksCompleted: 0,
    weeklyPoints: 0,
    weeklyGoal: 10,
    highImpactTasks: [],
  });

  // 4. Eliminar todos los activity logs
  await db.activityLogs
    .where('userId')
    .equals(userId)
    .delete();

  // 5. Eliminar todas las tareas
  const userTasks = await db.tasks
    .where('userId')
    .equals(userId)
    .toArray();

  for (const task of userTasks) {
    await db.tasks.delete(task.id);
  }

  // 6. Mantener rooms (habitaciones son parte de la configuración)

  console.log(`✅ Datos del usuario ${userId} limpiados correctamente`);
}
