/**
 * ✅ NIVEL 2 FK ENFORCEMENT - Operaciones Seguras para Rooms
 *
 * Todas las operaciones en este archivo validan Foreign Keys automáticamente
 */

import { db, type Room, generateId } from '../database';
import { validateUserId } from './validators';

// ============================================================================
// CREATE (con validación)
// ============================================================================

/**
 * ✅ Crea una habitación con validación de userId
 * @throws Error si el userId es inválido o la habitación ya existe
 */
export async function createRoom(
  userId: string,
  name: string,
  type?: string,
  icon?: string,
  priority?: 'high' | 'medium' | 'low'
): Promise<string> {
  await validateUserId(userId);

  if (!name || name.trim() === '') {
    throw new Error('Room name is required');
  }

  // Verificar que no exista ya una habitación con ese nombre para el usuario
  const existing = await db.rooms
    .where({ userId, name })
    .first();

  if (existing) {
    throw new Error(`Room "${name}" already exists for user ${userId}`);
  }

  const roomId = generateId();

  const room: Room = {
    id: roomId,
    userId,
    type: type || name,
    name,
    icon: icon || '🏠',
    enabled: true,
    priority: priority || 'medium',
    points: 0,
  };

  await db.rooms.add(room);
  console.log(`✅ Room "${name}" created for user ${userId}`);

  return roomId;
}

/**
 * ✅ Crea múltiples habitaciones con validación
 */
export async function createMultipleRooms(
  userId: string,
  roomNames: string[]
): Promise<string[]> {
  await validateUserId(userId);

  if (!roomNames || roomNames.length === 0) {
    throw new Error('At least one room name is required');
  }

  const roomIds: string[] = [];

  for (const name of roomNames) {
    try {
      const roomId = await createRoom(userId, name);
      roomIds.push(roomId);
    } catch (error) {
      console.warn(`Failed to create room "${name}":`, error);
      // Continuar con las demás habitaciones
    }
  }

  return roomIds;
}

// ============================================================================
// READ (con validación)
// ============================================================================

/**
 * ✅ Obtiene una habitación por ID con validación
 */
export async function getRoomById(roomId: string): Promise<Room | undefined> {
  if (!roomId || roomId.trim() === '') {
    throw new Error('roomId is required');
  }

  return await db.rooms.get(roomId);
}

/**
 * ✅ Obtiene todas las habitaciones de un usuario con validación
 */
export async function getUserRooms(userId: string): Promise<Room[]> {
  await validateUserId(userId);

  return await db.rooms
    .where('userId')
    .equals(userId)
    .toArray();
}

/**
 * ✅ Obtiene una habitación por nombre con validación
 */
export async function getRoomByName(
  userId: string,
  name: string
): Promise<Room | undefined> {
  await validateUserId(userId);

  if (!name || name.trim() === '') {
    throw new Error('Room name is required');
  }

  return await db.rooms
    .where({ userId, name })
    .first();
}

/**
 * ✅ Obtiene habitaciones activas del usuario
 */
export async function getEnabledRooms(userId: string): Promise<Room[]> {
  await validateUserId(userId);

  return await db.rooms
    .where({ userId, enabled: true })
    .toArray();
}

/**
 * ✅ Obtiene el número de habitaciones activas
 */
export async function getEnabledRoomsCount(userId: string): Promise<number> {
  await validateUserId(userId);

  return await db.rooms
    .where({ userId, enabled: true })
    .count();
}

// ============================================================================
// UPDATE (con validación)
// ============================================================================

/**
 * ✅ Actualiza el icono de una habitación con validación
 */
export async function updateRoomIcon(
  roomId: string,
  newIcon: string
): Promise<void> {
  if (!roomId || roomId.trim() === '') {
    throw new Error('roomId is required');
  }

  if (!newIcon || newIcon.trim() === '') {
    throw new Error('icon cannot be empty');
  }

  const room = await db.rooms.get(roomId);
  if (!room) {
    throw new Error(`Room ${roomId} not found`);
  }

  await db.rooms.update(roomId, {
    icon: newIcon,
  });

  console.log(`✅ Room ${roomId} icon updated to "${newIcon}"`);
}

/**
 * ✅ Actualiza la prioridad de una habitación con validación
 */
export async function updateRoomPriority(
  roomId: string,
  newPriority: 'high' | 'medium' | 'low'
): Promise<void> {
  if (!roomId || roomId.trim() === '') {
    throw new Error('roomId is required');
  }

  const room = await db.rooms.get(roomId);
  if (!room) {
    throw new Error(`Room ${roomId} not found`);
  }

  await db.rooms.update(roomId, {
    priority: newPriority,
  });

  console.log(`✅ Room ${roomId} priority updated to "${newPriority}"`);
}

/**
 * ✅ Actualiza puntos de una habitación con validación
 */
