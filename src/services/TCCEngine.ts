/**
 * TCC Engine - Motor Central de Intervenciones
 *
 * Este servicio analiza el contexto del usuario y sugiere automáticamente
 * la técnica TCC más apropiada basándose en:
 * - Estado emocional actual
 * - Barreras detectadas
 * - Historial de efectividad
 * - Momento del día
 * - Patrones de comportamiento
 *
 * Principio TCC: "La técnica correcta en el momento correcto"
 */

import {
  db,
  TCCTechnique,
  BarrierCategory,
  UnifiedBarrier,
  MoodLevel,
  EnergyLevel,
  RouteType,
  TimeSlot,
  TIME_SLOT_RANGES,
  TCCInterventionLog,
  TCCEffectivenessProfile,
  CognitivePattern,
  ThoughtEmotion,
} from '../db/database';

import {
  EMOTION_TECHNIQUE_MAP,
  calculateTechniqueScoreForEmotion,
  getApproachStyleBonus,
  inferEmotionFromMood,
  getValidationMessageForEmotion,
  type EmotionTechniqueMapping,
  type ApproachStyle,
} from './EmotionTechniqueMapping';

import {
  getCurrentTimeRecommendations,
  checkCurrentTimeWarnings,
  type TemporalContext,
} from './TemporalPatternAnalysis';

import {
  BEHAVIOR_FUNCTION_INFO,
  type BehaviorFunction,
} from './DeepFunctionalAnalysis';

// ============================================================================
// BARRERAS UNIFICADAS - Base de conocimiento
// ============================================================================

