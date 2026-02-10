/**
 * Operaciones de Base de Datos - Technique Effectiveness
 *
 * V17: Sistema de tracking de efectividad de técnicas TCC por usuario.
 * Permite recomendaciones personalizadas basadas en historial real.
 */

import {
  db,
  type TCCTechnique,
  type ThoughtEmotion,
  type MoodLevel,
  type UserTechniqueEffectiveness,
  type TechniqueUsageRecord,
  moodToNumber,
} from '../database';
import { validateUserId } from './validators';
import { TECHNIQUE_POINTS } from './userProgress';

// ============================================================================
// CONSTANTES
// ============================================================================

const ALL_TECHNIQUES: TCCTechnique[] = [
  'behavioral_activation',
  'gradual_exposure',
  'cognitive_restructuring',
  'activity_scheduling',
  'functional_analysis',
  'micro_tasks',
  'momentum_building',
  'self_compassion',
  'problem_solving',
  'relaxation',
];

// ============================================================================
// TECHNIQUE USAGE RECORDS
// ============================================================================

/**
 * Registra el uso de una técnica TCC
 */
export async function recordTechniqueUsage(
  record: Omit<TechniqueUsageRecord, 'id' | 'pointsEarned' | 'moodChange'>
): Promise<number> {
  await validateUserId(record.userId);

  // Calcular cambio de mood si hay moodAfter
  let moodChange: number | undefined;
  if (record.moodAfter) {
    moodChange = moodToNumber(record.moodAfter) - moodToNumber(record.moodBefore);
  }

  // Calcular puntos
  const basePoints = TECHNIQUE_POINTS[record.technique] || 10;
  let pointsEarned = record.completed ? basePoints : Math.floor(basePoints * 0.3);

  // Bonus por mejora de mood
  if (moodChange && moodChange > 0) {
    pointsEarned += moodChange * 3;
  }

  const fullRecord: Omit<TechniqueUsageRecord, 'id'> = {
    ...record,
    moodChange,
    pointsEarned,
  };

  const id = await db.techniqueUsageRecords.add(fullRecord as TechniqueUsageRecord);

  // Actualizar efectividad agregada
  await updateTechniqueEffectiveness(record.userId, record.technique);

  return id as number;
}

/**
 * Obtiene el historial de uso de una técnica
 */
export async function getTechniqueUsageHistory(
  userId: string,
  technique: TCCTechnique,
  options?: {
    limit?: number;
    startDate?: Date;
  }
): Promise<TechniqueUsageRecord[]> {
  await validateUserId(userId);

  let records = await db.techniqueUsageRecords
    .where('[userId+technique]')
    .equals([userId, technique])
    .reverse()
    .toArray();

  if (options?.startDate) {
    records = records.filter(r => new Date(r.timestamp) >= options.startDate!);
  }

  if (options?.limit) {
    records = records.slice(0, options.limit);
  }

  return records;
}

// ============================================================================
// USER TECHNIQUE EFFECTIVENESS
// ============================================================================

/**
 * Obtiene o crea el perfil de efectividad para una técnica
 */
export async function getOrCreateTechniqueEffectiveness(
  userId: string,
  technique: TCCTechnique
): Promise<UserTechniqueEffectiveness> {
  await validateUserId(userId);

  const existing = await db.userTechniqueEffectiveness
    .where('[userId+technique]')
    .equals([userId, technique])
    .first();

  if (existing) {
    return existing;
  }

  // Crear nuevo registro
  const now = new Date();
  const newRecord: Omit<UserTechniqueEffectiveness, 'id'> = {
    userId,
    technique,
    timesUsed: 0,
    timesCompleted: 0,
    timesAbandoned: 0,
    avgMoodImprovement: 0,
    moodImprovementStdDev: 0,
    avgUserRating: 0,
    bestHours: [],
    bestDays: [],
    bestForEmotions: [],
    bestForBarriers: [],
    avoidForEmotions: [],
    avoidForBarriers: [],
    recommendationScore: 50, // Neutral inicial
    firstUsed: now,
    lastUsed: now,
    lastUpdated: now,
  };

  const id = await db.userTechniqueEffectiveness.add(newRecord as UserTechniqueEffectiveness);
  return { ...newRecord, id } as UserTechniqueEffectiveness;
}

/**
 * Actualiza las métricas de efectividad basándose en el historial
 */
