/**
 * Operaciones de Base de Datos - Behavioral Experiments
 *
 * V18: Sistema de experimentos conductuales para probar creencias
 * de forma estructurada siguiendo el protocolo TCC.
 */

import {
  db,
  type BehavioralExperiment,
  type BeliefTrackingHistory,
  type ExperimentStatus,
  type PredictionType,
  type BeliefLevel,
  type ThoughtEmotion,
  type MoodLevel,
  moodToNumber,
} from '../database';
import { validateUserId } from './validators';
import { SESSION_POINTS } from './userProgress';

// ============================================================================
// CONSTANTES DE PUNTUACIÓN
// ============================================================================

/**
 * Puntos base y bonus para experimentos conductuales
 */
export const EXPERIMENT_POINTS = {
  // Puntos por fase completada
  planning: 15,        // Planificar el experimento
  execution: 25,       // Ejecutar el experimento
  reflection: 20,      // Reflexionar sobre resultados
  fullCompletion: 10,  // Bonus por completar todo el flujo

  // Bonus especiales
  courageBonus: 15,    // Por ejecutar un experimento difícil (difficulty >= 7)
  insightBonus: 20,    // Por generar nueva perspectiva significativa
  beliefShiftBonus: {  // Por cambio en nivel de creencia
    small: 5,          // Cambio de 10-24%
    medium: 15,        // Cambio de 25-49%
    large: 30,         // Cambio de 50%+
  },
  streakBonus: {       // Por experimentos consecutivos
    three: 25,         // 3 experimentos consecutivos
    seven: 50,         // 7 experimentos
    fourteen: 100,     // 14 experimentos
  },
  surpriseBonus: 10,   // Por resultado sorprendente (surpriseLevel >= 4)
};

// ============================================================================
// CRUD BÁSICO - BEHAVIORAL EXPERIMENTS
// ============================================================================

/**
 * Crea un nuevo experimento conductual en fase de planificación
 */
export async function createExperiment(
  data: Omit<BehavioralExperiment, 'id' | 'status' | 'createdAt' | 'updatedAt' | 'wasExecuted' | 'pointsEarned'>
): Promise<number> {
  await validateUserId(data.userId);

  const now = new Date();
  const experiment: Omit<BehavioralExperiment, 'id'> = {
    ...data,
    status: 'planning',
    createdAt: now,
    updatedAt: now,
    wasExecuted: false,
    pointsEarned: EXPERIMENT_POINTS.planning,
    bonuses: [{
      type: 'completion',
      description: 'Planificación completada',
      points: EXPERIMENT_POINTS.planning,
    }],
  };

  const id = await db.behavioralExperiments.add(experiment as BehavioralExperiment);
  return id as number;
}

/**
 * Obtiene un experimento por ID
 */
export async function getExperiment(id: number): Promise<BehavioralExperiment | undefined> {
  return await db.behavioralExperiments.get(id);
}

/**
 * Obtiene todos los experimentos de un usuario
 */
export async function getUserExperiments(
  userId: string,
  options?: {
    status?: ExperimentStatus;
    limit?: number;
    startDate?: Date;
  }
): Promise<BehavioralExperiment[]> {
  await validateUserId(userId);

  let query = db.behavioralExperiments
    .where('userId')
    .equals(userId);

  let experiments = await query.reverse().sortBy('createdAt');

  // Filtrar por estado si se especifica
  if (options?.status) {
    experiments = experiments.filter(e => e.status === options.status);
  }

  // Filtrar por fecha si se especifica
  if (options?.startDate) {
    experiments = experiments.filter(e => new Date(e.createdAt) >= options.startDate!);
  }

  // Limitar resultados
  if (options?.limit) {
    experiments = experiments.slice(0, options.limit);
  }

  return experiments;
}

/**
 * Actualiza un experimento existente
 */
