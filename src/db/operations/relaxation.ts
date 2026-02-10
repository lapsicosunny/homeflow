/**
 * Operaciones de base de datos para el sistema de Relajación
 */

import { db, type MoodLevel, type RelaxationSessionDB, type RelaxationTechnique } from '../database';
import type {
  RelaxationStats,
  BreathingExercise,
} from '../../features/wellness/types';

// ============================================================================
// CREAR SESIÓN
// ============================================================================

/**
 * Inicia una nueva sesión de relajación
 */
export async function startRelaxationSession(
  userId: string,
  technique: RelaxationTechnique,
  exerciseVariant?: BreathingExercise | string,
  anxietyBefore?: number,
  moodBefore?: MoodLevel
): Promise<number> {
  const session: RelaxationSessionDB = {
    userId: userId,
    timestamp: new Date(),
    technique,
    exerciseVariant,
    duration: 0,
    completed: false,
    anxietyBefore,
    moodBefore,
    feltCalmer: false,
    wouldRepeat: false,
  };

  const id = await db.relaxationSessions.add(session);
  return id as number;
}

/**
 * Completa una sesión de relajación
 */
export async function completeRelaxationSession(
  sessionId: number,
  data: {
    duration: number;
    completed: boolean;
    cyclesCompleted?: number;
    anxietyAfter?: number;
    moodAfter?: MoodLevel;
    feltCalmer: boolean;
    wouldRepeat: boolean;
    notes?: string;
    groundingResponses?: string[];
    safePlaceChosen?: string;
  }
): Promise<void> {
  await db.relaxationSessions.update(sessionId, data);

  // Actualizar progreso del usuario
  const session = await db.relaxationSessions.get(sessionId);
  if (session && session.completed) {
    await updateRelaxationProgress(session.userId, session);
  }
}

// ============================================================================
// ESTADÍSTICAS
// ============================================================================

/**
 * Obtiene estadísticas de relajación para un usuario
 */
export async function getRelaxationStats(userId: string): Promise<RelaxationStats> {
  const sessions = await db.relaxationSessions
    .where('userId')
    .equals(userId)
    .toArray();

  const completedSessions = sessions.filter(s => s.completed);

  // Contar por tipo
  const breathingSessions = completedSessions.filter(s => s.technique === 'breathing').length;
  const groundingSessions = completedSessions.filter(s => s.technique === 'grounding').length;
  const bodyScanSessions = completedSessions.filter(s => s.technique === 'body_scan').length;
  const visualizationSessions = completedSessions.filter(s => s.technique === 'visualization').length;

  // Técnicas usadas (únicas)
  const techniquesUsed = [...new Set(completedSessions.map(s => s.technique))] as RelaxationTechnique[];

  // Calcular racha
  const { currentStreak, longestStreak } = calculateRelaxationStreak(completedSessions);

  // Total de minutos
  const totalMinutes = Math.round(
    completedSessions.reduce((sum, s) => sum + (s.duration || 0), 0) / 60
  );

  // Promedio de reducción de ansiedad
  const anxietyReductions = completedSessions
    .filter(s => s.anxietyBefore !== undefined && s.anxietyAfter !== undefined)
    .map(s => (s.anxietyBefore || 0) - (s.anxietyAfter || 0));

  const avgAnxietyReduction = anxietyReductions.length > 0
    ? anxietyReductions.reduce((sum, r) => sum + r, 0) / anxietyReductions.length
    : 0;

  return {
    totalSessions: completedSessions.length,
    breathingSessions,
    groundingSessions,
    bodyScanSessions,
    visualizationSessions,
    currentStreak,
    longestStreak,
    techniquesUsed,
    totalMinutes,
    avgAnxietyReduction: Math.round(avgAnxietyReduction * 10) / 10,
  };
}

/**
 * Calcula la racha de días consecutivos con sesiones de relajación
 */
