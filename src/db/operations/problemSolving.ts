/**
 * Operaciones de base de datos para el sistema de Problem Solving
 * Integrado con TCC Engine y Gamificación
 */

import { db, type ProblemSolvingSessionDB, type ProblemSolvingStatus } from '../database';
import type {
  ProblemCategory,
  ProblemSolvingStats,
  SolutionIdea,
  ActionTiming,
  PROBLEM_SOLVING_POINTS,
  PROBLEM_SOLVING_ACHIEVEMENTS,
} from '../../features/wellness/types/problemSolving';

// ============================================================================
// CREAR SESIÓN
// ============================================================================

/**
 * Inicia una nueva sesión de Problem Solving
 */
export async function startProblemSolvingSession(
  userId: string,
  problemDescription: string,
  category: ProblemCategory,
  severityBefore: number,
  linkedThoughtRecordId?: number,
  linkedFunctionalAnalysisId?: number
): Promise<number> {
  const session: ProblemSolvingSessionDB = {
    userId,
    timestamp: new Date(),
    linkedThoughtRecordId,
    linkedFunctionalAnalysisId,

    // Fase 1
    problemDescription,
    category,
    severityBefore,

    // Fase 2
    perspectiveGained: false,
    isSolvable: 'yes',

    // Fase 3
    smartGoal: '',

    // Fase 4
    ideas: [],

    // Fase 5
    chosenSolution: '',
    chosenSolutionIndex: -1,

    // Fase 6
    firstStep: '',
    scheduledFor: 'today',

    // Seguimiento
    firstStepStarted: false,
    firstStepCompleted: false,
    solutionFullyImplemented: false,

    // Métricas
    totalIdeasGenerated: 0,
    timeSpentSeconds: 0,
    status: 'in_progress',
  };

  const id = await db.problemSolvingSessions.add(session);
  return id as number;
}

/**
 * Actualiza una sesión de Problem Solving
 */
export async function updateProblemSolvingSession(
  sessionId: number,
  updates: Partial<ProblemSolvingSessionDB>
): Promise<void> {
  await db.problemSolvingSessions.update(sessionId, updates);
}

/**
 * Completa la fase de perspectiva
 */
export async function completePerspectivePhase(
  sessionId: number,
  data: {
    oneYearImportance?: number;
    isSolvable: 'yes' | 'partially' | 'no';
    whatIfNothing?: string;
    redirectedTo?: 'acceptance' | 'self_compassion';
  }
): Promise<void> {
  await db.problemSolvingSessions.update(sessionId, {
    perspectiveGained: true,
    ...data,
  });
}

/**
 * Guarda la meta SMART
 */
export async function saveSMARTGoal(
  sessionId: number,
  smartGoal: string
): Promise<void> {
  await db.problemSolvingSessions.update(sessionId, { smartGoal });
}

/**
 * Guarda las ideas de brainstorming
 */
export async function saveBrainstormIdeas(
  sessionId: number,
  ideas: SolutionIdea[]
): Promise<void> {
  await db.problemSolvingSessions.update(sessionId, {
    ideas,
    totalIdeasGenerated: ideas.length,
  });
}

/**
 * Guarda la solución elegida
 */
export async function saveChosenSolution(
  sessionId: number,
  data: {
    chosenSolution: string;
    chosenSolutionIndex: number;
    potentialObstacle?: string;
    planB?: string;
  }
): Promise<void> {
  await db.problemSolvingSessions.update(sessionId, data);
}

/**
 * Guarda el plan de acción
 */
export async function saveActionPlan(
  sessionId: number,
  data: {
    firstStep: string;
    scheduledFor: ActionTiming;
    scheduledTime?: Date;
  }
): Promise<void> {
  await db.problemSolvingSessions.update(sessionId, {
    ...data,
    status: 'planned',
  });

  // Actualizar progreso del usuario
  const session = await db.problemSolvingSessions.get(sessionId);
  if (session) {
    await updateProblemSolvingProgress(session.userId, session);
  }
}

/**
 * Marca el primer paso como iniciado
 */
export async function markFirstStepStarted(sessionId: number): Promise<void> {
  await db.problemSolvingSessions.update(sessionId, {
    firstStepStarted: true,
    firstStepStartedAt: new Date(),
    status: 'executing',
  });
}

/**
 * Marca el primer paso como completado
 */