export async function updateExperiment(
  id: number,
  updates: Partial<BehavioralExperiment>
): Promise<void> {
  const experiment = await db.behavioralExperiments.get(id);
  if (!experiment) {
    throw new Error(`Experiment ${id} not found`);
  }

  await db.behavioralExperiments.update(id, {
    ...updates,
    updatedAt: new Date(),
  });
}

/**
 * Elimina un experimento
 */
export async function deleteExperiment(id: number): Promise<void> {
  await db.behavioralExperiments.delete(id);
}

// ============================================================================
// FLUJO DE EXPERIMENTO
// ============================================================================

/**
 * Marca un experimento como listo para ejecutar
 */
export async function markExperimentReady(id: number): Promise<void> {
  await updateExperiment(id, { status: 'ready' });
}

/**
 * Inicia la ejecución de un experimento
 */
export async function startExperimentExecution(id: number): Promise<void> {
  await updateExperiment(id, {
    status: 'in_progress',
    executedAt: new Date(),
  });
}

/**
 * Completa la ejecución de un experimento con resultados
 */
export async function completeExperimentExecution(
  id: number,
  results: {
    actualOutcome: string;
    criteriaResults: boolean[];
    executionDifficulty: number;
    moodBefore?: MoodLevel;
    moodAfter?: MoodLevel;
  }
): Promise<{ pointsEarned: number; bonuses: BehavioralExperiment['bonuses'] }> {
  const experiment = await db.behavioralExperiments.get(id);
  if (!experiment) {
    throw new Error(`Experiment ${id} not found`);
  }

  // Determinar si la predicción se cumplió
  const criteriaCount = results.criteriaResults.length;
  const metCount = results.criteriaResults.filter(Boolean).length;
  let predictionFulfilled: 'yes' | 'no' | 'partially';

  if (metCount === 0) {
    predictionFulfilled = 'yes'; // La predicción negativa se cumplió
  } else if (metCount === criteriaCount) {
    predictionFulfilled = 'no'; // Todos los criterios positivos se cumplieron
  } else {
    predictionFulfilled = 'partially';
  }

  // Calcular cambio de mood si existe
  let moodChange: number | undefined;
  if (results.moodBefore && results.moodAfter) {
    moodChange = moodToNumber(results.moodAfter) - moodToNumber(results.moodBefore);
  }

  // Calcular puntos y bonuses
  let totalPoints = experiment.pointsEarned + EXPERIMENT_POINTS.execution;
  const bonuses = [...(experiment.bonuses || [])];

  bonuses.push({
    type: 'completion',
    description: 'Experimento ejecutado',
    points: EXPERIMENT_POINTS.execution,
  });

  // Bonus por coraje (experimento difícil)
  if (results.executionDifficulty >= 7) {
    totalPoints += EXPERIMENT_POINTS.courageBonus;
    bonuses.push({
      type: 'courage',
      description: `Ejecutaste un experimento difícil (${results.executionDifficulty}/10)`,
      points: EXPERIMENT_POINTS.courageBonus,
    });
  }

  await updateExperiment(id, {
    wasExecuted: true,
    actualOutcome: results.actualOutcome,
    criteriaResults: results.criteriaResults,
    executionDifficulty: results.executionDifficulty,
    predictionFulfilled,
    moodBefore: results.moodBefore,
    moodAfter: results.moodAfter,
    moodChange,
    pointsEarned: totalPoints,
    bonuses,
  });

  return { pointsEarned: totalPoints, bonuses };
}

/**
 * Completa la fase de reflexión y cierra el experimento
 */
