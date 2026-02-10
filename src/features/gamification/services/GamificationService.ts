/**
 * GamificationService - Servicio Unificado de Gamificación
 *
 * Centraliza toda la lógica de:
 * - Energía (puntos unificados)
 * - Niveles y progresión
 * - Rachas
 * - Logros
 * - Misiones diarias
 */

import { db } from '../../../db/database';
import {
  type ActivityType,
  type Level,
  type StreakData,
  type Achievement,
  type DailyMission,
  type GamificationState,
  type GamificationEvent,
  type GamificationEventType,
  LEVELS,
  ENERGY_VALUES,
  STREAK_BONUSES,
  ALL_MISSIONS_BONUS,
  MOTIVATIONAL_MESSAGES,
} from '../types';

// ============================================================================
// STORAGE KEYS
// ============================================================================

const STORAGE_KEYS = {
  GAMIFICATION_STATE: 'homeflow_gamification_state',
  DAILY_MISSIONS: 'homeflow_daily_missions',
  ACHIEVEMENTS: 'homeflow_achievements',
  EVENTS_QUEUE: 'homeflow_gamification_events',
};

// ============================================================================
// LISTENERS (para notificaciones)
// ============================================================================

type GamificationListener = (event: GamificationEvent) => void;
const listeners: GamificationListener[] = [];

export function addGamificationListener(listener: GamificationListener): () => void {
  listeners.push(listener);
  return () => {
    const index = listeners.indexOf(listener);
    if (index > -1) listeners.splice(index, 1);
  };
}

export function removeGamificationListener(listener: GamificationListener): void {
  const index = listeners.indexOf(listener);
  if (index > -1) listeners.splice(index, 1);
}

function emitEvent(type: GamificationEventType, data: any): void {
  const event: GamificationEvent = { type, data, timestamp: new Date() };
  listeners.forEach(listener => listener(event));

  // Guardar en cola para mostrar después
  const queue = getEventsQueue();
  queue.push(event);
  localStorage.setItem(STORAGE_KEYS.EVENTS_QUEUE, JSON.stringify(queue.slice(-10)));
}

function getEventsQueue(): GamificationEvent[] {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.EVENTS_QUEUE);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function clearEventsQueue(): void {
  localStorage.setItem(STORAGE_KEYS.EVENTS_QUEUE, '[]');
}

export function getPendingEvents(): GamificationEvent[] {
  const events = getEventsQueue();
  clearEventsQueue();
  return events;
}

// ============================================================================
// NIVEL
// ============================================================================

export function getLevelForEnergy(totalEnergy: number): Level {
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (totalEnergy >= LEVELS[i].minEnergy) {
      return LEVELS[i];
    }
  }
  return LEVELS[0];
}

export function getNextLevel(currentLevel: Level): Level | null {
  const index = LEVELS.findIndex(l => l.id === currentLevel.id);
  if (index < LEVELS.length - 1) {
    return LEVELS[index + 1];
  }
  return null;
}

export function getProgressToNextLevel(totalEnergy: number): { progress: number; energyNeeded: number } {
  const currentLevel = getLevelForEnergy(totalEnergy);
  const nextLevel = getNextLevel(currentLevel);

  if (!nextLevel) {
    return { progress: 100, energyNeeded: 0 };
  }

  const energyInCurrentLevel = totalEnergy - currentLevel.minEnergy;
  const energyForNextLevel = nextLevel.minEnergy - currentLevel.minEnergy;
  const progress = Math.min((energyInCurrentLevel / energyForNextLevel) * 100, 100);
  const energyNeeded = nextLevel.minEnergy - totalEnergy;

  return { progress, energyNeeded };
}

// ============================================================================
// RACHA
// ============================================================================

function getTodayString(): string {
  return new Date().toISOString().split('T')[0];
}

function getYesterdayString(): string {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return yesterday.toISOString().split('T')[0];
}

export function getStreakData(): StreakData {
  const state = getGamificationState();
  return state.streak;
}