export async function markFirstStepCompleted(sessionId: number): Promise<void> {
  const session = await db.problemSolvingSessions.get(sessionId);
  if (!session) return;

  await db.problemSolvingSessions.update(sessionId, {
    firstStepCompleted: true,
    firstStepCompletedAt: new Date(),
  });

  // Bonus por acción inmediata
  await updateProblemSolvingProgress(session.userId, session, true);
}

/**
 * Marca la solución como completamente implementada
 */
export async function markSolutionImplemented(
  sessionId: number,
  data: {
    severityAfter: number;
    satisfactionRating: 1 | 2 | 3 | 4 | 5;
    lessonsLearned?: string;
    wouldUseAgain?: boolean;
  }
): Promise<void> {
  const session = await db.problemSolvingSessions.get(sessionId);
  if (!session) return;

  await db.problemSolvingSessions.update(sessionId, {
    solutionFullyImplemented: true,
    implementedAt: new Date(),
    status: 'completed',
    ...data,
  });

  // Actualizar progreso con bonus de implementación completa
  await updateProblemSolvingProgress(session.userId, {
    ...session,
    ...data,
    solutionFullyImplemented: true,
  });
}

/**
 * Abandona una sesión
 */
export async function abandonSession(
  sessionId: number,
  timeSpentSeconds: number
): Promise<void> {
  await db.problemSolvingSessions.update(sessionId, {
    status: 'abandoned',
    timeSpentSeconds,
  });
}

// ============================================================================
// ESTADÍSTICAS
// ============================================================================

/**
 * Obtiene estadísticas de Problem Solving para un usuario
 */
export async function getProblemSolvingStats(userId: string): Promise<ProblemSolvingStats> {
  const sessions = await db.problemSolvingSessions
    .where('userId')
    .equals(userId)
    .toArray();

  const completedSessions = sessions.filter(s => s.status === 'completed');
  const abandonedSessions = sessions.filter(s => s.status === 'abandoned');

  // Por categoría
  const problemsByCategory: Record<ProblemCategory, number> = {
    home: 0,
    personal: 0,
    work: 0,
    relationships: 0,
    health: 0,
    finances: 0,
    other: 0,
  };

  sessions.forEach(s => {
    if (s.category) {
      problemsByCategory[s.category]++;
    }
  });

  // Ideas
  const totalIdeasGenerated = sessions.reduce((sum, s) => sum + (s.totalIdeasGenerated || 0), 0);
  const avgIdeasPerSession = completedSessions.length > 0
    ? totalIdeasGenerated / completedSessions.length
    : 0;

  // Implementación
  const immediateActionsCompleted = completedSessions.filter(
    s => s.scheduledFor === 'now' && s.firstStepCompleted
  ).length;

  const solutionsFullyImplemented = completedSessions.filter(
    s => s.solutionFullyImplemented
  ).length;

  const planBsUsed = completedSessions.filter(
    s => s.planB && s.solutionFullyImplemented
  ).length;

  // Efectividad
  const severityReductions = completedSessions
    .filter(s => s.severityBefore !== undefined && s.severityAfter !== undefined)
    .map(s => (s.severityBefore || 0) - (s.severityAfter || 0));

  const avgSeverityReduction = severityReductions.length > 0
    ? severityReductions.reduce((sum, r) => sum + r, 0) / severityReductions.length
    : 0;

  const satisfactionRatings = completedSessions
    .filter(s => s.satisfactionRating !== undefined)
    .map(s => s.satisfactionRating as number);

  const avgSatisfactionRating = satisfactionRatings.length > 0
    ? satisfactionRatings.reduce((sum, r) => sum + r, 0) / satisfactionRatings.length
    : 0;

  // Conexiones TCC
  const fromThoughtRecords = sessions.filter(s => s.linkedThoughtRecordId).length;
  const fromFunctionalAnalysis = sessions.filter(s => s.linkedFunctionalAnalysisId).length;

  // Racha
  const { currentStreak, longestStreak } = calculateProblemSolvingStreak(completedSessions);

  return {
    totalSessions: sessions.length,
    completedSessions: completedSessions.length,
    abandonedSessions: abandonedSessions.length,
    problemsByCategory,
    totalIdeasGenerated,
    avgIdeasPerSession: Math.round(avgIdeasPerSession * 10) / 10,
    immediateActionsCompleted,
    solutionsFullyImplemented,
    planBsUsed,
    avgSeverityReduction: Math.round(avgSeverityReduction * 10) / 10,
    avgSatisfactionRating: Math.round(avgSatisfactionRating * 10) / 10,
    fromThoughtRecords,
    fromFunctionalAnalysis,
    currentStreak,
    longestStreak,
  };
}