export async function completeExperimentReflection(
  id: number,
  reflection: {
    beliefAfter: BeliefLevel;
    learnings: string;
    newPerspective?: string;
    improvements?: string;
    surpriseLevel: 1 | 2 | 3 | 4 | 5;
  }
): Promise<{ totalPoints: number; bonuses: BehavioralExperiment['bonuses'] }> {
  const experiment = await db.behavioralExperiments.get(id);
  if (!experiment) {
    throw new Error(`Experiment ${id} not found`);
  }

  // Calcular cambio de creencia
  const beliefChange = experiment.beliefBefore - reflection.beliefAfter;

  // Calcular puntos adicionales
  let totalPoints = experiment.pointsEarned + EXPERIMENT_POINTS.reflection + EXPERIMENT_POINTS.fullCompletion;
  const bonuses = [...(experiment.bonuses || [])];

  bonuses.push({
    type: 'completion',
    description: 'Reflexión completada',
    points: EXPERIMENT_POINTS.reflection + EXPERIMENT_POINTS.fullCompletion,
  });

  // Bonus por cambio de creencia significativo
  const absChange = Math.abs(beliefChange);
  if (absChange >= 50) {
    totalPoints += EXPERIMENT_POINTS.beliefShiftBonus.large;
    bonuses.push({
      type: 'belief_shift',
      description: `Gran cambio en creencia: ${absChange}%`,
      points: EXPERIMENT_POINTS.beliefShiftBonus.large,
    });
  } else if (absChange >= 25) {
    totalPoints += EXPERIMENT_POINTS.beliefShiftBonus.medium;
    bonuses.push({
      type: 'belief_shift',
      description: `Cambio moderado en creencia: ${absChange}%`,
      points: EXPERIMENT_POINTS.beliefShiftBonus.medium,
    });
  } else if (absChange >= 10) {
    totalPoints += EXPERIMENT_POINTS.beliefShiftBonus.small;
    bonuses.push({
      type: 'belief_shift',
      description: `Cambio en creencia: ${absChange}%`,
      points: EXPERIMENT_POINTS.beliefShiftBonus.small,
    });
  }

  // Bonus por insight
  if (reflection.newPerspective && reflection.newPerspective.length > 50) {
    totalPoints += EXPERIMENT_POINTS.insightBonus;
    bonuses.push({
      type: 'insight',
      description: 'Nueva perspectiva generada',
      points: EXPERIMENT_POINTS.insightBonus,
    });
  }

  // Bonus por sorpresa
  if (reflection.surpriseLevel >= 4) {
    totalPoints += EXPERIMENT_POINTS.surpriseBonus;
    bonuses.push({
      type: 'insight',
      description: 'Resultado sorprendente',
      points: EXPERIMENT_POINTS.surpriseBonus,
    });
  }

  await updateExperiment(id, {
    status: 'completed',
    completedAt: new Date(),
    beliefAfter: reflection.beliefAfter,
    beliefChange,
    learnings: reflection.learnings,
    newPerspective: reflection.newPerspective,
    improvements: reflection.improvements,
    surpriseLevel: reflection.surpriseLevel,
    pointsEarned: totalPoints,
    bonuses,
  });

  // Actualizar historial de creencia
  await updateBeliefHistory(
    experiment.userId,
    experiment.beliefToTest,
    reflection.beliefAfter,
    id
  );

  return { totalPoints, bonuses };
}

/**
 * Marca un experimento como abandonado
 */
export async function abandonExperiment(
  id: number,
  reason?: string
): Promise<void> {
  await updateExperiment(id, {
    status: 'abandoned',
    notExecutedReason: reason,
  });
}

// ============================================================================
// BELIEF TRACKING HISTORY
// ============================================================================

/**
 * Actualiza el historial de una creencia
 */
async function updateBeliefHistory(
  userId: string,
  beliefText: string,
  newLevel: BeliefLevel,
  experimentId?: number
): Promise<void> {
  await validateUserId(userId);

  // Buscar historial existente para esta creencia
  const existing = await db.beliefTrackingHistory
    .where('[userId+beliefText]')
    .equals([userId, beliefText])
    .first();

  const now = new Date();

  if (existing) {
    // Actualizar historial existente
    const history = [...existing.history, {
      date: now,
      level: newLevel,
      experimentId,
      trigger: 'experiment' as const,
    }];

    const totalChange = existing.history[0].level - newLevel;

    await db.beliefTrackingHistory.update(existing.id!, {
      history,
      currentLevel: newLevel,
      totalChange,
      lastUpdated: now,
      experimentIds: experimentId
        ? [...existing.experimentIds, experimentId]
        : existing.experimentIds,
    });
  } else {
    // Crear nuevo historial
    const newHistory: Omit<BeliefTrackingHistory, 'id'> = {
      userId,
      beliefText,
      experimentIds: experimentId ? [experimentId] : [],
      history: [{
        date: now,
        level: newLevel,
        experimentId,
        trigger: 'experiment',
      }],
      currentLevel: newLevel,
      totalChange: 0,
      firstRecorded: now,
      lastUpdated: now,
    };

    await db.beliefTrackingHistory.add(newHistory as BeliefTrackingHistory);
  }
}