export const UNIFIED_BARRIERS: Record<string, UnifiedBarrier> = {
  // === BARRERAS COGNITIVAS ===
  all_or_nothing: {
    id: 'all_or_nothing',
    category: 'cognitive',
    name: 'Pensamiento Todo o Nada',
    description: 'Ves las cosas en blanco y negro, sin matices',
    indicators: ['perfecto', 'nunca', 'siempre', 'todo', 'nada', 'completamente'],
    recommendedTechniques: ['cognitive_restructuring', 'gradual_exposure', 'micro_tasks'],
    detectionQuestions: ['¿Sientes que si no lo haces perfecto, no vale la pena?'],
    validationMessages: ['Es normal querer hacer las cosas bien. El progreso también cuenta.'],
    emoji: '⚫⚪',
    color: 'purple',
  },
  catastrophizing: {
    id: 'catastrophizing',
    category: 'cognitive',
    name: 'Catastrofización',
    description: 'Imaginas el peor escenario posible',
    indicators: ['desastre', 'terrible', 'horrible', 'no puedo', 'imposible'],
    recommendedTechniques: ['cognitive_restructuring', 'functional_analysis', 'problem_solving'],
    detectionQuestions: ['¿Estás imaginando que todo saldrá muy mal?'],
    validationMessages: ['Los pensamientos catastróficos son molestos pero no predicen el futuro.'],
    emoji: '🌋',
    color: 'red',
  },
  should_statements: {
    id: 'should_statements',
    category: 'cognitive',
    name: 'Autoexigencia Rígida',
    description: 'Te impones reglas muy estrictas',
    indicators: ['debería', 'tendría que', 'debo', 'tengo que', 'no debería'],
    recommendedTechniques: ['cognitive_restructuring', 'self_compassion', 'behavioral_activation'],
    detectionQuestions: ['¿Te estás exigiendo más de lo razonable?'],
    validationMessages: ['Ser amable contigo mismo no es debilidad, es sabiduría.'],
    emoji: '📏',
    color: 'orange',
  },

  // === BARRERAS EMOCIONALES ===
  anxiety: {
    id: 'anxiety',
    category: 'emotional',
    name: 'Ansiedad',
    description: 'Sientes nerviosismo o preocupación intensa',
    indicators: ['nervioso', 'preocupado', 'ansioso', 'agobiado', 'inquieto'],
    recommendedTechniques: ['gradual_exposure', 'relaxation', 'micro_tasks', 'behavioral_activation'],
    detectionQuestions: ['¿Sientes tensión o nerviosismo al pensar en la tarea?'],
    validationMessages: ['La ansiedad es incómoda pero no peligrosa. Puedes actuar con ella presente.'],
    emoji: '😰',
    color: 'yellow',
  },
  guilt: {
    id: 'guilt',
    category: 'emotional',
    name: 'Culpa',
    description: 'Te sientes mal por no haber hecho algo',
    indicators: ['culpable', 'mal', 'debí', 'no hice', 'fallé'],
    recommendedTechniques: ['self_compassion', 'cognitive_restructuring', 'behavioral_activation'],
    detectionQuestions: ['¿Te sientes culpable por cosas pendientes?'],
    validationMessages: ['La culpa te dice que algo te importa. Ahora puedes elegir qué hacer.'],
    emoji: '😔',
    color: 'blue',
  },
  overwhelm: {
    id: 'overwhelm',
    category: 'emotional',
    name: 'Abrumamiento',
    description: 'Sientes que es demasiado',
    indicators: ['demasiado', 'abrumado', 'no puedo', 'mucho', 'caos'],
    recommendedTechniques: ['micro_tasks', 'activity_scheduling', 'problem_solving', 'gradual_exposure'],
    detectionQuestions: ['¿Sientes que hay demasiado por hacer?'],
    validationMessages: ['Cuando todo parece mucho, una sola cosa pequeña es suficiente.'],
    emoji: '🌊',
    color: 'blue',
  },
  frustration: {
    id: 'frustration',
    category: 'emotional',
    name: 'Frustración',
    description: 'Sientes irritación o enojo',
    indicators: ['frustrado', 'enojado', 'molesto', 'harto', 'cansado de'],
    recommendedTechniques: ['behavioral_activation', 'problem_solving', 'relaxation'],
    detectionQuestions: ['¿Te sientes frustrado con la situación?'],
    validationMessages: ['La frustración es energía. Vamos a usarla a tu favor.'],
    emoji: '😤',
    color: 'orange',
  },

  // === BARRERAS CONDUCTUALES ===
  avoidance: {
    id: 'avoidance',
    category: 'behavioral',
    name: 'Evitación',
    description: 'Tiendes a evitar o postergar',
    indicators: ['después', 'luego', 'mañana', 'no ahora', 'evito'],
    recommendedTechniques: ['behavioral_activation', 'gradual_exposure', 'functional_analysis'],
    detectionQuestions: ['¿Has estado evitando esta tarea?'],
    validationMessages: ['Evitar es humano. Dar un pequeño paso rompe el ciclo.'],
    emoji: '🙈',
    color: 'gray',
  },
  procrastination: {
    id: 'procrastination',
    category: 'behavioral',
    name: 'Procrastinación',
    description: 'Postergas a pesar de querer hacerlo',
    indicators: ['procrastino', 'postergando', 'debería haber', 'llevo días'],
    recommendedTechniques: ['behavioral_activation', 'micro_tasks', 'momentum_building', 'activity_scheduling'],
    detectionQuestions: ['¿Llevas tiempo postergando esto?'],
    validationMessages: ['La procrastinación no es pereza, es una forma de manejar emociones difíciles.'],
    emoji: '⏰',
    color: 'orange',
  },
  perfectionism_paralysis: {
    id: 'perfectionism_paralysis',
    category: 'behavioral',
    name: 'Parálisis por Perfeccionismo',
    description: 'No empiezas porque no puedes hacerlo perfecto',
    indicators: ['perfecto', 'bien', 'correcto', 'como debe ser'],
    recommendedTechniques: ['micro_tasks', 'gradual_exposure', 'cognitive_restructuring'],
    detectionQuestions: ['¿No empiezas porque no puedes hacerlo perfecto?'],
    validationMessages: ['Hecho es mejor que perfecto. Siempre puedes mejorar después.'],
    emoji: '✨',
    color: 'purple',
  },

  // === BARRERAS FÍSICAS/ENERGÉTICAS ===
  low_energy: {
    id: 'low_energy',
    category: 'physical',
    name: 'Baja Energía',
    description: 'Te sientes sin fuerzas físicas',
    indicators: ['cansado', 'agotado', 'sin energía', 'exhausto'],
    recommendedTechniques: ['micro_tasks', 'activity_scheduling', 'self_compassion'],
    detectionQuestions: ['¿Tu cuerpo se siente cansado?'],
    validationMessages: ['Tu cuerpo necesita respeto. Una micro-tarea es suficiente hoy.'],
    emoji: '🔋',
    color: 'gray',
  },
  decision_fatigue: {
    id: 'decision_fatigue',
    category: 'physical',
    name: 'Fatiga de Decisiones',
    description: 'Estás agotado de tomar decisiones',
    indicators: ['no sé qué', 'no puedo decidir', 'cualquier cosa'],
    recommendedTechniques: ['activity_scheduling', 'micro_tasks', 'momentum_building'],
    detectionQuestions: ['¿Te cuesta decidir qué hacer primero?'],
    validationMessages: ['Cuando decidir es difícil, te daré opciones claras.'],
    emoji: '🤯',
    color: 'purple',
  },

  // === BARRERAS AMBIENTALES ===
  messy_environment: {
    id: 'messy_environment',
    category: 'environmental',
    name: 'Entorno Desordenado',
    description: 'El desorden te paraliza',
    indicators: ['caos', 'desorden', 'no sé por dónde', 'todo está'],
    recommendedTechniques: ['gradual_exposure', 'micro_tasks', 'momentum_building'],
    detectionQuestions: ['¿El desorden te abruma visualmente?'],
    validationMessages: ['El desorden no se creó en un día y no tiene que irse en uno.'],
    emoji: '🌪️',
    color: 'brown',
  },
  lack_of_time: {
    id: 'lack_of_time',
    category: 'environmental',
    name: 'Falta de Tiempo',
    description: 'Sientes que no tienes tiempo',
    indicators: ['no tengo tiempo', 'estoy ocupado', 'no me da'],
    recommendedTechniques: ['micro_tasks', 'activity_scheduling', 'problem_solving'],
    detectionQuestions: ['¿Sientes que no tienes tiempo suficiente?'],
    validationMessages: ['5 minutos es tiempo. Empecemos por ahí.'],
    emoji: '⌛',
    color: 'blue',
  },
};

