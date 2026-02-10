/**
 * Operaciones de Base de Datos - Análisis Funcional (ABC)
 *
 * El Análisis Funcional es una técnica TCC para entender:
 * - Antecedente (A): ¿Qué disparó el comportamiento?
 * - Comportamiento (B): ¿Cuál fue la conducta?
 * - Consecuencia (C): ¿Qué pasó después?
 *
 * Esto ayuda a identificar patrones y desarrollar estrategias de cambio.
 */

import { db, FunctionalAnalysis, TCCTechnique, TimeSlot } from '../database';
import { validateUserId } from './validators';

// ============================================================================
// TIPOS DE COMPORTAMIENTO
// ============================================================================

export const BEHAVIOR_TYPES = {
  avoidance: {
    id: 'avoidance',
    name: 'Evitación',
    description: 'Evitar algo que causa malestar',
    emoji: '🙈',
  },
  procrastination: {
    id: 'procrastination',
    name: 'Procrastinación',
    description: 'Postergar algo para después',
    emoji: '⏰',
  },
  escape: {
    id: 'escape',
    name: 'Escape',
    description: 'Salir de una situación incómoda',
    emoji: '🏃',
  },
  compulsion: {
    id: 'compulsion',
    name: 'Compulsión',
    description: 'Repetir un comportamiento de forma automática',
    emoji: '🔄',
  },
  other: {
    id: 'other',
    name: 'Otro',
    description: 'Otro tipo de comportamiento',
    emoji: '❓',
  },
} as const;

export type BehaviorType = keyof typeof BEHAVIOR_TYPES;

// ============================================================================
// OPERACIONES CRUD
// ============================================================================

/**
 * Crea un nuevo análisis funcional
 */
export async function createFunctionalAnalysis(
  analysis: Omit<FunctionalAnalysis, 'id'>
): Promise<number> {
  await validateUserId(analysis.userId);

  const id = await db.functionalAnalysis.add({
    ...analysis,
    timestamp: analysis.timestamp || new Date(),
  });

  return id as number;
}

/**
 * Obtiene un análisis funcional por ID
 */
export async function getFunctionalAnalysis(
  id: number
): Promise<FunctionalAnalysis | undefined> {
  return db.functionalAnalysis.get(id);
}

/**
 * Obtiene todos los análisis de un usuario
 */
export async function getUserFunctionalAnalyses(
  userId: string,
  options?: {
    limit?: number;
    startDate?: Date;
    endDate?: Date;
    behaviorType?: BehaviorType;
  }
): Promise<FunctionalAnalysis[]> {
  await validateUserId(userId);

  let query = db.functionalAnalysis
    .where('userId')
    .equals(userId);

  let results = await query.reverse().toArray();

  // Filtrar por fecha
  if (options?.startDate) {
    results = results.filter((a: FunctionalAnalysis) => a.timestamp >= options.startDate!);
  }
  if (options?.endDate) {
    results = results.filter((a: FunctionalAnalysis) => a.timestamp <= options.endDate!);
  }

  // Filtrar por tipo de comportamiento
  if (options?.behaviorType) {
    results = results.filter((a: FunctionalAnalysis) => a.behavior.type === options.behaviorType);
  }

  // Limitar resultados
  if (options?.limit) {
    results = results.slice(0, options.limit);
  }

  return results;
}

/**
 * Actualiza un análisis funcional existente
 */
export async function updateFunctionalAnalysis(
  id: number,
  updates: Partial<Omit<FunctionalAnalysis, 'id' | 'userId'>>
): Promise<void> {
  await db.functionalAnalysis.update(id, updates);
}

/**
 * Elimina un análisis funcional
 */
export async function deleteFunctionalAnalysis(id: number): Promise<void> {
  await db.functionalAnalysis.delete(id);
}

// ============================================================================
// ANÁLISIS DE PATRONES
// ============================================================================

/**
 * Obtiene insights de patrones recurrentes del usuario
 */