function updateStreak(activity: ActivityType): StreakData {
  const state = getGamificationState();
  const streak = { ...state.streak };
  const today = getTodayString();
  const yesterday = getYesterdayString();

  // Añadir actividad de hoy
  if (!streak.activitiesToday.includes(activity)) {
    streak.activitiesToday.push(activity);
  }

  // Si es la primera actividad del día
  if (!streak.todayCompleted) {
    streak.todayCompleted = true;

    // Verificar si mantiene la racha
    if (streak.lastActivityDate === yesterday) {
      // Continúa la racha
      streak.currentStreak++;

      // Verificar milestone
      if (STREAK_BONUSES[streak.currentStreak]) {
        emitEvent('streak_milestone', {
          days: streak.currentStreak,
          bonus: STREAK_BONUSES[streak.currentStreak],
        });
      }
    } else if (streak.lastActivityDate !== today) {
      // Se rompió la racha (o es el primer día)
      if (streak.currentStreak > 0) {
        emitEvent('streak_broken', { previousStreak: streak.currentStreak });
      }
      streak.currentStreak = 1;
    }

    // Actualizar récord
    if (streak.currentStreak > streak.longestStreak) {
      streak.longestStreak = streak.currentStreak;
    }

    streak.lastActivityDate = today;

    emitEvent('streak_maintained', { days: streak.currentStreak });
  }

  return streak;
}

// ============================================================================
// ENERGÍA
// ============================================================================

export async function addEnergy(
  activity: ActivityType,
  bonusReason?: string,
  multiplier: number = 1
): Promise<{ energyGained: number; newTotal: number; levelUp: boolean }> {
  const state = getGamificationState();
  const baseEnergy = ENERGY_VALUES[activity] || 10;
  let energyGained = Math.round(baseEnergy * multiplier);

  // Bonus por racha
  const streakBonus = STREAK_BONUSES[state.streak.currentStreak];
  if (streakBonus && !state.streak.todayCompleted) {
    energyGained += streakBonus;
  }

  const previousLevel = state.currentLevel;
  const newTotal = state.totalEnergy + energyGained;
  const newLevel = getLevelForEnergy(newTotal);
  const levelUp = newLevel.id !== previousLevel.id;

  // Actualizar racha
  const newStreak = updateStreak(activity);

  // Actualizar estado
  const newState: GamificationState = {
    ...state,
    totalEnergy: newTotal,
    weeklyEnergy: state.weeklyEnergy + energyGained,
    todayEnergy: state.todayEnergy + energyGained,
    currentLevel: newLevel,
    progressToNextLevel: getProgressToNextLevel(newTotal).progress,
    energyToNextLevel: getProgressToNextLevel(newTotal).energyNeeded,
    streak: newStreak,
    lastUpdated: new Date(),
  };

  saveGamificationState(newState);

  // Emitir eventos
  emitEvent('energy_gained', {
    activity,
    energyGained,
    newTotal,
    bonusReason,
  });

  if (levelUp) {
    emitEvent('level_up', {
      previousLevel,
      newLevel,
    });
  }

  // También actualizar en DB (para compatibilidad)
  try {
    await db.userProgress.update('default-user', {
      weeklyPoints: newState.weeklyEnergy,
    });
  } catch (error) {
    console.error('Error updating userProgress:', error);
  }

  return { energyGained, newTotal, levelUp };
}

// ============================================================================
// MISIONES DIARIAS
// ============================================================================

function generateDailyMissions(): DailyMission[] {
  const missionTemplates: Omit<DailyMission, 'currentCount' | 'isCompleted'>[] = [
    {
      id: 'emotion_register',
      title: 'Registra una emoción',
      description: 'Anota cómo te sientes hoy',
      emoji: '💜',
      targetActivity: 'lab_emotion',
      targetCount: 1,
      energyReward: 5,
    },
    {
      id: 'micro_task',
      title: 'Completa una micro-tarea',
      description: 'Algo pequeño, pero valioso',
      emoji: '✅',
      targetActivity: 'task_micro',
      targetCount: 1,
      energyReward: 5,
    },
    {
      id: 'breathing',
      title: 'Haz una respiración',
      description: '1 minuto de calma',
      emoji: '🌬️',
      targetActivity: 'wellness_breathing',
      targetCount: 1,
      energyReward: 5,
    },
    {
      id: 'gratitude',
      title: 'Escribe algo de gratitud',
      description: '3 cosas buenas del día',
      emoji: '🌟',
      targetActivity: 'lab_gratitude',
      targetCount: 1,
      energyReward: 5,
    },
    {
      id: 'thought_detective',
      title: 'Investiga un pensamiento',
      description: 'Analiza un pensamiento automático',
      emoji: '🔍',
      targetActivity: 'tcc_detective',
      targetCount: 1,
      energyReward: 8,
    },
    {
      id: 'any_task',
      title: 'Completa una tarea',
      description: 'Cualquier tarea del hogar',
      emoji: '🏠',
      targetActivity: 'task_home',
      targetCount: 1,
      energyReward: 5,
    },
  ];

  // Seleccionar 3 misiones aleatorias
  const shuffled = missionTemplates.sort(() => Math.random() - 0.5);
  const selected = shuffled.slice(0, 3);

  return selected.map(m => ({
    ...m,
    currentCount: 0,
    isCompleted: false,
  }));
}