/**
 * Calcula la racha de días consecutivos con sesiones completadas
 */
function calculateProblemSolvingStreak(sessions: ProblemSolvingSessionDB[]): {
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
  let tempStreak = 1;

  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

  for (let i = 1; i < days.length; i++) {
    const current = new Date(days[i]);
    const prev = new Date(days[i - 1]);
    const diffDays = (current.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24);

    if (diffDays === 1) {
      tempStreak++;
    } else {
      tempStreak = 1;
    }

    longestStreak = Math.max(longestStreak, tempStreak);
  }

  // Verificar si la racha actual incluye hoy o ayer
  const lastDay = days[days.length - 1];
  if (lastDay === today || lastDay === yesterday) {
    currentStreak = tempStreak;
  }

  return { currentStreak, longestStreak };
}

// ============================================================================
// PROGRESO Y LOGROS
// ============================================================================

/**
 * Actualiza el progreso de Problem Solving del usuario
 */
async function updateProblemSolvingProgress(
  userId: string,
  session: ProblemSolvingSessionDB,
  isFirstStepBonus: boolean = false
): Promise<void> {
  // Importar puntos dinámicamente
  const { PROBLEM_SOLVING_POINTS } = await import('../../features/wellness/types/problemSolving');

  let pointsEarned = 0;

  // Puntos por fases completadas
  if (session.problemDescription) pointsEarned += PROBLEM_SOLVING_POINTS.definesProblem;
  if (session.perspectiveGained) pointsEarned += PROBLEM_SOLVING_POINTS.gainsPerspective;
  if (session.smartGoal) pointsEarned += PROBLEM_SOLVING_POINTS.setsSMARTGoal;

  // Puntos por brainstorming
  if (session.ideas && session.ideas.length >= 3) {
    pointsEarned += PROBLEM_SOLVING_POINTS.brainstormBase;
    const extraIdeas = Math.min(session.ideas.length - 3, 10);
    pointsEarned += extraIdeas * PROBLEM_SOLVING_POINTS.brainstormBonus;
  }

  if (session.chosenSolution) pointsEarned += PROBLEM_SOLVING_POINTS.evaluatesOptions;
  if (session.firstStep) pointsEarned += PROBLEM_SOLVING_POINTS.createsActionPlan;

  // Puntos por implementación
  if (isFirstStepBonus && session.firstStepCompleted) {
    switch (session.scheduledFor) {
      case 'now':
        pointsEarned += PROBLEM_SOLVING_POINTS.immediateAction;
        break;
      case '5min':
        pointsEarned += PROBLEM_SOLVING_POINTS.soonAction;
        break;
      case 'today':
        pointsEarned += PROBLEM_SOLVING_POINTS.sameDayAction;
        break;
    }
  }

  // Bonuses especiales
  if (session.linkedFunctionalAnalysisId) {
    pointsEarned += PROBLEM_SOLVING_POINTS.fromABCAnalysis;
  }
  if (session.linkedThoughtRecordId) {
    pointsEarned += PROBLEM_SOLVING_POINTS.connectedToThought;
  }
  if (session.planB && session.solutionFullyImplemented) {
    pointsEarned += PROBLEM_SOLVING_POINTS.usedPlanB;
  }
  if (session.solutionFullyImplemented) {
    pointsEarned += PROBLEM_SOLVING_POINTS.fullyImplemented;
  }

  // Actualizar progreso del usuario
  let progress = await db.userProgress.get(userId);

  if (!progress) {
    await db.userProgress.add({
      userId,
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
      totalProblemSolvingSessions: 0,
      problemSolvingAchievements: [],
    });
    progress = await db.userProgress.get(userId);
  }

  if (!progress) return;

  await db.userProgress.update(userId, {
    totalPointsEarned: (progress.totalPointsEarned || 0) + pointsEarned,
    weeklyPoints: (progress.weeklyPoints || 0) + pointsEarned,
    totalProblemSolvingSessions: (progress.totalProblemSolvingSessions || 0) +
      (session.status === 'completed' || session.status === 'planned' ? 1 : 0),
  });

  // Verificar nuevos logros
  await checkProblemSolvingAchievements(userId);
}

