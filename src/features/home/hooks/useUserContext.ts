import { useState, useEffect, useMemo } from 'react';
import { useAppStore } from '../../../shared/store';
import { db } from '../../../db/database';
import type { UserContext } from '../../../shared/types/taskRecommendation';

export function useUserContext(): UserContext {
  const userId = useAppStore((state) => state.userId);
  const [rooms, setRooms] = useState<string[]>([]);
  const [completedTasksCount, setCompletedTasksCount] = useState(0);
  const [completedToday, setCompletedToday] = useState(0);
  const [lastTask, setLastTask] = useState<{ room: string; type: string; completedAt: Date } | undefined>();
  const [recentSuccesses, setRecentSuccesses] = useState(false);

  useEffect(() => {
    const fetchUserData = async () => {
      if (!userId) return;

      try {
        // Obtener configuración de habitaciones
        const userRooms = await db.rooms.where({ userId, enabled: true }).toArray();
        if (userRooms.length > 0) {
          setRooms(userRooms.map(r => r.type));
        }

        // Obtener historial de tareas completadas
        const activityLogs = await db.activityLogs
          .where({ userId, completed: true })
          .reverse()
          .sortBy('endTime');

        setCompletedTasksCount(activityLogs.length);

        // Calcular tareas completadas hoy
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const todayLogs = activityLogs.filter(
          (log) => log.endTime && new Date(log.endTime) >= today
        );
        setCompletedToday(todayLogs.length);

        // Obtener última tarea
        if (activityLogs.length > 0) {
          const last = activityLogs[0];
          const task = await db.tasks.get(last.taskId);
          if (task && task.room) {
            setLastTask({
              room: task.room,
              type: task.category,
              completedAt: last.endTime || new Date()
            });
          }
        }

        // Verificar éxitos recientes (últimas 3 tareas completadas en las últimas 24h)
        const last24h = new Date(Date.now() - 24 * 60 * 60 * 1000);
        const recentLogs = activityLogs.filter(
          (log) => log.endTime && new Date(log.endTime) >= last24h
        );
        setRecentSuccesses(recentLogs.length >= 3);

      } catch (error) {
        console.error('Error fetching user context:', error);
      }
    };

    fetchUserData();
  }, [userId]);

  const userContext: UserContext = useMemo(() => {
    const now = new Date();
    const hour = now.getHours();

    let timeOfDay: 'morning' | 'afternoon' | 'evening';
    if (hour < 12) {
      timeOfDay = 'morning';
    } else if (hour < 18) {
      timeOfDay = 'afternoon';
    } else {
      timeOfDay = 'evening';
    }

    return {
      userId: userId || 'default-user',

      // Configuración de hogar
      rooms,

      // Historial
      completedTasksCount,
      completedToday,
      lastTask,

      // Patrones (TODO: calcular desde activityLogs)
      preferredTimes: [timeOfDay], // Por ahora, usar hora actual
      energyPatterns: [], // TODO: analizar patrones de energía

      // Preferencias (TODO: obtener desde configuración de usuario)
      preferences: {
        taskTypes: [],
        avoidances: []
      },

      // Estado actual
      timeOfDay,
      currentLocation: lastTask?.room, // Asumir última habitación trabajada
      availableTime: 30, // Default: 30 minutos
      recentSuccesses
    };
  }, [userId, rooms, completedTasksCount, completedToday, lastTask, recentSuccesses]);

  return userContext;
}
