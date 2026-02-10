/**
 * Operaciones de Base de Datos - Deep Functional Analysis
 *
 * Gestiona:
 * - Insights profundos del análisis funcional
 * - Historial de patrones para comparación temporal
 * - Predicciones de comportamiento
 * - Racha de autoconocimiento
 * - Auto-generación de Thought Records
 */

import {
  db,
  DeepAnalysisInsight,
  AnalysisPatternHistory,
  BehaviorPrediction,
  FunctionalAnalysis,
  ThoughtRecord,
  CognitivePattern,
  TimeSlot,
  BehaviorFunctionType,
  ReinforcementType,
} from '../database';
import { validateUserId } from './validators';

// ============================================================================
// CONSTANTES DE GAMIFICACIÓN
// ============================================================================

export const SELF_AWARENESS_POINTS = {
  completeDeepAnalysis: 25,
  identifyPattern: 10,
  breakStreak3Days: 30,
  breakStreak7Days: 75,
  breakStreak14Days: 150,
  breakStreak30Days: 300,
  accuratePrediction: 20,
  preventedBehavior: 40,
  linkedToThoughtRecord: 15,
  historicalInsight: 20,
};

// ============================================================================
// DEEP ANALYSIS INSIGHTS CRUD
// ============================================================================

/**
 * Guarda un nuevo insight de análisis profundo
 */
export async function saveDeepAnalysisInsight(
  insight: Omit<DeepAnalysisInsight, 'id'>
): Promise<number> {
  await validateUserId(insight.userId);

  // Agregar metadata temporal
  const now = new Date();
  const enrichedInsight: Omit<DeepAnalysisInsight, 'id'> = {
    ...insight,
    timestamp: insight.timestamp || now,
    hourOfDay: now.getHours(),
    dayOfWeek: now.getDay(),
    weekOfYear: getWeekOfYear(now),
  };

  const id = await db.deepAnalysisInsights.add(enrichedInsight as DeepAnalysisInsight);

  // Actualizar historial de patrones
  await updatePatternHistory(insight.userId, enrichedInsight);

  return id as number;
}

/**
 * Obtiene insights de un análisis funcional específico
 */
export async function getInsightsForAnalysis(
  functionalAnalysisId: number
): Promise<DeepAnalysisInsight | undefined> {
  return db.deepAnalysisInsights
    .where('functionalAnalysisId')
    .equals(functionalAnalysisId)
    .first();
}

/**
 * Obtiene todos los insights de un usuario
 */
export async function getUserDeepInsights(
  userId: string,
  options?: {
    limit?: number;
    startDate?: Date;
    endDate?: Date;
    behaviorFunction?: BehaviorFunctionType;
  }
): Promise<DeepAnalysisInsight[]> {
  await validateUserId(userId);

  let results = await db.deepAnalysisInsights
    .where('userId')
    .equals(userId)
    .reverse()
    .toArray();

  // Filtros
  if (options?.startDate) {
    results = results.filter(i => i.timestamp >= options.startDate!);
  }
  if (options?.endDate) {
    results = results.filter(i => i.timestamp <= options.endDate!);
  }
  if (options?.behaviorFunction) {
    results = results.filter(i => i.behaviorFunction === options.behaviorFunction);
  }
  if (options?.limit) {
    results = results.slice(0, options.limit);
  }

  return results;
}

// ============================================================================
// HISTORIAL DE PATRONES
// ============================================================================

/**
 * Obtiene o crea el historial de patrones de un usuario
 */
