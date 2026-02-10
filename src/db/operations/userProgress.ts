import { db, type UserProgress, type TCCTechnique, getOrCreateUser } from '../database';
import { calculateStreak } from '../../shared/utils/streak';
import { startOfWeek, endOfWeek, isWithinInterval } from 'date-fns';

// ============================================================================
// SISTEMA DE PUNTOS TCC (Fase 1 Mejora)
// ============================================================================

/**
 * Puntos base por tipo de técnica TCC completada.
 * Basado en el análisis del sistema de gamificación.
 */
export const TECHNIQUE_POINTS: Record<TCCTechnique, number> = {
  // Técnicas profundas (más puntos)
  cognitive_restructuring: 45,  // Detective de Pensamientos completo
  functional_analysis: 65,      // Análisis ABC profundo
  problem_solving: 40,          // Resolución de problemas

  // Técnicas de exposición/activación (puntos medios)
  gradual_exposure: 25,         // Por nivel de exposición
  behavioral_activation: 20,    // Activación conductual
  activity_scheduling: 20,      // Programación de actividades

  // Técnicas de bienestar (puntos base)
  self_compassion: 15,          // Sesión de autocompasión
  relaxation: 10,               // Técnicas de relajación
  micro_tasks: 8,               // Micro-tareas

  // Técnicas de apoyo
  momentum_building: 10,        // Construir momentum
};

/**
 * Bonus por hitos de técnicas
 */
export const TECHNIQUE_MILESTONES = {
  first_completion: 20,         // Primera vez usando cualquier técnica
  third_completion: 30,         // 3 usos de la misma técnica
  tenth_completion: 50,         // 10 usos de la misma técnica
  streak_7_days: 35,            // 7 días consecutivos
  streak_30_days: 100,          // 30 días consecutivos
  mastery_level: 75,            // Alcanzar nivel "master" en una técnica
};

/**
 * Puntos por tipo de sesión específica
 */
export const SESSION_POINTS = {
  // Thought Detective
  thoughtRecord: {
    base: 15,
    perSocraticQuestion: 5,
    patternDetected: 8,
    reframeCompleted: 10,
  },
  // Functional Analysis
  functionalAnalysis: {
    base: 15,
    internalTrigger: 5,
    externalTrigger: 3,
    behaviorDuration: 3,
    behaviorFrequency: 3,
    automaticity: 3,
    automaticThoughts: 5,
    longTermConsequences: 5,
    deepAnalysis: 10,
    patternIdentified: 8,
  },
  // Exposure
  exposure: {
    perLevel: 10,
    levelUp: 15,
    hierarchyComplete: 50,
  },
  // Self-Compassion
  selfCompassion: {
    base: 10,
    fullSession: 15,
  },
  // Relaxation
  relaxation: {
    breathing: 8,
    grounding: 10,
    bodyScan: 12,
  },
  // Problem Solving
  problemSolving: {
    base: 15,
    solutionGenerated: 5,
    planCreated: 10,
  },
  // Behavioral Experiments (V18)
  behavioralExperiment: {
    planning: 15,
    execution: 25,
    reflection: 20,
    fullCompletion: 10,
    courageBonus: 15,
    insightBonus: 20,
    beliefShiftSmall: 5,
    beliefShiftMedium: 15,
    beliefShiftLarge: 30,
  },
  // Micro-Sessions (V18)
  microSession: {
    breathing: 5,
    grounding: 8,
    quick_reframe: 10,
    body_scan: 6,
    gratitude: 5,
    self_compassion: 6,
    micro_exposure: 10,
    thought_defusion: 7,
    values_check: 6,
    opposite_action: 10,
    moodBonus: 2,       // Por punto de mejora de mood
    ratingBonus: 3,     // Por rating >= 4
    streakBonus: 5,     // Por racha de micro-sesiones
  },
};

/**
 * Actualiza el progreso del usuario después de completar una tarea
 */