export async function updateTechniqueEffectiveness(
  userId: string,
  technique: TCCTechnique
): Promise<UserTechniqueEffectiveness> {
  const effectiveness = await getOrCreateTechniqueEffectiveness(userId, technique);
  const records = await getTechniqueUsageHistory(userId, technique, { limit: 100 });

  if (records.length === 0) {
    return effectiveness;
  }

  // Calcular métricas de uso
  const timesUsed = records.length;
  const timesCompleted = records.filter(r => r.completed).length;
  const timesAbandoned = timesUsed - timesCompleted;

  // Calcular métricas de mood
  const moodChanges = records
    .filter(r => r.moodChange !== undefined)
    .map(r => r.moodChange!);

  const avgMoodImprovement = moodChanges.length > 0
    ? moodChanges.reduce((a, b) => a + b, 0) / moodChanges.length
    : 0;

  // Desviación estándar
  const moodImprovementStdDev = moodChanges.length > 1
    ? Math.sqrt(
        moodChanges.reduce((sum, val) => sum + Math.pow(val - avgMoodImprovement, 2), 0) /
        (moodChanges.length - 1)
      )
    : 0;

  // Rating promedio
  const ratings = records.filter(r => r.userRating).map(r => r.userRating!);
  const avgUserRating = ratings.length > 0
    ? ratings.reduce((a, b) => a + b, 0) / ratings.length
    : 0;

  // Encontrar mejores horas/días
  const completedRecords = records.filter(r => r.completed && r.moodChange && r.moodChange > 0);
  const bestHours = findBestContexts(completedRecords, 'hourOfDay');
  const bestDays = findBestContexts(completedRecords, 'dayOfWeek');

  // Encontrar mejores emociones/barreras
  const bestForEmotions = findBestEmotions(completedRecords);
  const bestForBarriers = findBestBarriers(completedRecords);

  // Encontrar contextos a evitar
  const failedRecords = records.filter(r => !r.completed || (r.moodChange && r.moodChange < 0));
  const avoidForEmotions = findBestEmotions(failedRecords);
  const avoidForBarriers = findBestBarriers(failedRecords);

  // Calcular score de recomendación (0-100)
  const completionRate = timesUsed > 0 ? timesCompleted / timesUsed : 0;
  const normalizedMoodImprovement = (avgMoodImprovement + 4) / 8; // -4 to +4 → 0 to 1
  const normalizedRating = avgUserRating > 0 ? (avgUserRating - 1) / 4 : 0.5; // 1-5 → 0-1

  const recommendationScore = Math.round(
    completionRate * 40 +
    normalizedMoodImprovement * 30 +
    normalizedRating * 30
  );

  // Actualizar registro
  const updatedEffectiveness: Partial<UserTechniqueEffectiveness> = {
    timesUsed,
    timesCompleted,
    timesAbandoned,
    avgMoodImprovement,
    moodImprovementStdDev,
    avgUserRating,
    bestHours,
    bestDays,
    bestForEmotions,
    bestForBarriers,
    avoidForEmotions,
    avoidForBarriers,
    recommendationScore,
    lastUsed: records[0]?.timestamp || new Date(),
    lastUpdated: new Date(),
  };

  await db.userTechniqueEffectiveness.update(effectiveness.id!, updatedEffectiveness);

  return { ...effectiveness, ...updatedEffectiveness };
}

/**
 * Obtiene las técnicas más efectivas para un usuario
 */
export async function getUserTopTechniques(
  userId: string,
  limit: number = 5
): Promise<UserTechniqueEffectiveness[]> {
  await validateUserId(userId);

  const allEffectiveness = await db.userTechniqueEffectiveness
    .where('userId')
    .equals(userId)
    .toArray();

  // Filtrar técnicas con suficiente uso (mínimo 3)
  const withEnoughUsage = allEffectiveness.filter(e => e.timesUsed >= 3);

  // Ordenar por score de recomendación
  withEnoughUsage.sort((a, b) => b.recommendationScore - a.recommendationScore);

  return withEnoughUsage.slice(0, limit);
}

/**
 * Obtiene la técnica recomendada para un contexto específico
 */
export async function getRecommendedTechnique(
  userId: string,
  context: {
    emotion?: ThoughtEmotion;
    barrier?: string;
    hourOfDay?: number;
    dayOfWeek?: number;
  }
): Promise<{ technique: TCCTechnique; confidence: number; reason: string } | null> {
  await validateUserId(userId);

  const allEffectiveness = await db.userTechniqueEffectiveness
    .where('userId')
    .equals(userId)
    .toArray();

  if (allEffectiveness.length === 0) {
    return null;
  }

  // Calcular score contextual para cada técnica
  const scoredTechniques = allEffectiveness.map(eff => {
    let contextScore = eff.recommendationScore;
    let reasons: string[] = [];

    // Bonus por emoción
    if (context.emotion && eff.bestForEmotions.includes(context.emotion)) {
      contextScore += 15;
      reasons.push(`funciona bien con ${context.emotion}`);
    }
    if (context.emotion && eff.avoidForEmotions.includes(context.emotion)) {
      contextScore -= 20;
    }

    // Bonus por barrera
    if (context.barrier && eff.bestForBarriers.includes(context.barrier)) {
      contextScore += 10;
      reasons.push(`efectiva para ${context.barrier}`);
    }
    if (context.barrier && eff.avoidForBarriers.includes(context.barrier)) {
      contextScore -= 15;
    }

    // Bonus por hora del día
    if (context.hourOfDay !== undefined && eff.bestHours.includes(context.hourOfDay)) {
      contextScore += 8;
      reasons.push('buen momento del día');
    }

    // Bonus por día de la semana
    if (context.dayOfWeek !== undefined && eff.bestDays.includes(context.dayOfWeek)) {
      contextScore += 5;
    }

    return {
      technique: eff.technique,
      score: contextScore,
      reasons,
    };
  });

  // Ordenar por score
  scoredTechniques.sort((a, b) => b.score - a.score);

  const best = scoredTechniques[0];
  if (!best) return null;

  return {
    technique: best.technique,
    confidence: Math.min(best.score / 100, 1),
    reason: best.reasons.length > 0
      ? `Según tu historial, ${best.reasons.join(' y ')}`
      : 'Basado en tu historial de efectividad',
  };
}