export async function getOrCreatePatternHistory(
  userId: string
): Promise<AnalysisPatternHistory> {
  await validateUserId(userId);

  let history = await db.analysisPatternHistory.get(userId);

  if (!history) {
    history = {
      userId,
      behaviorFunctionCounts: {
        escape_discomfort: 0,
        avoid_failure: 0,
        avoid_judgment: 0,
        maintain_control: 0,
        reduce_anxiety: 0,
        preserve_energy: 0,
        delay_decision: 0,
        seek_comfort: 0,
        protect_self_esteem: 0,
      },
      reinforcementTypeCounts: {
        positive_reinforcement: 0,
        negative_reinforcement: 0,
        automatic_positive: 0,
        automatic_negative: 0,
      },
      peakHours: [],
      peakDays: [],
      trendData: {
        avoidanceCount30Days: 0,
        avoidanceCountPrevious30Days: 0,
        avgCycleStrengthRecent: 0,
        avgCycleStrengthPrevious: 0,
      },
      selfAwarenessStreak: 0,
      longestSelfAwarenessStreak: 0,
      selfAwarenessPoints: 0,
      lastUpdated: new Date(),
    };
    await db.analysisPatternHistory.add(history);
  }

  return history;
}

/**
 * Actualiza el historial de patrones con un nuevo insight
 */