function calculateRelaxationStreak(sessions: RelaxationSessionDB[]): {
  currentStreak: number;
  longestStreak: number;
} {
  if (sessions.length === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  // Agrupar sesiones por día
  const sessionsByDay = new Map<string, boolean>();
  sessions.forEach(s => {
    const dateKey = new Date(s.timestamp).toISOString().split('T')[0];
    sessionsByDay.set(dateKey, true);
  });

  // Ordenar días
  const days = Array.from(sessionsByDay.keys()).sort();

  // Calcular rachas
  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 0;

  const today = new Date().toISOString().split('T')[0];

  for (let i = days.length - 1; i >= 0; i--) {
    const day = days[i];
    const prevDay = i > 0 ? days[i - 1] : null;

    // Verificar si es consecutivo
    if (prevDay) {
      const current = new Date(day);
      const prev = new Date(prevDay);
      const diffDays = (current.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24);

      if (diffDays === 1) {
        tempStreak++;
      } else {
        tempStreak = 1;
      }
    } else {
      tempStreak = 1;
    }

    longestStreak = Math.max(longestStreak, tempStreak);

    // Racha actual (solo si incluye hoy o ayer)
    if (day === today || isYesterday(day)) {
      currentStreak = tempStreak;
    }
  }

  return { currentStreak, longestStreak };
}

function isYesterday(dateStr: string): boolean {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return dateStr === yesterday.toISOString().split('T')[0];
}

// ============================================================================
// PROGRESO Y LOGROS
// ============================================================================

/**
 * Actualiza el progreso de relajación del usuario
 */
async function updateRelaxationProgress(
  userId: string,
  session: RelaxationSessionDB
): Promise<void> {
  // Obtener progreso actual
  let progress = await db.userProgress.get(userId);

  if (!progress) {
    // Crear progreso inicial si no existe
    await db.userProgress.add({
      userId: userId,
      totalPointsEarned: 0,
      weeklyPoints: 0,
      weeklyGoal: 10,
      currentStreak: 0,
      longestStreak: 0,
      totalTasksCompleted: 0,
      highImpactTasks: [],
      achievements: [],
      totalRelaxationSessions: 0,
      relaxationAchievements: [],
    });
    progress = await db.userProgress.get(userId);
  }

  if (!progress) return;

  // Calcular puntos ganados
  let pointsEarned = 10; // Base

  // Bonus por reducción de ansiedad
  if (session.anxietyBefore && session.anxietyAfter) {
    const reduction = session.anxietyBefore - session.anxietyAfter;
    if (reduction > 0) {
      pointsEarned += reduction * 2;
    }
  }

  // Bonus por mejora de ánimo
  if (session.moodBefore && session.moodAfter) {
    const moodMap: Record<MoodLevel, number> = {
      very_bad: 1,
      bad: 2,
      neutral: 3,
      good: 4,
      very_good: 5,
    };
    const improvement = moodMap[session.moodAfter] - moodMap[session.moodBefore];
    if (improvement > 0) {
      pointsEarned += improvement * 5;
    }
  }

  // Bonus por completar todo
  if (session.completed) {
    pointsEarned += 5;
  }

  // Actualizar progreso
  await db.userProgress.update(userId, {
    totalPointsEarned: (progress.totalPointsEarned || 0) + pointsEarned,
    weeklyPoints: (progress.weeklyPoints || 0) + pointsEarned,
    totalRelaxationSessions: (progress.totalRelaxationSessions || 0) + 1,
  });

  // Verificar nuevos logros
  await checkRelaxationAchievements(userId);
}

/**
 * Verifica y desbloquea logros de relajación
 */
async function checkRelaxationAchievements(userId: string): Promise<string[]> {
  const stats = await getRelaxationStats(userId);
  const progress = await db.userProgress.get(userId);

  if (!progress) return [];

  const currentAchievements = progress.relaxationAchievements || [];
  const newAchievements: string[] = [];

  // Importar logros dinámicamente para evitar ciclos
  const { RELAXATION_ACHIEVEMENTS } = await import('../../features/wellness/types');

  for (const achievement of RELAXATION_ACHIEVEMENTS) {
    if (!currentAchievements.includes(achievement.id)) {
      if (achievement.condition(stats)) {
        newAchievements.push(achievement.id);
      }
    }
  }

  if (newAchievements.length > 0) {
    await db.userProgress.update(userId, {
      relaxationAchievements: [...currentAchievements, ...newAchievements],
      totalPointsEarned: (progress.totalPointsEarned || 0) +
        newAchievements.reduce((sum, id) => {
          const ach = RELAXATION_ACHIEVEMENTS.find(a => a.id === id);
          return sum + (ach?.points || 0);
        }, 0),
    });
  }

  return newAchievements;
}

// ============================================================================
// HISTORIAL
// ============================================================================

/**
 * Obtiene las sesiones recientes de un usuario
 */
export async function getRecentRelaxationSessions(
  userId: string,
  limit: number = 10
): Promise<RelaxationSessionDB[]> {
  return db.relaxationSessions
    .where('userId')
    .equals(userId)
    .reverse()
    .limit(limit)
    .toArray();
}

/**
 * Obtiene las sesiones de hoy
 */
export async function getTodayRelaxationSessions(
  userId: string
): Promise<RelaxationSessionDB[]> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return db.relaxationSessions
    .where('userId')
    .equals(userId)
    .filter(s => new Date(s.timestamp) >= today)
    .toArray();
}