export function getDailyMissions(): DailyMission[] {
  const today = getTodayString();
  const stored = localStorage.getItem(STORAGE_KEYS.DAILY_MISSIONS);

  if (stored) {
    try {
      const { date, missions } = JSON.parse(stored);
      if (date === today) {
        return missions;
      }
    } catch {
      // Regenerar si hay error
    }
  }

  // Generar nuevas misiones para hoy
  const missions = generateDailyMissions();
  localStorage.setItem(STORAGE_KEYS.DAILY_MISSIONS, JSON.stringify({
    date: today,
    missions,
  }));

  return missions;
}

export function updateMissionProgress(activity: ActivityType): DailyMission[] {
  const missions = getDailyMissions();
  let anyUpdated = false;
  let allCompleted = true;

  const updatedMissions = missions.map(mission => {
    const targetActivities = Array.isArray(mission.targetActivity)
      ? mission.targetActivity
      : [mission.targetActivity];

    if (targetActivities.includes(activity) && !mission.isCompleted) {
      const newCount = mission.currentCount + 1;
      const isCompleted = newCount >= mission.targetCount;

      if (isCompleted) {
        anyUpdated = true;
        emitEvent('mission_completed', {
          mission: mission.title,
          reward: mission.energyReward,
        });
      }

      return {
        ...mission,
        currentCount: newCount,
        isCompleted,
      };
    }

    if (!mission.isCompleted) allCompleted = false;
    return mission;
  });

  // Verificar si todas están completas
  const nowAllCompleted = updatedMissions.every(m => m.isCompleted);
  if (nowAllCompleted && anyUpdated) {
    emitEvent('all_missions_completed', { bonus: ALL_MISSIONS_BONUS });
  }

  // Guardar
  localStorage.setItem(STORAGE_KEYS.DAILY_MISSIONS, JSON.stringify({
    date: getTodayString(),
    missions: updatedMissions,
  }));

  return updatedMissions;
}

// ============================================================================
// ESTADO GLOBAL
// ============================================================================

function getDefaultState(): GamificationState {
  const level = LEVELS[0];
  return {
    totalEnergy: 0,
    weeklyEnergy: 0,
    todayEnergy: 0,
    currentLevel: level,
    progressToNextLevel: 0,
    energyToNextLevel: 100,
    streak: {
      currentStreak: 0,
      longestStreak: 0,
      lastActivityDate: '',
      todayCompleted: false,
      activitiesToday: [],
    },
    dailyMissions: getDailyMissions(),
    missionsCompletedToday: 0,
    recentAchievements: [],
    totalAchievements: 0,
    unlockedAchievements: 0,
    lastUpdated: new Date(),
  };
}

export function getGamificationState(): GamificationState {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.GAMIFICATION_STATE);
    if (stored) {
      const state = JSON.parse(stored);

      // Verificar si es un nuevo día
      const today = getTodayString();
      const lastDate = state.streak?.lastActivityDate;

      if (lastDate !== today && lastDate !== getYesterdayString()) {
        // Reset diario si pasó más de un día
        state.todayEnergy = 0;
        state.streak.todayCompleted = false;
        state.streak.activitiesToday = [];
        state.dailyMissions = getDailyMissions();
        state.missionsCompletedToday = 0;
      } else if (lastDate === getYesterdayString()) {
        // Es un nuevo día, pero la racha sigue válida
        state.todayEnergy = 0;
        state.streak.todayCompleted = false;
        state.streak.activitiesToday = [];
        state.dailyMissions = getDailyMissions();
        state.missionsCompletedToday = 0;
      }

      // Recalcular nivel por si acaso
      state.currentLevel = getLevelForEnergy(state.totalEnergy);
      const progress = getProgressToNextLevel(state.totalEnergy);
      state.progressToNextLevel = progress.progress;
      state.energyToNextLevel = progress.energyNeeded;

      return state;
    }
  } catch (error) {
    console.error('Error loading gamification state:', error);
  }

  return getDefaultState();
}