// ============================================================================
// TÉCNICAS TCC - Información y configuración
// ============================================================================

export const TCC_TECHNIQUES_INFO: Record<TCCTechnique, {
  name: string;
  description: string;
  emoji: string;
  durationMinutes: number;
  bestFor: BarrierCategory[];
  requiresHighEnergy: boolean;
  route: string;  // Ruta en la app
}> = {
  behavioral_activation: {
    name: 'Activación Conductual',
    description: 'La acción genera motivación, no al revés',
    emoji: '🚀',
    durationMinutes: 5,
    bestFor: ['emotional', 'behavioral'],
    requiresHighEnergy: false,
    route: '/task/execute',
  },
  gradual_exposure: {
    name: 'Exposición Gradual',
    description: 'Enfrentar gradualmente lo que evitas',
    emoji: '🪜',
    durationMinutes: 10,
    bestFor: ['emotional', 'behavioral', 'environmental'],
    requiresHighEnergy: false,
    route: '/workshop/exposure',
  },
  cognitive_restructuring: {
    name: 'Detective de Pensamientos',
    description: 'Investigar y transformar pensamientos negativos',
    emoji: '🔍',
    durationMinutes: 10,
    bestFor: ['cognitive'],
    requiresHighEnergy: false,
    route: '/library/detective',
  },
  activity_scheduling: {
    name: 'Planificar Actividades',
    description: 'Organizar el día reduce la carga mental',
    emoji: '📅',
    durationMinutes: 5,
    bestFor: ['behavioral', 'environmental', 'physical'],
    requiresHighEnergy: false,
    route: '/workshop/schedule',
  },
  functional_analysis: {
    name: 'Análisis ABC',
    description: 'Entender qué dispara y mantiene el comportamiento',
    emoji: '🔬',
    durationMinutes: 8,
    bestFor: ['behavioral', 'cognitive'],
    requiresHighEnergy: false,
    route: '/library/analysis',
  },
  micro_tasks: {
    name: 'Micro-Tareas',
    description: 'Tareas de 2-5 minutos para crear momentum',
    emoji: '✨',
    durationMinutes: 3,
    bestFor: ['emotional', 'behavioral', 'physical'],
    requiresHighEnergy: false,
    route: '/task/execute',
  },
  momentum_building: {
    name: 'Construir Momentum',
    description: 'Empezar con lo más fácil',
    emoji: '🎯',
    durationMinutes: 5,
    bestFor: ['behavioral', 'physical'],
    requiresHighEnergy: false,
    route: '/task/execute',
  },
  self_compassion: {
    name: 'Auto-Compasión',
    description: 'Tratarte con la amabilidad que darías a un amigo',
    emoji: '💚',
    durationMinutes: 3,
    bestFor: ['emotional', 'cognitive'],
    requiresHighEnergy: false,
    route: '/library/self-compassion',
  },
  problem_solving: {
    name: 'Resolución de Problemas',
    description: 'Dividir el problema en pasos manejables',
    emoji: '🧩',
    durationMinutes: 10,
    bestFor: ['environmental', 'behavioral'],
    requiresHighEnergy: true,
    route: '/workshop/problem-solving',
  },
  relaxation: {
    name: 'Técnicas de Relajación',
    description: 'Calmar el cuerpo para calmar la mente',
    emoji: '🧘',
    durationMinutes: 5,
    bestFor: ['emotional', 'physical'],
    requiresHighEnergy: false,
    route: '/relax',
  },
};

// ============================================================================
// CONTEXTO DE USUARIO
// ============================================================================

export interface UserContext {
  userId: string;
  currentMood: MoodLevel;
  currentEnergy: EnergyLevel;
  currentRoute: RouteType;
  timeOfDay: TimeSlot;
  detectedBarriers: string[];
  recentThought?: string;
  recentPatterns?: CognitivePattern[];
  availableMinutes?: number;
  // Nuevo: emoción explícita del usuario (si fue seleccionada)
  currentEmotion?: ThoughtEmotion;
}

// ============================================================================
// RESULTADO DE INTERVENCIÓN SUGERIDA
// ============================================================================

export interface InterventionSuggestion {
  technique: TCCTechnique;
  confidence: number;  // 0-1
  reason: string;
  barrier?: UnifiedBarrier;
  alternativeTechniques: TCCTechnique[];
  estimatedDuration: number;
  route: string;
  validationMessage: string;

  // NUEVO: Información temporal
  temporalWarnings?: Array<{ issue: string; suggestion: string }>;
  temporalInsight?: string;
}

// ============================================================================
// SISTEMA DE SCORING NORMALIZADO (MEJORA #2)
// ============================================================================

/**
 * Configuración de pesos para el sistema de scoring normalizado.
 * Todos los factores se normalizan a 0-10 antes de aplicar pesos.
 *
 * Total de pesos debe sumar 100%.
 */