async function updatePatternHistory(
  userId: string,
  insight: Omit<DeepAnalysisInsight, 'id'>
): Promise<void> {
  const history = await getOrCreatePatternHistory(userId);

  // Actualizar contadores de función
  history.behaviorFunctionCounts[insight.behaviorFunction]++;

  // Actualizar contadores de refuerzo
  history.reinforcementTypeCounts[insight.reinforcementType]++;

  // Actualizar horas pico
  if (!history.peakHours.includes(insight.hourOfDay)) {
    history.peakHours.push(insight.hourOfDay);
    // Ordenar por frecuencia (simplificado: últimas 5 horas)
    history.peakHours = history.peakHours.slice(-5);
  }

  // Actualizar días pico
  if (!history.peakDays.includes(insight.dayOfWeek)) {
    history.peakDays.push(insight.dayOfWeek);
    history.peakDays = history.peakDays.slice(-3);
  }

  // Actualizar racha de autoconocimiento
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (history.lastAnalysisDate) {
    const lastDate = new Date(history.lastAnalysisDate);
    lastDate.setHours(0, 0, 0, 0);

    const diffDays = Math.floor((today.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      // Día consecutivo
      history.selfAwarenessStreak++;
    } else if (diffDays > 1) {
      // Se rompió la racha
      history.selfAwarenessStreak = 1;
    }
    // Si diffDays === 0, es el mismo día, no cambiamos la racha
  } else {
    history.selfAwarenessStreak = 1;
  }

  // Actualizar racha más larga
  if (history.selfAwarenessStreak > history.longestSelfAwarenessStreak) {
    history.longestSelfAwarenessStreak = history.selfAwarenessStreak;
  }

  // Dar puntos
  let pointsEarned = SELF_AWARENESS_POINTS.completeDeepAnalysis;

  // Bonus por racha
  if (history.selfAwarenessStreak === 3) {
    pointsEarned += SELF_AWARENESS_POINTS.breakStreak3Days;
  } else if (history.selfAwarenessStreak === 7) {
    pointsEarned += SELF_AWARENESS_POINTS.breakStreak7Days;
  } else if (history.selfAwarenessStreak === 14) {
    pointsEarned += SELF_AWARENESS_POINTS.breakStreak14Days;
  } else if (history.selfAwarenessStreak === 30) {
    pointsEarned += SELF_AWARENESS_POINTS.breakStreak30Days;
  }

  history.selfAwarenessPoints += pointsEarned;
  history.lastAnalysisDate = new Date();
  history.lastUpdated = new Date();

  await db.analysisPatternHistory.put(history);
}

// ============================================================================
// COMPARACIÓN HISTÓRICA
// ============================================================================

/**
 * Compara patrones entre dos períodos de tiempo
 */
export async function comparePatternPeriods(
  userId: string,
  daysRecent: number = 30,
  daysPrevious: number = 30
): Promise<{
  avoidanceChange: number;
  cycleStrengthChange: number;
  mostImprovedFunction: BehaviorFunctionType | null;
  mostWorsenedFunction: BehaviorFunctionType | null;
  insightMessage: string;
}> {
  await validateUserId(userId);

  const now = new Date();
  const recentStart = new Date(now.getTime() - daysRecent * 24 * 60 * 60 * 1000);
  const previousStart = new Date(recentStart.getTime() - daysPrevious * 24 * 60 * 60 * 1000);

  const recentInsights = await getUserDeepInsights(userId, {
    startDate: recentStart,
    endDate: now,
  });

  const previousInsights = await getUserDeepInsights(userId, {
    startDate: previousStart,
    endDate: recentStart,
  });

  // Contar evitación (escape_discomfort + avoid_*)
  const countAvoidance = (insights: DeepAnalysisInsight[]) =>
    insights.filter(i =>
      i.behaviorFunction.startsWith('avoid') ||
      i.behaviorFunction === 'escape_discomfort'
    ).length;

  const recentAvoidance = countAvoidance(recentInsights);
  const previousAvoidance = countAvoidance(previousInsights);

  // Calcular promedio de fuerza del ciclo
  const cycleStrengthMap = { weak: 1, moderate: 2, strong: 3, very_strong: 4 };
  const avgCycleStrength = (insights: DeepAnalysisInsight[]) => {
    if (insights.length === 0) return 0;
    return insights.reduce((sum, i) => sum + cycleStrengthMap[i.cycleStrength], 0) / insights.length;
  };

  const recentCycleStrength = avgCycleStrength(recentInsights);
  const previousCycleStrength = avgCycleStrength(previousInsights);

  // Comparar funciones de comportamiento
  const countByFunction = (insights: DeepAnalysisInsight[]) => {
    const counts: Partial<Record<BehaviorFunctionType, number>> = {};
    insights.forEach(i => {
      counts[i.behaviorFunction] = (counts[i.behaviorFunction] || 0) + 1;
    });
    return counts;
  };

  const recentCounts = countByFunction(recentInsights);
  const previousCounts = countByFunction(previousInsights);

  // Encontrar la más mejorada y la más empeorada
  let mostImprovedFunction: BehaviorFunctionType | null = null;
  let mostWorsenedFunction: BehaviorFunctionType | null = null;
  let maxImprovement = 0;
  let maxWorsening = 0;

  const allFunctions: BehaviorFunctionType[] = [
    'escape_discomfort', 'avoid_failure', 'avoid_judgment', 'maintain_control',
    'reduce_anxiety', 'preserve_energy', 'delay_decision', 'seek_comfort', 'protect_self_esteem'
  ];

  allFunctions.forEach(func => {
    const recent = recentCounts[func] || 0;
    const previous = previousCounts[func] || 0;
    const change = previous - recent; // Positivo = mejora (menos comportamientos)

    if (change > maxImprovement) {
      maxImprovement = change;
      mostImprovedFunction = func;
    }
    if (change < maxWorsening) {
      maxWorsening = change;
      mostWorsenedFunction = func;
    }
  });

  // Generar mensaje de insight
  let insightMessage = '';
  const avoidanceChange = previousAvoidance - recentAvoidance;

  if (recentInsights.length === 0 && previousInsights.length === 0) {
    insightMessage = 'Necesitas más análisis para ver tendencias. ¡Sigue explorando!';
  } else if (avoidanceChange > 0) {
    insightMessage = `¡Excelente! Tienes ${avoidanceChange} comportamientos de evitación menos que el mes pasado.`;
  } else if (avoidanceChange < 0) {
    insightMessage = `Los comportamientos de evitación aumentaron. Es momento de explorar qué está pasando.`;
  } else if (recentCycleStrength < previousCycleStrength) {
    insightMessage = 'Los ciclos de mantenimiento son más débiles. ¡Estás rompiendo patrones!';
  } else {
    insightMessage = 'Tu autoconocimiento está creciendo. Cada análisis es un paso adelante.';
  }

  return {
    avoidanceChange,
    cycleStrengthChange: previousCycleStrength - recentCycleStrength,
    mostImprovedFunction,
    mostWorsenedFunction,
    insightMessage,
  };
}

// ============================================================================
// PREDICCIONES
// ============================================================================

/**
 * Genera predicciones basadas en patrones históricos
 */
export async function generateBehaviorPredictions(
  userId: string
): Promise<BehaviorPrediction[]> {
  await validateUserId(userId);

  const insights = await getUserDeepInsights(userId, { limit: 50 });

  if (insights.length < 5) {
    return []; // Necesitamos al menos 5 análisis para predecir
  }

  const predictions: Omit<BehaviorPrediction, 'id'>[] = [];

  // Analizar patrones temporales
  const hourCounts: Record<number, number> = {};
  const dayCounts: Record<number, number> = {};
  const behaviorTypeCounts: Record<string, number> = {};

  insights.forEach(insight => {
    hourCounts[insight.hourOfDay] = (hourCounts[insight.hourOfDay] || 0) + 1;
    dayCounts[insight.dayOfWeek] = (dayCounts[insight.dayOfWeek] || 0) + 1;

    // Mapear función a tipo de comportamiento
    const behaviorType = functionToBehaviorType(insight.behaviorFunction);
    behaviorTypeCounts[behaviorType] = (behaviorTypeCounts[behaviorType] || 0) + 1;
  });

  // Encontrar hora y día más frecuentes
  const peakHour = Object.entries(hourCounts)
    .sort((a, b) => b[1] - a[1])[0];
  const peakDay = Object.entries(dayCounts)
    .sort((a, b) => b[1] - a[1])[0];
  const mostCommonBehavior = Object.entries(behaviorTypeCounts)
    .sort((a, b) => b[1] - a[1])[0];

  if (peakHour && peakDay && mostCommonBehavior) {
    const confidence = Math.min(90, (insights.length / 50) * 100);

    predictions.push({
      userId,
      createdAt: new Date(),
      predictedBehaviorType: mostCommonBehavior[0] as 'avoidance' | 'procrastination' | 'escape' | 'compulsion',
      predictedTimeSlot: hourToTimeSlot(parseInt(peakHour[0])),
      predictedDayOfWeek: parseInt(peakDay[0]),
      predictedTrigger: generateTriggerPrediction(insights),
      confidence,
      suggestedPrevention: generatePreventionSuggestion(mostCommonBehavior[0]),
    });
  }

  // Guardar predicciones
  for (const pred of predictions) {
    await db.behaviorPredictions.add(pred as BehaviorPrediction);
  }

  return predictions as BehaviorPrediction[];
}

/**
 * Valida una predicción con lo que realmente ocurrió
 */
export async function validatePrediction(
  predictionId: number,
  occurred: boolean,
  actualTimestamp?: Date
): Promise<void> {
  await db.behaviorPredictions.update(predictionId, {
    wasAccurate: occurred,
    actualOccurred: occurred,
    actualTimestamp: actualTimestamp || new Date(),
  });

  // Dar puntos si fue precisa
  if (occurred) {
    const prediction = await db.behaviorPredictions.get(predictionId);
    if (prediction) {
      const history = await getOrCreatePatternHistory(prediction.userId);
      history.selfAwarenessPoints += SELF_AWARENESS_POINTS.accuratePrediction;
      await db.analysisPatternHistory.put(history);
    }
  }
}

/**
 * Marca que se usó una prevención sugerida
 */
export async function markPreventionUsed(
  predictionId: number,
  wasEffective: boolean
): Promise<void> {
  await db.behaviorPredictions.update(predictionId, {
    preventionUsed: true,
    preventionEffective: wasEffective,
  });

  if (wasEffective) {
    const prediction = await db.behaviorPredictions.get(predictionId);
    if (prediction) {
      const history = await getOrCreatePatternHistory(prediction.userId);
      history.selfAwarenessPoints += SELF_AWARENESS_POINTS.preventedBehavior;
      await db.analysisPatternHistory.put(history);
    }
  }
}

// ============================================================================
// AUTO-GENERACIÓN DE THOUGHT RECORDS
// ============================================================================

/**
 * Genera automáticamente un ThoughtRecord desde un insight
 */
export async function autoGenerateThoughtRecord(
  insight: DeepAnalysisInsight,
  functionalAnalysis: FunctionalAnalysis
): Promise<number | null> {
  if (!insight.linkedCognitivePatterns || insight.linkedCognitivePatterns.length === 0) {
    return null;
  }

  // Tomar el patrón cognitivo más fuerte
  const strongestPattern = insight.linkedCognitivePatterns
    .sort((a, b) => b.strength - a.strength)[0];

  if (strongestPattern.strength < 50) {
    return null; // No es lo suficientemente fuerte
  }

  const thoughtRecord: Omit<ThoughtRecord, 'id'> = {
    userId: insight.userId,
    timestamp: new Date(),

    // PASO 1: LA ESCENA
    situation: functionalAnalysis.antecedent.situation,
    situationCategory: mapToSituationCategory(functionalAnalysis.behavior.type),

    // PASO 2: LA PISTA EMOCIONAL
    emotion: 'anxious', // Por defecto, podría mejorarse
    emotionIntensityBefore: functionalAnalysis.behavior.intensity * 2, // Escalar 1-5 a 1-10

    // PASO 3: EL SOSPECHOSO
    automaticThought: functionalAnalysis.antecedent.internalTrigger ||
      `Pensé que si hacía esto, ${functionalAnalysis.consequence.shortTerm.feeling}`,
    detectedPattern: strongestPattern.pattern,

    // PASO 4: LA INVESTIGACIÓN (pre-llenado parcialmente)
    investigation: {
      evidenceFor: `El alivio inmediato: ${functionalAnalysis.consequence.shortTerm.feeling}`,
      evidenceAgainst: insight.breakingPoints[0] || 'Explorar más',
    },

    // PASO 5: EL VEREDICTO (a completar por el usuario)
    adaptiveThought: '',
    emotionIntensityAfter: 0,

    // ESTADO INICIAL
    gardenStatus: 'weed',
    status: 'draft',
  };

  const thoughtRecordId = await db.thoughtRecords.add(thoughtRecord as ThoughtRecord);

  // Actualizar el insight con el ID del thought record
  if (insight.id) {
    await db.deepAnalysisInsights.update(insight.id, {
      autoGeneratedThoughtRecordId: thoughtRecordId as number,
    });
  }

  // Dar puntos
  const history = await getOrCreatePatternHistory(insight.userId);
  history.selfAwarenessPoints += SELF_AWARENESS_POINTS.linkedToThoughtRecord;
  await db.analysisPatternHistory.put(history);

  return thoughtRecordId as number;
}

// ============================================================================
// CALENDARIO / PATRONES TEMPORALES
// ============================================================================

/**
 * Obtiene patrones por hora del día
 */
export async function getHourlyPatterns(
  userId: string
): Promise<{ hour: number; count: number; dominantFunction: BehaviorFunctionType }[]> {
  const insights = await getUserDeepInsights(userId);

  const hourData: Record<number, { count: number; functions: Record<string, number> }> = {};

  insights.forEach(insight => {
    if (!hourData[insight.hourOfDay]) {
      hourData[insight.hourOfDay] = { count: 0, functions: {} };
    }
    hourData[insight.hourOfDay].count++;
    hourData[insight.hourOfDay].functions[insight.behaviorFunction] =
      (hourData[insight.hourOfDay].functions[insight.behaviorFunction] || 0) + 1;
  });

  return Object.entries(hourData)
    .map(([hour, data]) => {
      const dominantFunction = Object.entries(data.functions)
        .sort((a, b) => b[1] - a[1])[0]?.[0] as BehaviorFunctionType;

      return {
        hour: parseInt(hour),
        count: data.count,
        dominantFunction,
      };
    })
    .sort((a, b) => a.hour - b.hour);
}

/**
 * Obtiene patrones por día de la semana
 */
export async function getDailyPatterns(
  userId: string
): Promise<{ day: number; dayName: string; count: number; dominantFunction: BehaviorFunctionType }[]> {
  const insights = await getUserDeepInsights(userId);

  const dayNames = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const dayData: Record<number, { count: number; functions: Record<string, number> }> = {};

  insights.forEach(insight => {
    if (!dayData[insight.dayOfWeek]) {
      dayData[insight.dayOfWeek] = { count: 0, functions: {} };
    }
    dayData[insight.dayOfWeek].count++;
    dayData[insight.dayOfWeek].functions[insight.behaviorFunction] =
      (dayData[insight.dayOfWeek].functions[insight.behaviorFunction] || 0) + 1;
  });

  return Object.entries(dayData)
    .map(([day, data]) => {
      const dominantFunction = Object.entries(data.functions)
        .sort((a, b) => b[1] - a[1])[0]?.[0] as BehaviorFunctionType;

      return {
        day: parseInt(day),
        dayName: dayNames[parseInt(day)],
        count: data.count,
        dominantFunction,
      };
    })
    .sort((a, b) => a.day - b.day);
}

// ============================================================================
// UTILIDADES INTERNAS
// ============================================================================

function getWeekOfYear(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 1);
  const diff = date.getTime() - start.getTime();
  const oneWeek = 7 * 24 * 60 * 60 * 1000;
  return Math.ceil(diff / oneWeek);
}