export async function updateUserProgress(
  userId: string,
  points: number,
  taskId: string,
  moodImprovement: number
): Promise<void> {
  const progress = await getOrCreateUser(userId);

  // Calcular racha actual
  const currentStreak = await calculateStreak(userId);

  // Actualizar racha más larga si es necesario
  const longestStreak = Math.max(currentStreak, progress.longestStreak);

  // Calcular puntos semanales
  const weeklyPoints = await getWeeklyPoints(userId);

  // Actualizar o añadir high-impact task si hubo mejora de ánimo
  let highImpactTasks = progress.highImpactTasks || [];
  if (moodImprovement > 0) {
    const existingIndex = highImpactTasks.findIndex((t) => t.taskId === taskId);

    if (existingIndex >= 0) {
      // Actualizar promedio
      const existing = highImpactTasks[existingIndex];
      const newTimesCompleted = existing.timesCompleted + 1;
      const newAvgMoodImprovement =
        (existing.avgMoodImprovement * existing.timesCompleted + moodImprovement) /
        newTimesCompleted;

      highImpactTasks[existingIndex] = {
        taskId,
        avgMoodImprovement: newAvgMoodImprovement,
        timesCompleted: newTimesCompleted,
      };
    } else {
      // Añadir nueva tarea
      highImpactTasks.push({
        taskId,
        avgMoodImprovement: moodImprovement,
        timesCompleted: 1,
      });
    }

    // Mantener solo top 10 high-impact tasks
    highImpactTasks.sort((a, b) => b.avgMoodImprovement - a.avgMoodImprovement);
    highImpactTasks = highImpactTasks.slice(0, 10);
  }

  // Actualizar en base de datos
  await db.userProgress.update(userId, {
    currentStreak,
    longestStreak,
    lastActivityDate: new Date(),
    totalTasksCompleted: progress.totalTasksCompleted + 1,
    weeklyPoints,
    highImpactTasks,
  });
}

/**
 * Obtiene los puntos acumulados esta semana
 *
 * MEJORA FASE 1: Ahora calcula puntos reales basados en:
 * - Técnicas TCC completadas
 * - Activity logs (tareas)
 * - Thought Records
 * - Functional Analyses
 * - Relaxation Sessions
 * - Problem Solving Sessions
 * - Self-Compassion Sessions
 */