export const SCORING_WEIGHTS = {
  /** Peso de las barreras detectadas */
  barriers: 0.35,        // 35% - Las barreras son el factor más importante

  /** Peso del mapeo emocional */
  emotion: 0.25,         // 25% - La emoción guía el enfoque

  /** Peso del estilo de aproximación */
  approachStyle: 0.10,   // 10% - Estilo complementario

  /** Peso del contexto (energía, tiempo disponible) */
  context: 0.10,         // 10% - Factores situacionales

  /** Peso del historial de efectividad del usuario */
  historical: 0.12,      // 12% - Lo que ha funcionado antes

  /** Peso de las recomendaciones temporales */
  temporal: 0.08,        // 8% - Patrones por hora/día
} as const;

// Verificación en tiempo de compilación: los pesos deben sumar 1.0
const _totalWeight: 1.0 = (
  SCORING_WEIGHTS.barriers +
  SCORING_WEIGHTS.emotion +
  SCORING_WEIGHTS.approachStyle +
  SCORING_WEIGHTS.context +
  SCORING_WEIGHTS.historical +
  SCORING_WEIGHTS.temporal
) as 1.0;

/**
 * Resultado del cálculo de score normalizado
 */
interface NormalizedScoreResult {
  /** Score final (0-10) */
  finalScore: number;

  /** Desglose de cada componente (0-10) */
  components: {
    barriers: number;
    emotion: number;
    approachStyle: number;
    context: number;
    historical: number;
    temporal: number;
  };

  /** Contribución ponderada de cada componente */
  weightedContributions: {
    barriers: number;
    emotion: number;
    approachStyle: number;
    context: number;
    historical: number;
    temporal: number;
  };
}

/**
 * Calcula el score normalizado (0-10) para barreras
 */
function calculateBarrierScore(
  technique: TCCTechnique,
  barriers: UnifiedBarrier[]
): number {
  if (barriers.length === 0) return 5; // Neutral si no hay barreras

  let totalScore = 0;
  let maxPossibleScore = barriers.length * 10;

  for (const barrier of barriers) {
    const position = barrier.recommendedTechniques.indexOf(technique);
    if (position !== -1) {
      // Primera posición = 10, segunda = 8, tercera = 6, cuarta = 4, quinta+ = 2
      const positionScore = Math.max(10 - position * 2, 2);
      totalScore += positionScore;
    }
    // Si no está en las recomendaciones, suma 0
  }

  // Normalizar a 0-10
  return (totalScore / maxPossibleScore) * 10;
}

/**
 * Calcula el score normalizado (0-10) para emoción
 */
function calculateEmotionScore(
  technique: TCCTechnique,
  emotionMapping: EmotionTechniqueMapping | null
): number {
  if (!emotionMapping) return 5; // Neutral si no hay emoción

  // Técnica primaria: 10
  if (emotionMapping.primaryTechniques.includes(technique)) {
    return 10;
  }

  // Técnica secundaria: 6
  if (emotionMapping.secondaryTechniques.includes(technique)) {
    return 6;
  }

  // Técnica a evitar: 0
  if (emotionMapping.avoidTechniques.includes(technique)) {
    return 0;
  }

  // Técnica neutral: 4
  return 4;
}

/**
 * Calcula el score normalizado (0-10) para estilo de aproximación
 */
function calculateApproachStyleScore(
  technique: TCCTechnique,
  approachStyle: ApproachStyle | null
): number {
  if (!approachStyle) return 5; // Neutral

  const bonus = getApproachStyleBonus(technique, approachStyle);

  // El bonus original va de -4 a +5
  // Normalizamos: -4 → 0, 0 → 5.5, +5 → 10
  return Math.max(0, Math.min(10, 5.5 + bonus));
}

/**
 * Calcula el score normalizado (0-10) para contexto
 */
function calculateContextScore(
  technique: TCCTechnique,
  context: UserContext
): number {
  let score = 5; // Base neutral

  const info = TCC_TECHNIQUES_INFO[technique];

  // Factor energía (-2 a +2)
  if (info.requiresHighEnergy) {
    if (context.currentEnergy === 'very_low') score -= 2;
    else if (context.currentEnergy === 'low') score -= 1.5;
    else if (context.currentEnergy === 'high') score += 1;
    else if (context.currentEnergy === 'very_high') score += 2;
  }

  // Factor tiempo disponible (-1 a +1.5)
  if (context.availableMinutes !== undefined) {
    if (info.durationMinutes <= context.availableMinutes) {
      // Bonus si la técnica cabe en el tiempo disponible
      score += 1.5;
    } else {
      // Penalización si no cabe
      score -= 1;
    }
  }

  // Factor momento del día (-0.5 a +1.5)
  if (context.timeOfDay === 'night' || context.timeOfDay === 'early_morning') {
    if (technique === 'relaxation' || technique === 'self_compassion') {
      score += 1.5;
    } else if (info.requiresHighEnergy) {
      score -= 0.5;
    }
  }

  // Factor estado de ánimo (-0.5 a +1)
  if (context.currentMood === 'very_bad' || context.currentMood === 'bad') {
    if (technique === 'micro_tasks' || technique === 'self_compassion') {
      score += 1;
    } else if (info.requiresHighEnergy) {
      score -= 0.5;
    }
  }

  // Clamp a 0-10
  return Math.max(0, Math.min(10, score));
}