export async function getUserPatternInsights(
  userId: string,
  daysToAnalyze: number = 30
): Promise<{
  mostCommonBehavior: { type: BehaviorType; count: number } | null;
  cycleDetected: boolean;
  recommendations: string[];
}> {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - daysToAnalyze);

  const analyses = await getUserFunctionalAnalyses(userId, { startDate });

  if (analyses.length === 0) {
    return {
      mostCommonBehavior: null,
      cycleDetected: false,
      recommendations: ['Registra más análisis para descubrir tus patrones'],
    };
  }

  // Contar comportamientos
  const behaviorCounts: Record<string, number> = {};
  analyses.forEach((a: FunctionalAnalysis) => {
    behaviorCounts[a.behavior.type] =
      (behaviorCounts[a.behavior.type] || 0) + 1;
  });

  const mostCommonBehavior = Object.entries(behaviorCounts)
    .sort((a, b) => b[1] - a[1])[0];

  // Detectar ciclo (mismo patrón 3+ veces)
  const cycleDetected = mostCommonBehavior && mostCommonBehavior[1] >= 3;

  // Generar recomendaciones
  const recommendations: string[] = [];

  if (mostCommonBehavior) {
    const behaviorInfo = BEHAVIOR_TYPES[mostCommonBehavior[0] as BehaviorType];
    recommendations.push(
      `Tiendes a responder con ${behaviorInfo.name.toLowerCase()}. ` +
      `¿Qué pequeño cambio podrías hacer?`
    );
  }

  if (cycleDetected) {
    recommendations.push(
      `Se detectó un patrón repetitivo. Romper ciclos requiere ` +
      `interrumpir en el punto más fácil: antes de empezar.`
    );
  }

  return {
    mostCommonBehavior: mostCommonBehavior
      ? { type: mostCommonBehavior[0] as BehaviorType, count: mostCommonBehavior[1] }
      : null,
    cycleDetected,
    recommendations,
  };
}

// ============================================================================
// ESTADÍSTICAS
// ============================================================================

/**
 * Obtiene estadísticas generales de los análisis del usuario
 */
export async function getFunctionalAnalysisStats(
  userId: string
): Promise<{
  totalAnalyses: number;
  mostFrequentBehavior: BehaviorType | null;
}> {
  const analyses = await getUserFunctionalAnalyses(userId);

  if (analyses.length === 0) {
    return {
      totalAnalyses: 0,
      mostFrequentBehavior: null,
    };
  }

  // Contar comportamientos
  const behaviorCounts: Record<string, number> = {};
  analyses.forEach((a: FunctionalAnalysis) => {
    behaviorCounts[a.behavior.type] =
      (behaviorCounts[a.behavior.type] || 0) + 1;
  });

  const mostFrequentBehavior = Object.entries(behaviorCounts)
    .sort((a, b) => b[1] - a[1])[0]?.[0] as BehaviorType || null;

  return {
    totalAnalyses: analyses.length,
    mostFrequentBehavior,
  };
}

/**
 * Sugiere técnicas basadas en el análisis
 */
export function suggestTechniquesFromAnalysis(
  analysis: FunctionalAnalysis
): { technique: TCCTechnique; reason: string }[] {
  const suggestions: { technique: TCCTechnique; reason: string }[] = [];

  // Sugerencias por tipo de comportamiento
  const behaviorSuggestions: Record<BehaviorType, { technique: TCCTechnique; reason: string }[]> = {
    avoidance: [
      { technique: 'gradual_exposure', reason: 'Para enfrentar lo que evitas paso a paso' },
      { technique: 'micro_tasks', reason: 'Empezar con algo muy pequeño' },
    ],
    procrastination: [
      { technique: 'behavioral_activation', reason: 'La acción genera motivación' },
      { technique: 'micro_tasks', reason: 'Un paso diminuto para empezar' },
    ],
    escape: [
      { technique: 'gradual_exposure', reason: 'Enfrentar gradualmente la situación' },
      { technique: 'relaxation', reason: 'Calmar la ansiedad' },
    ],
    compulsion: [
      { technique: 'cognitive_restructuring', reason: 'Investigar esos pensamientos' },
      { technique: 'relaxation', reason: 'Reducir la urgencia' },
    ],
    other: [
      { technique: 'functional_analysis', reason: 'Continuar investigando el patrón' },
    ],
  };

  const behaviorType = analysis.behavior.type as BehaviorType;
  if (behaviorSuggestions[behaviorType]) {
    suggestions.push(...behaviorSuggestions[behaviorType]);
  }

  return suggestions.slice(0, 3);
}