export async function updateRoomPoints(
  roomId: string,
  pointsToAdd: number
): Promise<void> {
  if (!roomId || roomId.trim() === '') {
    throw new Error('roomId is required');
  }

  const room = await db.rooms.get(roomId);
  if (!room) {
    throw new Error(`Room ${roomId} not found`);
  }

  await db.rooms.update(roomId, {
    points: room.points + pointsToAdd,
  });

  console.log(`✅ Room ${roomId} points updated (+${pointsToAdd})`);
}

/**
 * ✅ Activa una habitación con validación
 */
export async function enableRoom(roomId: string): Promise<void> {
  if (!roomId || roomId.trim() === '') {
    throw new Error('roomId is required');
  }

  const room = await db.rooms.get(roomId);
  if (!room) {
    throw new Error(`Room ${roomId} not found`);
  }

  await db.rooms.update(roomId, {
    enabled: true,
  });

  console.log(`✅ Room ${roomId} enabled`);
}

/**
 * ✅ Desactiva una habitación con validación
 */
export async function disableRoom(roomId: string): Promise<void> {
  if (!roomId || roomId.trim() === '') {
    throw new Error('roomId is required');
  }

  const room = await db.rooms.get(roomId);
  if (!room) {
    throw new Error(`Room ${roomId} not found`);
  }

  await db.rooms.update(roomId, {
    enabled: false,
  });

  console.log(`✅ Room ${roomId} disabled`);
}

/**
 * ✅ Actualiza fecha de última limpieza con validación
 */
export async function updateLastCleaned(
  roomId: string,
  date?: Date
): Promise<void> {
  if (!roomId || roomId.trim() === '') {
    throw new Error('roomId is required');
  }

  const room = await db.rooms.get(roomId);
  if (!room) {
    throw new Error(`Room ${roomId} not found`);
  }

  await db.rooms.update(roomId, {
    lastCleaned: date || new Date(),
  });

  console.log(`✅ Room ${roomId} last cleaned date updated`);
}

// ============================================================================
// DELETE (con validación)
// ============================================================================

/**
 * ✅ Elimina una habitación con validación
 * ADVERTENCIA: Esto puede dejar tareas huérfanas si hay tareas asociadas a esta room
 */
export async function deleteRoom(roomId: string): Promise<void> {
  if (!roomId || roomId.trim() === '') {
    throw new Error('roomId is required');
  }

  const room = await db.rooms.get(roomId);
  if (!room) {
    throw new Error(`Room ${roomId} not found`);
  }

  // Verificar si hay tareas asociadas
  const tasksCount = await db.tasks
    .where('room')
    .equals(room.name)
    .count();

  if (tasksCount > 0) {
    console.warn(
      `⚠️ Room ${roomId} (${room.name}) has ${tasksCount} associated tasks. Consider reassigning them first.`
    );
  }

  await db.rooms.delete(roomId);
  console.log(`✅ Room ${roomId} (${room.name}) deleted`);
}

/**
 * ✅ Elimina todas las habitaciones de un usuario con validación
 */
export async function deleteAllUserRooms(userId: string): Promise<number> {
  await validateUserId(userId);

  const deletedCount = await db.rooms
    .where('userId')
    .equals(userId)
    .delete();

  console.log(`✅ Deleted ${deletedCount} rooms for user ${userId}`);

  return deletedCount;
}

// ============================================================================
// BULK OPERATIONS (con validación)
// ============================================================================

/**
 * ✅ Activa todas las habitaciones del usuario
 */
export async function enableAllUserRooms(userId: string): Promise<void> {
  await validateUserId(userId);

  const rooms = await db.rooms
    .where('userId')
    .equals(userId)
    .toArray();

  for (const room of rooms) {
    if (room.id) {
      await db.rooms.update(room.id, { enabled: true });
    }
  }

  console.log(`✅ All rooms enabled for user ${userId}`);
}

/**
 * ✅ Desactiva todas las habitaciones del usuario
 */
export async function disableAllUserRooms(userId: string): Promise<void> {
  await validateUserId(userId);

  const rooms = await db.rooms
    .where('userId')
    .equals(userId)
    .toArray();

  for (const room of rooms) {
    if (room.id) {
      await db.rooms.update(room.id, { enabled: false });
    }
  }

  console.log(`✅ All rooms disabled for user ${userId}`);
}

/**
 * ✅ Resetea puntos de todas las habitaciones del usuario
 */
export async function resetAllRoomsPoints(userId: string): Promise<void> {
  await validateUserId(userId);

  const rooms = await db.rooms
    .where('userId')
    .equals(userId)
    .toArray();

  for (const room of rooms) {
    if (room.id) {
      await db.rooms.update(room.id, { points: 0 });
    }
  }

  console.log(`✅ All rooms points reset for user ${userId}`);
}