/**
 * Calcula el score normalizado (0-10) para historial
 */
function calculateHistoricalScore(
  technique: TCCTechnique,
  profile: TCCEffectivenessProfile | null
): number {
  if (!profile) return 5; // Neutral si no hay historial

  const techStats = profile.techniqueEffectiveness[technique];
  if (!techStats || techStats.timesUsed === 0) return 5; // Neutral

  // avgEffectivenessRating es 1-5, normalizamos a 0-10
  // También consideramos completion rate
  const effectivenessNormalized = (techStats.avgEffectivenessRating - 1) * 2.5; // 1-5 → 0-10
  const completionRate = techStats.timesUsed > 0
    ? techStats.timesCompleted / techStats.timesUsed
    : 0;

  // Combinar efectividad y completion rate
  return effectivenessNormalized * 0.7 + completionRate * 10 * 0.3;
}

/**
 * Calcula el score normalizado (0-10) para temporal
 */
function calculateTemporalScore(
  technique: TCCTechnique,
  temporalRecommendations: Array<{ technique: TCCTechnique; confidence: number }>
): number {
  if (temporalRecommendations.length === 0) return 5; // Neutral

  const rec = temporalRecommendations.find(r => r.technique === technique);
  if (!rec) return 4; // Ligeramente por debajo si no está recomendada

  // confidence es 0-1, normalizamos a 0-10
  return rec.confidence * 10;
}

/**
 * Calcula el score total normalizado para una técnica
 */
function calculateNormalizedScore(
  technique: TCCTechnique,
  barriers: UnifiedBarrier[],
  emotionMapping: EmotionTechniqueMapping | null,
  context: UserContext,
  profile: TCCEffectivenessProfile | null,
  temporalRecommendations: Array<{ technique: TCCTechnique; confidence: number }>
): NormalizedScoreResult {
  // Calcular cada componente (0-10)
  const components = {
    barriers: calculateBarrierScore(technique, barriers),
    emotion: calculateEmotionScore(technique, emotionMapping),
    approachStyle: calculateApproachStyleScore(technique, emotionMapping?.approachStyle || null),
    context: calculateContextScore(technique, context),
    historical: calculateHistoricalScore(technique, profile),
    temporal: calculateTemporalScore(technique, temporalRecommendations),
  };

  // Calcular contribuciones ponderadas
  const weightedContributions = {
    barriers: components.barriers * SCORING_WEIGHTS.barriers,
    emotion: components.emotion * SCORING_WEIGHTS.emotion,
    approachStyle: components.approachStyle * SCORING_WEIGHTS.approachStyle,
    context: components.context * SCORING_WEIGHTS.context,
    historical: components.historical * SCORING_WEIGHTS.historical,
    temporal: components.temporal * SCORING_WEIGHTS.temporal,
  };

  // Score final (suma de contribuciones ponderadas, ya es 0-10)
  const finalScore =
    weightedContributions.barriers +
    weightedContributions.emotion +
    weightedContributions.approachStyle +
    weightedContributions.context +
    weightedContributions.historical +
    weightedContributions.temporal;

  return {
    finalScore,
    components,
    weightedContributions,
  };
}

// ============================================================================
// MOTOR TCC PRINCIPAL
// ============================================================================

/**
 * Obtiene el TimeSlot actual basado en la hora
 */
export function getCurrentTimeSlot(): TimeSlot {
  const hour = new Date().getHours();

  for (const [slot, range] of Object.entries(TIME_SLOT_RANGES)) {
    if (hour >= range.start && hour < range.end) {
      return slot as TimeSlot;
    }
  }

  return 'morning';
}

/**
 * Detecta barreras basándose en texto del usuario
 */
export function detectBarriersFromText(text: string): UnifiedBarrier[] {
  const normalizedText = text.toLowerCase();
  const detectedBarriers: UnifiedBarrier[] = [];

  for (const barrier of Object.values(UNIFIED_BARRIERS)) {
    const matchCount = barrier.indicators.filter(indicator =>
      normalizedText.includes(indicator.toLowerCase())
    ).length;

    if (matchCount > 0) {
      detectedBarriers.push(barrier);
    }
  }

  // Ordenar por número de indicadores encontrados
  return detectedBarriers.sort((a, b) => {
    const aMatches = a.indicators.filter(i => normalizedText.includes(i.toLowerCase())).length;
    const bMatches = b.indicators.filter(i => normalizedText.includes(i.toLowerCase())).length;
    return bMatches - aMatches;
  });
}

/**
 * Detecta barreras basándose en la ruta seleccionada
 */
export function detectBarriersFromRoute(route: RouteType): UnifiedBarrier[] {
  const barriersByRoute: Record<RouteType, string[]> = {
    overwhelmed: ['overwhelm', 'anxiety', 'messy_environment', 'avoidance'],
    hardtostart: ['procrastination', 'avoidance', 'perfectionism_paralysis', 'decision_fatigue'],
    tengoalgodeenergia: ['decision_fatigue', 'lack_of_time'],
    good: [],
  };

  return barriersByRoute[route]
    .map(id => UNIFIED_BARRIERS[id])
    .filter(Boolean);
}