/**
 * Verifica si el usuario ha hecho relajación hoy
 */
export async function hasRelaxedToday(userId: string): Promise<boolean> {
  const todaySessions = await getTodayRelaxationSessions(userId);
  return todaySessions.some(s => s.completed);
}

// ============================================================================
// RECOMENDACIONES
// ============================================================================

/**
 * Obtiene la técnica recomendada basada en el estado actual
 */
export async function getRecommendedTechnique(
  userId: string,
  currentAnxiety?: number,
  currentMood?: MoodLevel
): Promise<{
  technique: RelaxationTechnique;
  reason: string;
}> {
  const stats = await getRelaxationStats(userId);

  // Si no ha probado todas, sugerir una nueva
  const allTechniques: RelaxationTechnique[] = ['breathing', 'grounding', 'body_scan', 'visualization'];
  const notTried = allTechniques.filter(t => !stats.techniquesUsed.includes(t));

  if (notTried.length > 0) {
    return {
      technique: notTried[0],
      reason: '¡Prueba algo nuevo! Esta técnica aún no la has explorado.',
    };
  }

  // Basado en nivel de ansiedad
  if (currentAnxiety && currentAnxiety >= 7) {
    return {
      technique: 'breathing',
      reason: 'Con ansiedad alta, la respiración es la forma más rápida de calmarte.',
    };
  }

  if (currentAnxiety && currentAnxiety >= 5) {
    return {
      technique: 'grounding',
      reason: 'El anclaje te ayuda a salir de pensamientos ansiosos.',
    };
  }

  // Basado en ánimo
  if (currentMood === 'very_bad' || currentMood === 'bad') {
    return {
      technique: 'visualization',
      reason: 'Imaginar un lugar seguro puede mejorar tu ánimo.',
    };
  }

  // Por defecto, la que mejor le ha funcionado
  const sessions = await db.relaxationSessions
    .where('userId')
    .equals(userId)
    .filter(s => s.completed && s.feltCalmer)
    .toArray();

  if (sessions.length > 0) {
    // Contar cuál fue más efectiva
    const counts = new Map<RelaxationTechnique, number>();
    sessions.forEach(s => {
      counts.set(s.technique, (counts.get(s.technique) || 0) + 1);
    });

    let bestTechnique: RelaxationTechnique = 'breathing';
    let maxCount = 0;
    counts.forEach((count, technique) => {
      if (count > maxCount) {
        maxCount = count;
        bestTechnique = technique;
      }
    });

    return {
      technique: bestTechnique,
      reason: 'Esta técnica te ha ayudado a sentirte más tranquilo/a en el pasado.',
    };
  }

  // Fallback
  return {
    technique: 'breathing',
    reason: 'La respiración es un excelente punto de partida.',
  };
}