function hourToTimeSlot(hour: number): TimeSlot {
  if (hour >= 5 && hour < 8) return 'early_morning';
  if (hour >= 8 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 14) return 'midday';
  if (hour >= 14 && hour < 18) return 'afternoon';
  if (hour >= 18 && hour < 21) return 'evening';
  return 'night';
}

function functionToBehaviorType(func: BehaviorFunctionType): 'avoidance' | 'procrastination' | 'escape' | 'compulsion' {
  if (func.startsWith('avoid') || func === 'escape_discomfort') return 'avoidance';
  if (func === 'delay_decision' || func === 'preserve_energy') return 'procrastination';
  if (func === 'reduce_anxiety' || func === 'seek_comfort') return 'escape';
  return 'compulsion';
}

function generateTriggerPrediction(insights: DeepAnalysisInsight[]): string {
  // Analizar los breaking points más comunes
  const triggers: Record<string, number> = {};
  insights.forEach(i => {
    i.breakingPoints.forEach(bp => {
      triggers[bp] = (triggers[bp] || 0) + 1;
    });
  });

  const mostCommon = Object.entries(triggers)
    .sort((a, b) => b[1] - a[1])[0];

  return mostCommon ? `Relacionado con: ${mostCommon[0]}` : 'Patrón en análisis';
}

function generatePreventionSuggestion(behaviorType: string): string {
  const suggestions: Record<string, string> = {
    avoidance: 'Prepara una micro-tarea de 2 minutos como alternativa',
    procrastination: 'Usa la técnica "solo 5 minutos" al detectar el impulso',
    escape: 'Practica respiración 4-7-8 antes de decidir salir',
    compulsion: 'Espera 10 minutos antes de actuar - el impulso suele pasar',
  };
  return suggestions[behaviorType] || 'Pausa y reflexiona antes de actuar';
}

function mapToSituationCategory(behaviorType: string): 'task_avoidance' | 'mess_overwhelm' | 'comparison' | 'time_pressure' | 'perfectionism' | 'failure' | 'social' | 'self_criticism' | 'other' {
  const mapping: Record<string, 'task_avoidance' | 'mess_overwhelm' | 'comparison' | 'time_pressure' | 'perfectionism' | 'failure' | 'social' | 'self_criticism' | 'other'> = {
    avoidance: 'task_avoidance',
    procrastination: 'task_avoidance',
    escape: 'mess_overwhelm',
    compulsion: 'self_criticism',
    other: 'other',
  };
  return mapping[behaviorType] || 'other';
}