/**
 * Inicializa los perfiles de efectividad para todas las técnicas
 */
export async function initializeUserTechniqueEffectiveness(userId: string): Promise<void> {
  await validateUserId(userId);

  for (const technique of ALL_TECHNIQUES) {
    await getOrCreateTechniqueEffectiveness(userId, technique);
  }
}

// ============================================================================
// HELPERS
// ============================================================================

function findBestContexts(
  records: TechniqueUsageRecord[],
  field: 'hourOfDay' | 'dayOfWeek'
): number[] {
  const counts: Record<number, number> = {};

  for (const record of records) {
    const value = record[field];
    counts[value] = (counts[value] || 0) + 1;
  }

  // Ordenar por frecuencia y tomar top 3
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([key]) => parseInt(key));
}

function findBestEmotions(records: TechniqueUsageRecord[]): ThoughtEmotion[] {
  const counts: Record<string, number> = {};

  for (const record of records) {
    if (record.emotion) {
      counts[record.emotion] = (counts[record.emotion] || 0) + 1;
    }
  }

  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([emotion]) => emotion as ThoughtEmotion);
}

function findBestBarriers(records: TechniqueUsageRecord[]): string[] {
  const counts: Record<string, number> = {};

  for (const record of records) {
    if (record.barrier) {
      counts[record.barrier] = (counts[record.barrier] || 0) + 1;
    }
  }

  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([barrier]) => barrier);
}

// ============================================================================
// ESTADÍSTICAS
// ============================================================================

/**
 * Obtiene estadísticas generales de efectividad del usuario
 */
export async function getUserEffectivenessStats(userId: string): Promise<{
  totalTechniquesUsed: number;
  mostEffectiveTechnique: TCCTechnique | null;
  leastEffectiveTechnique: TCCTechnique | null;
  overallCompletionRate: number;
  overallMoodImprovement: number;
  totalPointsFromTechniques: number;
}> {
  await validateUserId(userId);

  const allEffectiveness = await db.userTechniqueEffectiveness
    .where('userId')
    .equals(userId)
    .toArray();

  const usedTechniques = allEffectiveness.filter(e => e.timesUsed > 0);

  if (usedTechniques.length === 0) {
    return {
      totalTechniquesUsed: 0,
      mostEffectiveTechnique: null,
      leastEffectiveTechnique: null,
      overallCompletionRate: 0,
      overallMoodImprovement: 0,
      totalPointsFromTechniques: 0,
    };
  }

  // Técnica más/menos efectiva
  const sorted = [...usedTechniques].sort((a, b) => b.recommendationScore - a.recommendationScore);
  const mostEffective = sorted[0];
  const leastEffective = sorted[sorted.length - 1];

  // Totales
  const totalUsed = usedTechniques.reduce((sum, e) => sum + e.timesUsed, 0);
  const totalCompleted = usedTechniques.reduce((sum, e) => sum + e.timesCompleted, 0);
  const overallCompletionRate = totalUsed > 0 ? totalCompleted / totalUsed : 0;

  // Mood improvement promedio ponderado
  const weightedMoodImprovement = usedTechniques.reduce(
    (sum, e) => sum + e.avgMoodImprovement * e.timesUsed,
    0
  );
  const overallMoodImprovement = totalUsed > 0 ? weightedMoodImprovement / totalUsed : 0;

  // Puntos totales
  const allRecords = await db.techniqueUsageRecords
    .where('userId')
    .equals(userId)
    .toArray();
  const totalPointsFromTechniques = allRecords.reduce((sum, r) => sum + r.pointsEarned, 0);

  return {
    totalTechniquesUsed: usedTechniques.length,
    mostEffectiveTechnique: mostEffective?.technique || null,
    leastEffectiveTechnique: leastEffective?.technique || null,
    overallCompletionRate,
    overallMoodImprovement,
    totalPointsFromTechniques,
  };
}