/**
 * Obtiene el historial de una creencia específica
 */
export async function getBeliefHistory(
  userId: string,
  beliefText: string
): Promise<BeliefTrackingHistory | undefined> {
  await validateUserId(userId);

  return await db.beliefTrackingHistory
    .where('[userId+beliefText]')
    .equals([userId, beliefText])
    .first();
}

/**
 * Obtiene todas las creencias trackeadas de un usuario
 */
export async function getAllBeliefHistories(
  userId: string
): Promise<BeliefTrackingHistory[]> {
  await validateUserId(userId);

  return await db.beliefTrackingHistory
    .where('userId')
    .equals(userId)
    .toArray();
}

// ============================================================================
// ESTADÍSTICAS
// ============================================================================

/**
 * Obtiene estadísticas de experimentos del usuario
 */
export async function getExperimentStats(userId: string): Promise<{
  totalExperiments: number;
  completedExperiments: number;
  averageBeliefChange: number;
  mostTestedPredictionType: PredictionType | null;
  totalPointsEarned: number;
  executionRate: number;
  insightsGenerated: number;
  currentStreak: number;
}> {
  await validateUserId(userId);

  const experiments = await db.behavioralExperiments
    .where('userId')
    .equals(userId)
    .toArray();

  const completed = experiments.filter(e => e.status === 'completed');
  const executed = experiments.filter(e => e.wasExecuted);

  // Calcular promedio de cambio de creencia
  const beliefChanges = completed
    .filter(e => e.beliefChange !== undefined)
    .map(e => Math.abs(e.beliefChange!));
  const averageBeliefChange = beliefChanges.length > 0
    ? beliefChanges.reduce((a, b) => a + b, 0) / beliefChanges.length
    : 0;

  // Tipo de predicción más testeado
  const predictionCounts: Record<string, number> = {};
  for (const exp of experiments) {
    predictionCounts[exp.predictionType] = (predictionCounts[exp.predictionType] || 0) + 1;
  }
  const mostTestedPredictionType = Object.entries(predictionCounts)
    .sort((a, b) => b[1] - a[1])[0]?.[0] as PredictionType | undefined || null;

  // Total de puntos
  const totalPointsEarned = experiments.reduce((sum, e) => sum + e.pointsEarned, 0);

  // Tasa de ejecución
  const executionRate = experiments.length > 0
    ? executed.length / experiments.length
    : 0;

  // Insights generados
  const insightsGenerated = completed.filter(e => e.newPerspective).length;

  // Racha actual (experimentos completados en días consecutivos)
  const currentStreak = calculateExperimentStreak(completed);

  return {
    totalExperiments: experiments.length,
    completedExperiments: completed.length,
    averageBeliefChange,
    mostTestedPredictionType,
    totalPointsEarned,
    executionRate,
    insightsGenerated,
    currentStreak,
  };
}

/**
 * Calcula la racha actual de experimentos
 */