/**
 * Detecta barreras basándose en el nivel de energía
 */
export function detectBarriersFromEnergy(energy: EnergyLevel): UnifiedBarrier[] {
  if (energy === 'very_low' || energy === 'low') {
    return [UNIFIED_BARRIERS.low_energy];
  }
  return [];
}

/**
 * Obtiene el perfil de efectividad del usuario
 */
export async function getUserEffectivenessProfile(
  userId: string
): Promise<TCCEffectivenessProfile | null> {
  const profile = await db.tccEffectivenessProfiles.get(userId);
  return profile ?? null;
}

/**
 * FUNCIÓN PRINCIPAL: Selecciona la mejor intervención para el contexto
 *
 * MEJORA #2: Ahora usa sistema de scoring normalizado donde todos los
 * factores están en escala 0-10 con pesos explícitos que suman 100%.
 */
export async function selectIntervention(
  context: UserContext
): Promise<InterventionSuggestion> {
  // 1. Recopilar todas las barreras detectadas
  const barriers: UnifiedBarrier[] = [];

  // Barreras explícitas del contexto
  context.detectedBarriers.forEach(id => {
    if (UNIFIED_BARRIERS[id]) {
      barriers.push(UNIFIED_BARRIERS[id]);
    }
  });

  // Barreras por ruta
  barriers.push(...detectBarriersFromRoute(context.currentRoute));

  // Barreras por energía
  barriers.push(...detectBarriersFromEnergy(context.currentEnergy));

  // Barreras por texto reciente
  if (context.recentThought) {
    barriers.push(...detectBarriersFromText(context.recentThought));
  }

  // Eliminar duplicados
  const uniqueBarriers = Array.from(
    new Map(barriers.map(b => [b.id, b])).values()
  );

  // 2. Obtener perfil de efectividad del usuario
  const profile = await getUserEffectivenessProfile(context.userId);

  // 3. Determinar emoción actual
  const currentEmotion: ThoughtEmotion = context.currentEmotion ||
    inferEmotionFromMood(context.currentMood, {
      barrier: context.detectedBarriers[0],
    });

  // Obtener mapeo de emoción a técnicas
  const emotionMapping = EMOTION_TECHNIQUE_MAP[currentEmotion] || null;

  // 4. Obtener contexto temporal y recomendaciones
  let temporalRecommendations: Array<{ technique: TCCTechnique; confidence: number }> = [];
  let temporalWarnings: Array<{ issue: string; suggestion: string }> = [];

  try {
    const timeRecs = await getCurrentTimeRecommendations(context.userId);
    temporalRecommendations = timeRecs.recommendations;
    temporalWarnings = timeRecs.warnings;
  } catch {
    // Si no hay datos temporales, continuar sin ellos
  }

  // 5. NUEVO: Calcular scores normalizados para cada técnica
  const techniqueResults: Array<{
    technique: TCCTechnique;
    result: NormalizedScoreResult;
  }> = [];

  for (const technique of Object.keys(TCC_TECHNIQUES_INFO) as TCCTechnique[]) {
    const result = calculateNormalizedScore(
      technique,
      uniqueBarriers,
      emotionMapping,
      context,
      profile,
      temporalRecommendations
    );
    techniqueResults.push({ technique, result });
  }

  // 6. Ordenar por score final (0-10)
  techniqueResults.sort((a, b) => b.result.finalScore - a.result.finalScore);

  const bestResult = techniqueResults[0];
  const bestTechnique = bestResult.technique;
  const bestScore = bestResult.result.finalScore;

  // 7. Construir la sugerencia
  const primaryBarrier = uniqueBarriers[0] || null;
  const techniqueInfo = TCC_TECHNIQUES_INFO[bestTechnique];

  // Generar razón contextual con información del score más alto
  let reason = '';
  const topContributor = getTopContributor(bestResult.result);

  if (topContributor === 'barriers' && primaryBarrier) {
    reason = `Basado en ${primaryBarrier.name.toLowerCase()}, `;
  } else if (topContributor === 'emotion' && emotionMapping) {
    reason = `${emotionMapping.validationMessage.split('.')[0]}. `;
  } else if (topContributor === 'historical') {
    reason = 'Según tu historial de efectividad, ';
  } else if (topContributor === 'temporal') {
    reason = 'En este momento del día, ';
  } else if (context.currentRoute === 'overwhelmed') {
    reason = 'Cuando te sientes abrumado, ';
  } else if (context.currentRoute === 'hardtostart') {
    reason = 'Cuando cuesta empezar, ';
  } else {
    reason = 'En este momento, ';
  }

  reason += `${techniqueInfo.name.toLowerCase()} puede ayudarte a ${getActionVerb(bestTechnique)}.`;

  // Mensaje de validación con prioridad: barrera > emoción > default
  const validationMessage =
    primaryBarrier?.validationMessages[0] ||
    (emotionMapping ? getValidationMessageForEmotion(currentEmotion) : null) ||
    'Cada pequeño paso cuenta. Estás haciendo algo por ti.';

  // Generar insight temporal si hay datos relevantes
  let temporalInsight: string | undefined;
  if (temporalRecommendations.length > 0) {
    const bestTemporalTechnique = temporalRecommendations[0];
    if (bestTemporalTechnique.technique === bestTechnique) {
      temporalInsight = `Esta técnica ha funcionado especialmente bien para ti a esta hora.`;
    } else if (temporalRecommendations.some(r => r.technique === bestTechnique)) {
      temporalInsight = `Buen momento para esta técnica según tu historial.`;
    }
  }

  // Calcular confianza normalizada (score ya está en 0-10)
  const confidence = bestScore / 10;

  return {
    technique: bestTechnique,
    confidence: Math.min(Math.max(confidence, 0), 1),
    reason,
    barrier: primaryBarrier || undefined,
    alternativeTechniques: techniqueResults.slice(1, 4).map(r => r.technique),
    estimatedDuration: techniqueInfo.durationMinutes,
    route: techniqueInfo.route,
    validationMessage,
    temporalWarnings: temporalWarnings.length > 0 ? temporalWarnings : undefined,
    temporalInsight,
  };
}