export async function getWeeklyPoints(userId: string): Promise<number> {
  const now = new Date();
  const weekStart = startOfWeek(now, { weekStartsOn: 1 }); // Lunes
  const weekEnd = endOfWeek(now, { weekStartsOn: 1 }); // Domingo

  let totalPoints = 0;

  // 1. Puntos de Activity Logs (tareas completadas)
  const activityLogs = await db.activityLogs
    .where('userId')
    .equals(userId)
    .and((log) => {
      if (!log.completed) return false;
      const logDate = new Date(log.startTime);
      return isWithinInterval(logDate, { start: weekStart, end: weekEnd });
    })
    .toArray();

  // Puntos base por tarea + bonus por mejora de mood
  for (const log of activityLogs) {
    totalPoints += 10; // Base por tarea completada
    if (log.moodImprovement && log.moodImprovement > 0) {
      totalPoints += log.moodImprovement * 3; // Bonus por mejora de ánimo
    }
  }

  // 2. Puntos de Thought Records (Detective de Pensamientos)
  try {
    const thoughtRecords = await db.thoughtRecords
      .where('userId')
      .equals(userId)
      .and((record) => {
        const recordDate = new Date(record.timestamp);
        return isWithinInterval(recordDate, { start: weekStart, end: weekEnd });
      })
      .toArray();

    for (const record of thoughtRecords) {
      totalPoints += SESSION_POINTS.thoughtRecord.base;

      // Bonus por preguntas socráticas respondidas (están en investigation)
      if (record.investigation?.evidenceFor) totalPoints += SESSION_POINTS.thoughtRecord.perSocraticQuestion;
      if (record.investigation?.evidenceAgainst) totalPoints += SESSION_POINTS.thoughtRecord.perSocraticQuestion;
      if (record.investigation?.friendAdvice) totalPoints += SESSION_POINTS.thoughtRecord.perSocraticQuestion;

      // Bonus por patrón detectado
      if (record.detectedPattern) totalPoints += SESSION_POINTS.thoughtRecord.patternDetected;

      // Bonus por reframe completado
      if (record.adaptiveThought && record.status === 'reframed') {
        totalPoints += SESSION_POINTS.thoughtRecord.reframeCompleted;
      }
    }
  } catch {
    // Tabla puede no existir en versiones anteriores
  }

  // 3. Puntos de Functional Analysis (Análisis ABC)
  try {
    const analyses = await db.functionalAnalysis
      .where('userId')
      .equals(userId)
      .and((analysis) => {
        const analysisDate = new Date(analysis.timestamp);
        return isWithinInterval(analysisDate, { start: weekStart, end: weekEnd });
      })
      .toArray();

    for (const analysis of analyses) {
      totalPoints += SESSION_POINTS.functionalAnalysis.base;

      // Bonus por completitud
      if (analysis.antecedent.internalTrigger) totalPoints += SESSION_POINTS.functionalAnalysis.internalTrigger;
      if (analysis.antecedent.externalTrigger) totalPoints += SESSION_POINTS.functionalAnalysis.externalTrigger;
      if (analysis.behavior.duration) totalPoints += SESSION_POINTS.functionalAnalysis.behaviorDuration;
      if (analysis.consequence.longTerm) totalPoints += SESSION_POINTS.functionalAnalysis.longTermConsequences;
      if (analysis.insights?.patternIdentified) totalPoints += SESSION_POINTS.functionalAnalysis.patternIdentified;

      // Bonus por análisis profundo (V17)
      if (analysis.deepAnalysis) {
        totalPoints += analysis.deepAnalysis.pointsEarned || SESSION_POINTS.functionalAnalysis.deepAnalysis;
      }
    }
  } catch {
    // Tabla puede no existir en versiones anteriores
  }

  // 4. Puntos de Relaxation Sessions
  try {
    const relaxationSessions = await db.relaxationSessions
      .where('userId')
      .equals(userId)
      .and((session) => {
        const sessionDate = new Date(session.timestamp);
        return session.completed && isWithinInterval(sessionDate, { start: weekStart, end: weekEnd });
      })
      .toArray();

    for (const session of relaxationSessions) {
      const techniquePoints = SESSION_POINTS.relaxation[session.technique as keyof typeof SESSION_POINTS.relaxation] || 8;
      totalPoints += techniquePoints;
    }
  } catch {
    // Tabla puede no existir en versiones anteriores
  }

  // 5. Puntos de Problem Solving Sessions
  try {
    const problemSolvingSessions = await db.problemSolvingSessions
      .where('userId')
      .equals(userId)
      .and((session) => {
        const sessionDate = new Date(session.timestamp);
        return session.status === 'completed' && isWithinInterval(sessionDate, { start: weekStart, end: weekEnd });
      })
      .toArray();

    for (const session of problemSolvingSessions) {
      totalPoints += SESSION_POINTS.problemSolving.base;
      // Los puntos adicionales se calculan basados en ideas generadas
      if (session.ideas && session.ideas.length > 0) {
        totalPoints += SESSION_POINTS.problemSolving.solutionGenerated * Math.min(session.ideas.length, 3);
      }
      // Bonus si hay una solución elegida (plan creado)
      if (session.chosenSolution) {
        totalPoints += SESSION_POINTS.problemSolving.planCreated;
      }
    }
  } catch {
    // Tabla puede no existir en versiones anteriores
  }

  // 6. Puntos de Self-Compassion Sessions
  try {
    const selfCompassionSessions = await db.selfCompassionSessions
      .where('userId')
      .equals(userId)
      .and((session) => {
        const sessionDate = new Date(session.timestamp);
        return session.status === 'completed' && isWithinInterval(sessionDate, { start: weekStart, end: weekEnd });
      })
      .toArray();

    for (const _session of selfCompassionSessions) {
      totalPoints += SESSION_POINTS.selfCompassion.fullSession;
    }
  } catch {
    // Tabla puede no existir en versiones anteriores
  }

  // 7. Puntos de Technique Usage Records (V17)
  try {
    const techniqueRecords = await db.techniqueUsageRecords
      .where('userId')
      .equals(userId)
      .and((record) => {
        const recordDate = new Date(record.timestamp);
        return record.completed && isWithinInterval(recordDate, { start: weekStart, end: weekEnd });
      })
      .toArray();

    for (const record of techniqueRecords) {
      // Los puntos ya están calculados en el registro
      totalPoints += record.pointsEarned;
    }
  } catch {
    // Tabla puede no existir en versiones anteriores
  }

  // 8. Puntos de Behavioral Experiments (V18)
  try {
    const experiments = await db.behavioralExperiments
      .where('userId')
      .equals(userId)
      .and((experiment) => {
        const experimentDate = new Date(experiment.createdAt);
        return isWithinInterval(experimentDate, { start: weekStart, end: weekEnd });
      })
      .toArray();

    for (const experiment of experiments) {
      // Los puntos ya están calculados en el experimento
      totalPoints += experiment.pointsEarned;
    }
  } catch {
    // Tabla puede no existir en versiones anteriores
  }

  return totalPoints;
}

/**
 * Obtiene un resumen del progreso semanal
 */
export async function getWeeklyProgress(userId: string): Promise<{
  weeklyPoints: number;
  weeklyGoal: number;
  percentage: number;
}> {
  const progress = await getOrCreateUser(userId);
  const weeklyPoints = await getWeeklyPoints(userId);
  const weeklyGoal = progress.weeklyGoal;
  const percentage = weeklyGoal > 0 ? Math.min((weeklyPoints / weeklyGoal) * 100, 100) : 0;

  return {
    weeklyPoints,
    weeklyGoal,
    percentage,
  };
}

/**
 * Obtiene el progreso del usuario
 */
export async function getUserProgress(userId: string): Promise<UserProgress> {
  return await getOrCreateUser(userId);
}

/**
 * Actualiza la meta semanal del usuario
 */
export async function updateWeeklyGoal(userId: string, newGoal: number): Promise<void> {
  await db.userProgress.update(userId, {
    weeklyGoal: newGoal,
  });
}