function saveGamificationState(state: GamificationState): void {
  try {
    localStorage.setItem(STORAGE_KEYS.GAMIFICATION_STATE, JSON.stringify(state));
  } catch (error) {
    console.error('Error saving gamification state:', error);
  }
}

// ============================================================================
// SINCRONIZACIÓN CON DB EXISTENTE
// ============================================================================

export async function syncWithDatabase(): Promise<void> {
  try {
    const state = getGamificationState();

    // Cargar datos existentes de la DB
    const userProgress = await db.userProgress.get('default-user');
    if (userProgress) {
      // Sincronizar puntos existentes si hay más en DB
      const dbPoints = (userProgress.weeklyPoints || 0) +
        (userProgress.totalTasksCompleted || 0) * 10;

      if (dbPoints > state.totalEnergy) {
        state.totalEnergy = dbPoints;
        state.currentLevel = getLevelForEnergy(dbPoints);
        const progress = getProgressToNextLevel(dbPoints);
        state.progressToNextLevel = progress.progress;
        state.energyToNextLevel = progress.energyNeeded;
      }

      // Sincronizar racha
      if ((userProgress.currentStreak || 0) > state.streak.currentStreak) {
        state.streak.currentStreak = userProgress.currentStreak;
      }
      if ((userProgress.longestStreak || 0) > state.streak.longestStreak) {
        state.streak.longestStreak = userProgress.longestStreak;
      }
    }

    // Contar actividades de las tablas existentes para energía adicional
    const thoughtRecords = await db.thoughtRecords.where('userId').equals('default-user').count();
    const functionalAnalysis = await db.functionalAnalysis.where('userId').equals('default-user').count();
    const relaxationSessions = await db.relaxationSessions.where('userId').equals('default-user').count();

    const additionalEnergy =
      thoughtRecords * ENERGY_VALUES.tcc_detective +
      functionalAnalysis * ENERGY_VALUES.tcc_abc +
      relaxationSessions * ENERGY_VALUES.wellness_breathing;

    if (additionalEnergy > 0 && state.totalEnergy < additionalEnergy) {
      state.totalEnergy = Math.max(state.totalEnergy, additionalEnergy);
      state.currentLevel = getLevelForEnergy(state.totalEnergy);
      const progress = getProgressToNextLevel(state.totalEnergy);
      state.progressToNextLevel = progress.progress;
      state.energyToNextLevel = progress.energyNeeded;
    }

    saveGamificationState(state);
  } catch (error) {
    console.error('Error syncing with database:', error);
  }
}

// ============================================================================
// HELPERS PARA UI
// ============================================================================

export function getMotivationalMessage(type: keyof typeof MOTIVATIONAL_MESSAGES, data?: any): string {
  const messages = MOTIVATIONAL_MESSAGES[type];
  const template = messages[Math.floor(Math.random() * messages.length)];

  if (!data) return template;

  return template
    .replace('{days}', data.days?.toString() || '')
    .replace('{level}', data.level || '')
    .replace('{emoji}', data.emoji || '')
    .replace('{name}', data.name || '');
}

export function formatEnergy(energy: number): string {
  if (energy >= 1000) {
    return `${(energy / 1000).toFixed(1)}k`;
  }
  return energy.toString();
}

// ============================================================================
// EXPORT
// ============================================================================

export const GamificationService = {
  // Estado
  getState: getGamificationState,
  sync: syncWithDatabase,

  // Energía
  addEnergy,
  formatEnergy,

  // Nivel
  getLevelForEnergy,
  getNextLevel,
  getProgressToNextLevel,

  // Racha
  getStreakData,

  // Misiones
  getDailyMissions,
  updateMissionProgress,

  // Eventos
  addListener: addGamificationListener,
  getPendingEvents,
  clearEvents: clearEventsQueue,

  // UI
  getMotivationalMessage,
};

export default GamificationService;