function calculateExperimentStreak(completedExperiments: BehavioralExperiment[]): number {
  if (completedExperiments.length === 0) return 0;

  // Ordenar por fecha de completado
  const sorted = [...completedExperiments]
    .filter(e => e.completedAt)
    .sort((a, b) => new Date(b.completedAt!).getTime() - new Date(a.completedAt!).getTime());

  if (sorted.length === 0) return 0;

  let streak = 1;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const lastCompleted = new Date(sorted[0].completedAt!);
  lastCompleted.setHours(0, 0, 0, 0);

  // Verificar si el último experimento fue hoy o ayer
  const daysDiff = Math.floor((today.getTime() - lastCompleted.getTime()) / (1000 * 60 * 60 * 24));
  if (daysDiff > 1) return 0;

  // Contar días consecutivos
  for (let i = 1; i < sorted.length; i++) {
    const current = new Date(sorted[i].completedAt!);
    const previous = new Date(sorted[i - 1].completedAt!);
    current.setHours(0, 0, 0, 0);
    previous.setHours(0, 0, 0, 0);

    const diff = Math.floor((previous.getTime() - current.getTime()) / (1000 * 60 * 60 * 24));
    if (diff === 1) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}

/**
 * Obtiene experimentos vinculados a un ThoughtRecord
 */
export async function getExperimentsByThoughtRecord(
  thoughtRecordId: number
): Promise<BehavioralExperiment[]> {
  return await db.behavioralExperiments
    .where('linkedThoughtRecordId')
    .equals(thoughtRecordId)
    .toArray();
}

/**
 * Obtiene experimentos vinculados a un FunctionalAnalysis
 */
export async function getExperimentsByFunctionalAnalysis(
  functionalAnalysisId: number
): Promise<BehavioralExperiment[]> {
  return await db.behavioralExperiments
    .where('linkedFunctionalAnalysisId')
    .equals(functionalAnalysisId)
    .toArray();
}

// ============================================================================
// SUGERENCIAS
// ============================================================================

/**
 * Sugiere experimentos basados en patrones cognitivos del usuario
 */
export async function suggestExperimentFromThoughtRecord(
  thoughtRecordId: number
): Promise<{
  beliefToTest: string;
  predictionType: PredictionType;
  suggestedExperiment: string;
  emotion: ThoughtEmotion;
} | null> {
  const thoughtRecord = await db.thoughtRecords.get(thoughtRecordId);
  if (!thoughtRecord) return null;

  // Mapear patrón cognitivo a tipo de predicción
  const patternToPrediction: Record<string, PredictionType> = {
    'catastrophizing': 'catastrophic',
    'fortune_telling': 'catastrophic',
    'mind_reading': 'judgment',
    'all_or_nothing': 'failure',
    'should_statements': 'failure',
    'personalization': 'rejection',
    'emotional_reasoning': 'emotional',
    'labeling': 'inability',
    'magnification': 'catastrophic',
    'minimization': 'inability',
    'overgeneralization': 'failure',
    'mental_filter': 'catastrophic',
    'disqualifying_positive': 'failure',
  };

  const predictionType = thoughtRecord.detectedPattern
    ? patternToPrediction[thoughtRecord.detectedPattern] || 'custom'
    : 'custom';

  return {
    beliefToTest: thoughtRecord.automaticThought,
    predictionType,
    suggestedExperiment: generateExperimentSuggestion(predictionType, thoughtRecord.automaticThought),
    emotion: thoughtRecord.emotion,
  };
}

/**
 * Genera una sugerencia de experimento basada en el tipo de predicción
 */
function generateExperimentSuggestion(
  predictionType: PredictionType,
  belief: string
): string {
  const suggestions: Record<PredictionType, string> = {
    catastrophic: 'Realiza una versión pequeña y controlada de la situación temida y observa qué sucede realmente.',
    inability: 'Intenta hacer la tarea durante solo 5 minutos, sin juzgar el resultado.',
    rejection: 'Comparte algo sobre ti o pide algo pequeño a alguien de confianza.',
    judgment: 'Haz algo que normalmente evitarías y observa las reacciones reales de los demás.',
    failure: 'Establece un objetivo pequeño y alcanzable, y permítete cualquier resultado.',
    emotional: 'Exponerte gradualmente a la emoción temida en un entorno seguro.',
    custom: 'Diseña un pequeño experimento para poner a prueba esta creencia de forma segura.',
  };

  return suggestions[predictionType];
}