/**
 * Verifica y desbloquea logros de Problem Solving
 */
async function checkProblemSolvingAchievements(userId: string): Promise<string[]> {
  const stats = await getProblemSolvingStats(userId);
  const progress = await db.userProgress.get(userId);

  if (!progress) return [];

  const currentAchievements = progress.problemSolvingAchievements || [];
  const newAchievements: string[] = [];

  // Importar logros dinámicamente
  const { PROBLEM_SOLVING_ACHIEVEMENTS } = await import('../../features/wellness/types/problemSolving');

  for (const achievement of PROBLEM_SOLVING_ACHIEVEMENTS) {
    if (!currentAchievements.includes(achievement.id)) {
      if (achievement.condition(stats)) {
        newAchievements.push(achievement.id);
      }
    }
  }

  if (newAchievements.length > 0) {
    await db.userProgress.update(userId, {
      problemSolvingAchievements: [...currentAchievements, ...newAchievements],
      totalPointsEarned: (progress.totalPointsEarned || 0) +
        newAchievements.reduce((sum, id) => {
          const ach = PROBLEM_SOLVING_ACHIEVEMENTS.find(a => a.id === id);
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
export async function getRecentProblemSolvingSessions(
  userId: string,
  limit: number = 10
): Promise<ProblemSolvingSessionDB[]> {
  return db.problemSolvingSessions
    .where('userId')
    .equals(userId)
    .reverse()
    .limit(limit)
    .toArray();
}

/**
 * Obtiene una sesión específica
 */
export async function getProblemSolvingSession(
  sessionId: number
): Promise<ProblemSolvingSessionDB | undefined> {
  return db.problemSolvingSessions.get(sessionId);
}

/**
 * Obtiene sesiones pendientes (planificadas pero no ejecutadas)
 */
export async function getPendingProblemSolvingSessions(
  userId: string
): Promise<ProblemSolvingSessionDB[]> {
  return db.problemSolvingSessions
    .where('[userId+status]')
    .equals([userId, 'planned'])
    .toArray();
}

/**
 * Obtiene sesiones en ejecución
 */
export async function getExecutingProblemSolvingSessions(
  userId: string
): Promise<ProblemSolvingSessionDB[]> {
  return db.problemSolvingSessions
    .where('[userId+status]')
    .equals([userId, 'executing'])
    .toArray();
}

// ============================================================================
// INTEGRACIÓN CON TCC ENGINE
// ============================================================================

/**
 * Crea una sesión desde un análisis funcional (ABC)
 */
export async function createFromFunctionalAnalysis(
  userId: string,
  functionalAnalysisId: number,
  problemDescription: string,
  category: ProblemCategory
): Promise<number> {
  return startProblemSolvingSession(
    userId,
    problemDescription,
    category,
    7, // Severidad por defecto alta si viene de ABC
    undefined,
    functionalAnalysisId
  );
}

/**
 * Crea una sesión desde un registro de pensamiento
 */
export async function createFromThoughtRecord(
  userId: string,
  thoughtRecordId: number,
  problemDescription: string,
  category: ProblemCategory
): Promise<number> {
  return startProblemSolvingSession(
    userId,
    problemDescription,
    category,
    6, // Severidad por defecto media-alta
    thoughtRecordId,
    undefined
  );
}

/**
 * Obtiene problemas recurrentes basados en categoría
 */
export async function getRecurringProblems(
  userId: string
): Promise<Array<{ category: ProblemCategory; count: number; lastProblem: string }>> {
  const sessions = await db.problemSolvingSessions
    .where('userId')
    .equals(userId)
    .toArray();

  const problemsByCategory = new Map<ProblemCategory, { count: number; lastProblem: string }>();

  sessions.forEach(s => {
    const current = problemsByCategory.get(s.category);
    if (!current || new Date(s.timestamp) > new Date()) {
      problemsByCategory.set(s.category, {
        count: (current?.count || 0) + 1,
        lastProblem: s.problemDescription,
      });
    }
  });

  return Array.from(problemsByCategory.entries())
    .map(([category, data]) => ({ category, ...data }))
    .sort((a, b) => b.count - a.count);
}