/**
 * Determina cuál componente contribuyó más al score
 */
function getTopContributor(
  result: NormalizedScoreResult
): keyof NormalizedScoreResult['weightedContributions'] {
  const contributions = result.weightedContributions;
  let topKey: keyof typeof contributions = 'barriers';
  let topValue = contributions.barriers;

  for (const [key, value] of Object.entries(contributions)) {
    if (value > topValue) {
      topValue = value;
      topKey = key as keyof typeof contributions;
    }
  }

  return topKey;
}

function getActionVerb(technique: TCCTechnique): string {
  const verbs: Record<TCCTechnique, string> = {
    behavioral_activation: 'romper el ciclo de inactividad',
    gradual_exposure: 'enfrentar esto paso a paso',
    cognitive_restructuring: 'ver la situación desde otra perspectiva',
    activity_scheduling: 'organizar tu tiempo y reducir la incertidumbre',
    functional_analysis: 'entender qué está pasando realmente',
    micro_tasks: 'crear momentum con algo pequeño',
    momentum_building: 'ganar confianza con un primer paso fácil',
    self_compassion: 'tratarte con amabilidad',
    problem_solving: 'dividir el problema en partes manejables',
    relaxation: 'calmar tu cuerpo y mente',
  };
  return verbs[technique];
}

// ============================================================================
// REGISTRO Y APRENDIZAJE
// ============================================================================

/**
 * Registra una intervención y su resultado
 */
export async function logIntervention(
  userId: string,
  intervention: {
    technique: TCCTechnique;
    context: UserContext;
    completed: boolean;
    moodBefore: MoodLevel;
    moodAfter?: MoodLevel;
    effectivenessRating?: 1 | 2 | 3 | 4 | 5;
    suggestedByEngine: boolean;
    userChoseAlternative: boolean;
  }
): Promise<void> {
  const log: TCCInterventionLog = {
    userId,
    timestamp: new Date(),
    context: {
      route: intervention.context.currentRoute,
      barrier: intervention.context.detectedBarriers[0],
      mood: intervention.context.currentMood,
      energy: intervention.context.currentEnergy,
      timeOfDay: intervention.context.timeOfDay,
    },
    technique: intervention.technique,
    suggestedByEngine: intervention.suggestedByEngine,
    userChoseAlternative: intervention.userChoseAlternative,
    completed: intervention.completed,
    moodBefore: intervention.moodBefore,
    moodAfter: intervention.moodAfter,
    effectivenessRating: intervention.effectivenessRating,
  };

  await db.tccInterventionLogs.add(log);

  // Actualizar perfil de efectividad
  await updateEffectivenessProfile(userId, log);
}

/**
 * Actualiza el perfil de efectividad basándose en nuevos datos
 */
async function updateEffectivenessProfile(
  userId: string,
  newLog: TCCInterventionLog
): Promise<void> {
  let profile = await db.tccEffectivenessProfiles.get(userId);

  if (!profile) {
    // Crear perfil inicial
    profile = {
      userId,
      techniqueEffectiveness: {} as TCCEffectivenessProfile['techniqueEffectiveness'],
      barrierResponses: {},
      patterns: {
        bestTimeForInterventions: 'morning',
        preferredTechniqueStyle: 'action_first',
        avgSessionsToImprovement: 3,
        resistanceToNewTechniques: 'medium',
      },
      lastUpdated: new Date(),
    };

    // Inicializar todas las técnicas
    for (const technique of Object.keys(TCC_TECHNIQUES_INFO) as TCCTechnique[]) {
      profile.techniqueEffectiveness[technique] = {
        timesUsed: 0,
        timesCompleted: 0,
        avgMoodImprovement: 0,
        avgEffectivenessRating: 0,
        bestContexts: [],
      };
    }
  }

  // Actualizar datos de la técnica usada
  const techStats = profile.techniqueEffectiveness[newLog.technique];
  techStats.timesUsed++;

  if (newLog.completed) {
    techStats.timesCompleted++;
  }

  if (newLog.effectivenessRating) {
    const oldTotal = techStats.avgEffectivenessRating * (techStats.timesUsed - 1);
    techStats.avgEffectivenessRating = (oldTotal + newLog.effectivenessRating) / techStats.timesUsed;
  }

  if (newLog.moodAfter && newLog.moodBefore) {
    const moodValues: Record<MoodLevel, number> = {
      very_bad: 1, bad: 2, neutral: 3, good: 4, very_good: 5,
    };
    const improvement = moodValues[newLog.moodAfter] - moodValues[newLog.moodBefore];
    const oldTotal = techStats.avgMoodImprovement * (techStats.timesUsed - 1);
    techStats.avgMoodImprovement = (oldTotal + improvement) / techStats.timesUsed;
  }

  profile.lastUpdated = new Date();

  await db.tccEffectivenessProfiles.put(profile);
}

// ============================================================================
// HELPERS PARA COMPONENTES
// ============================================================================

/**
 * Obtiene sugerencia rápida para un componente
 */
export async function getQuickSuggestion(
  userId: string,
  route: RouteType,
  mood: MoodLevel,
  energy: EnergyLevel
): Promise<InterventionSuggestion> {
  const context: UserContext = {
    userId,
    currentMood: mood,
    currentEnergy: energy,
    currentRoute: route,
    timeOfDay: getCurrentTimeSlot(),
    detectedBarriers: [],
  };

  return selectIntervention(context);
}

/**
 * Obtiene las técnicas más efectivas para el usuario
 */
export async function getUserTopTechniques(
  userId: string,
  limit: number = 3
): Promise<Array<{ technique: TCCTechnique; info: typeof TCC_TECHNIQUES_INFO[TCCTechnique]; effectiveness: number }>> {
  const profile = await getUserEffectivenessProfile(userId);

  if (!profile) {
    // Devolver técnicas por defecto
    return ['micro_tasks', 'behavioral_activation', 'self_compassion'].map(t => ({
      technique: t as TCCTechnique,
      info: TCC_TECHNIQUES_INFO[t as TCCTechnique],
      effectiveness: 0,
    }));
  }

  return Object.entries(profile.techniqueEffectiveness)
    .filter(([, stats]) => stats.timesUsed > 0)
    .sort((a, b) => b[1].avgEffectivenessRating - a[1].avgEffectivenessRating)
    .slice(0, limit)
    .map(([technique, stats]) => ({
      technique: technique as TCCTechnique,
      info: TCC_TECHNIQUES_INFO[technique as TCCTechnique],
      effectiveness: stats.avgEffectivenessRating,
    }));
}

/**
 * Obtiene estadísticas generales del motor TCC
 */
export async function getTCCStats(userId: string): Promise<{
  totalInterventions: number;
  completionRate: number;
  avgMoodImprovement: number;
  mostEffectiveTechnique: TCCTechnique | null;
  mostCommonBarrier: string | null;
}> {
  const logs = await db.tccInterventionLogs
    .where('userId')
    .equals(userId)
    .toArray();

  if (logs.length === 0) {
    return {
      totalInterventions: 0,
      completionRate: 0,
      avgMoodImprovement: 0,
      mostEffectiveTechnique: null,
      mostCommonBarrier: null,
    };
  }

  const completed = logs.filter(l => l.completed).length;
  const completionRate = (completed / logs.length) * 100;

  // Calcular mejora de ánimo promedio
  const moodValues: Record<MoodLevel, number> = {
    very_bad: 1, bad: 2, neutral: 3, good: 4, very_good: 5,
  };

  const improvements = logs
    .filter(l => l.moodAfter)
    .map(l => moodValues[l.moodAfter!] - moodValues[l.moodBefore]);

  const avgMoodImprovement = improvements.length > 0
    ? improvements.reduce((a, b) => a + b, 0) / improvements.length
    : 0;

  // Técnica más efectiva
  const techniqueRatings: Record<string, number[]> = {};
  logs.forEach(l => {
    if (l.effectivenessRating) {
      if (!techniqueRatings[l.technique]) {
        techniqueRatings[l.technique] = [];
      }
      techniqueRatings[l.technique].push(l.effectivenessRating);
    }
  });

  let mostEffectiveTechnique: TCCTechnique | null = null;
  let highestAvg = 0;

  for (const [technique, ratings] of Object.entries(techniqueRatings)) {
    const avg = ratings.reduce((a, b) => a + b, 0) / ratings.length;
    if (avg > highestAvg) {
      highestAvg = avg;
      mostEffectiveTechnique = technique as TCCTechnique;
    }
  }

  // Barrera más común
  const barrierCounts: Record<string, number> = {};
  logs.forEach(l => {
    if (l.context.barrier) {
      barrierCounts[l.context.barrier] = (barrierCounts[l.context.barrier] || 0) + 1;
    }
  });

  const mostCommonBarrier = Object.entries(barrierCounts)
    .sort((a, b) => b[1] - a[1])[0]?.[0] || null;

  return {
    totalInterventions: logs.length,
    completionRate: Math.round(completionRate),
    avgMoodImprovement: Math.round(avgMoodImprovement * 10) / 10,
    mostEffectiveTechnique,
    mostCommonBarrier,
  };
}
