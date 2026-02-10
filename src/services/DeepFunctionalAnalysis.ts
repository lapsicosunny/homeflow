/**
 * Análisis Funcional Profundo (ABC Extendido)
 *
 * Extiende el análisis funcional básico con:
 * - Consecuencias a largo plazo (qué mantiene el ciclo)
 * - Refuerzos positivos/negativos identificados
 * - Función del comportamiento (¿qué logra la evitación?)
 * - Conexión con pensamientos automáticos
 * - Cadenas conductuales completas
 *
 * Basado en el modelo de Análisis Funcional de la TCC de tercera generación.
 */

import {
  db,
  FunctionalAnalysis,
  TCCTechnique,
  CognitivePattern,
  ThoughtEmotion,
  TimeSlot,
} from '../db/database';

// ============================================================================
// TIPOS EXTENDIDOS
// ============================================================================

/**
 * Tipo de refuerzo que mantiene el comportamiento
 */
export type ReinforcementType =
  | 'positive_reinforcement'    // Gano algo agradable
  | 'negative_reinforcement'    // Evito algo desagradable
  | 'automatic_positive'        // Sensación física agradable
  | 'automatic_negative';       // Alivio de sensación desagradable

/**
 * Función que cumple el comportamiento
 */
export type BehaviorFunction =
  | 'escape_discomfort'         // Escapar de malestar
  | 'avoid_failure'             // Evitar fallar
  | 'avoid_judgment'            // Evitar juicio de otros
  | 'maintain_control'          // Mantener sensación de control
  | 'reduce_anxiety'            // Reducir ansiedad
  | 'preserve_energy'           // Preservar energía
  | 'delay_decision'            // Postergar decisión
  | 'seek_comfort'              // Buscar comodidad inmediata
  | 'protect_self_esteem';      // Proteger autoestima

/**
 * Análisis Funcional Profundo - Extensión del ABC básico
 */
export interface DeepFunctionalAnalysis {
  // Referencia al análisis básico
  basicAnalysisId?: number;
  userId: string;
  timestamp: Date;

  // ============================================
  // A - ANTECEDENTE EXPANDIDO
  // ============================================
  antecedent: {
    // Situación externa
    situation: string;
    location?: string;
    timeOfDay?: TimeSlot;
    peopleInvolved?: string[];

    // Disparadores internos
    internalTriggers: {
      thoughts: string[];              // Pensamientos automáticos
      emotions: ThoughtEmotion[];      // Emociones presentes
      physicalSensations: string[];    // Sensaciones físicas
      urges: string[];                 // Urgencias/impulsos
    };

    // Disparadores externos
    externalTriggers: {
      events: string[];                // Eventos externos
      cues: string[];                  // Señales ambientales
      socialPressure?: string;         // Presión social
    };

    // Patrones cognitivos detectados
    cognitivePatterns: CognitivePattern[];

    // Contexto previo
    precedingEvents?: string;          // ¿Qué pasó justo antes?
    recentStressors?: string[];        // Estresores recientes
  };

  // ============================================
  // B - COMPORTAMIENTO DETALLADO
  // ============================================
  behavior: {
    description: string;
    type: 'avoidance' | 'procrastination' | 'escape' | 'compulsion' | 'other';

    // Características del comportamiento
    duration?: number;                  // Minutos
    intensity: 1 | 2 | 3 | 4 | 5;
    frequency?: 'rarely' | 'sometimes' | 'often' | 'very_often';

    // Comportamientos asociados
    chainBehaviors?: string[];          // Cadena de comportamientos
    alternativeAttempted?: string;      // ¿Intentó algo diferente?
    automaticity: 1 | 2 | 3 | 4 | 5;    // Qué tan automático fue
  };

  // ============================================
  // C - CONSECUENCIAS MULTINIVEL
  // ============================================
  consequences: {
    // Inmediatas (segundos a minutos)
    immediate: {
      emotionalChange: {
        before: ThoughtEmotion[];
        after: ThoughtEmotion[];
        relief: boolean;
        reliefLevel?: 1 | 2 | 3 | 4 | 5;
      };
      physicalChange?: string;
      thoughtChange?: string;
    };

    // A corto plazo (horas a un día)
    shortTerm: {
      emotionalState: string;
      taskStatus: 'postponed' | 'partial' | 'avoided' | 'completed';
      secondaryProblems?: string[];
      guilt?: boolean;
      relief?: boolean;
    };

    // A largo plazo (días a semanas)
    longTerm: {
      patternStrengthened: boolean;     // ¿Se reforzó el patrón?
      skillsLost?: string[];            // Habilidades que se pierden
      opportunitiesMissed?: string[];   // Oportunidades perdidas
      relationshipImpact?: string;      // Impacto en relaciones
      selfImageImpact?: string;         // Impacto en autoimagen
      anxietyIncrease?: boolean;        // ¿Aumentó la ansiedad base?
    };
  };

  // ============================================
  // ANÁLISIS DE REFUERZO
  // ============================================
  reinforcement: {
    type: ReinforcementType;
    description: string;

    // ¿Qué gana el usuario?
    whatIsGained: string[];

    // ¿Qué evita el usuario?
    whatIsAvoided: string[];

    // Potencia del refuerzo
    strength: 1 | 2 | 3 | 4 | 5;

    // ¿El refuerzo es inmediato?
    isImmediate: boolean;
  };

  // ============================================
  // FUNCIÓN DEL COMPORTAMIENTO
  // ============================================
  behaviorFunction: {
    primaryFunction: BehaviorFunction;
    secondaryFunctions?: BehaviorFunction[];

    // Análisis profundo
    whatDoesItProtectFrom: string;      // ¿De qué protege?
    whatDoesItProvide: string;          // ¿Qué proporciona?
    hiddenNeed: string;                 // Necesidad subyacente

    // Alternativas funcionales
    alternativeWaysToMeetNeed: string[];
  };

  // ============================================
  // CONEXIÓN PENSAMIENTO-COMPORTAMIENTO
  // ============================================
  cognitiveLink: {
    // Pensamientos automáticos clave
    automaticThoughts: Array<{
      thought: string;
      believability: 1 | 2 | 3 | 4 | 5;  // Qué tan creíble parece
      pattern?: CognitivePattern;
    }>;

    // Creencias subyacentes
    underlyingBeliefs?: string[];

    // Reglas/Suposiciones
    rules?: string[];                    // "Si... entonces..."

    // Pensamientos alternativos generados
    alternativeThoughts?: Array<{
      original: string;
      alternative: string;
      helpfulness: 1 | 2 | 3 | 4 | 5;
    }>;
  };

  // ============================================
  // CICLO DE MANTENIMIENTO
  // ============================================
  maintenanceCycle: {
    // Factores que mantienen el ciclo
    maintainingFactors: Array<{
      factor: string;
      type: 'cognitive' | 'emotional' | 'behavioral' | 'environmental' | 'social';
      strength: 1 | 2 | 3 | 4 | 5;
    }>;

    // Puntos de intervención
    interventionPoints: Array<{
      point: 'before_trigger' | 'at_trigger' | 'during_behavior' | 'after_behavior';
      intervention: string;
      difficulty: 1 | 2 | 3 | 4 | 5;
      technique?: TCCTechnique;
    }>;

    // Predicción
    predictedOutcomeIfContinues: string;
    predictedOutcomeIfChanges: string;
  };

  // ============================================
  // INTERVENCIÓN SUGERIDA
  // ============================================
  suggestedInterventions: Array<{
    technique: TCCTechnique;
    reason: string;
    targetedFactor: string;             // Qué factor aborda
    priority: 1 | 2 | 3;
    steps?: string[];
  }>;

  // Metadata
  analysisDepth: 'basic' | 'intermediate' | 'deep';
  completedSections: string[];
}

// ============================================================================
// INFORMACIÓN DE REFERENCIA
// ============================================================================

export const REINFORCEMENT_INFO: Record<ReinforcementType, {
  name: string;
  description: string;
  example: string;
  emoji: string;
}> = {
  positive_reinforcement: {
    name: 'Refuerzo Positivo',
    description: 'Ganas algo agradable como resultado del comportamiento',
    example: 'Procrastinar te da tiempo para algo más divertido',
    emoji: '🎁',
  },
  negative_reinforcement: {
    name: 'Refuerzo Negativo',
    description: 'Evitas algo desagradable como resultado del comportamiento',
    example: 'Evitar la tarea te libra de la ansiedad de hacerla',
    emoji: '🛡️',
  },
  automatic_positive: {
    name: 'Refuerzo Automático Positivo',
    description: 'El comportamiento produce sensaciones físicas agradables',
    example: 'Quedarte en el sofá se siente cómodo y relajante',
    emoji: '😌',
  },
  automatic_negative: {
    name: 'Refuerzo Automático Negativo',
    description: 'El comportamiento alivia sensaciones físicas desagradables',
    example: 'Evitar reduce la tensión física de la ansiedad',
    emoji: '💨',
  },
};

export const BEHAVIOR_FUNCTION_INFO: Record<BehaviorFunction, {
  name: string;
  description: string;
  underlyingNeed: string;
  alternativeStrategies: string[];
  relatedTechniques: TCCTechnique[];
}> = {
  escape_discomfort: {
    name: 'Escapar del Malestar',
    description: 'El comportamiento te aleja de una situación o sensación incómoda',
    underlyingNeed: 'Necesidad de regulación emocional',
    alternativeStrategies: [
      'Tolerar el malestar gradualmente',
      'Técnicas de relajación',
      'Exposición gradual',
    ],
    relatedTechniques: ['gradual_exposure', 'relaxation', 'self_compassion'],
  },
  avoid_failure: {
    name: 'Evitar el Fracaso',
    description: 'El comportamiento previene la posibilidad de fallar',
    underlyingNeed: 'Necesidad de competencia y logro',
    alternativeStrategies: [
      'Redefinir el éxito como intentar',
      'Dividir en pasos pequeños',
      'Celebrar el proceso, no solo el resultado',
    ],
    relatedTechniques: ['cognitive_restructuring', 'micro_tasks', 'momentum_building'],
  },
  avoid_judgment: {
    name: 'Evitar el Juicio',
    description: 'El comportamiento te protege de la evaluación de otros',
    underlyingNeed: 'Necesidad de aceptación y pertenencia',
    alternativeStrategies: [
      'Cuestionar las suposiciones sobre lo que otros piensan',
      'Practicar auto-compasión',
      'Exposición gradual a situaciones sociales',
    ],
    relatedTechniques: ['cognitive_restructuring', 'self_compassion', 'gradual_exposure'],
  },
  maintain_control: {
    name: 'Mantener el Control',
    description: 'El comportamiento te da sensación de control sobre la situación',
    underlyingNeed: 'Necesidad de autonomía y predictibilidad',
    alternativeStrategies: [
      'Identificar qué SÍ puedes controlar',
      'Aceptar la incertidumbre',
      'Planificar lo planificable',
    ],
    relatedTechniques: ['activity_scheduling', 'problem_solving', 'cognitive_restructuring'],
  },
  reduce_anxiety: {
    name: 'Reducir la Ansiedad',
    description: 'El comportamiento disminuye la ansiedad a corto plazo',
    underlyingNeed: 'Necesidad de seguridad emocional',
    alternativeStrategies: [
      'Exposición gradual',
      'Técnicas de relajación',
      'Reestructuración cognitiva de amenazas',
    ],
    relatedTechniques: ['gradual_exposure', 'relaxation', 'cognitive_restructuring'],
  },
  preserve_energy: {
    name: 'Preservar Energía',
    description: 'El comportamiento conserva recursos físicos o mentales',
    underlyingNeed: 'Necesidad de descanso y recuperación',
    alternativeStrategies: [
      'Micro-tareas de bajo esfuerzo',
      'Descansos programados',
      'Priorización efectiva',
    ],
    relatedTechniques: ['micro_tasks', 'activity_scheduling', 'self_compassion'],
  },
  delay_decision: {
    name: 'Postergar la Decisión',
    description: 'El comportamiento evita tener que decidir',
    underlyingNeed: 'Necesidad de certeza antes de actuar',
    alternativeStrategies: [
      'Decisiones "suficientemente buenas"',
      'Establecer límites de tiempo para decidir',
      'Aceptar la imperfección',
    ],
    relatedTechniques: ['problem_solving', 'cognitive_restructuring', 'behavioral_activation'],
  },
  seek_comfort: {
    name: 'Buscar Comodidad',
    description: 'El comportamiento te lleva a algo agradable ahora',
    underlyingNeed: 'Necesidad de placer y bienestar',
    alternativeStrategies: [
      'Recompensas después de tareas',
      'Hacer la tarea más agradable',
      'Activación conductual con actividades placenteras',
    ],
    relatedTechniques: ['behavioral_activation', 'activity_scheduling', 'micro_tasks'],
  },
  protect_self_esteem: {
    name: 'Proteger la Autoestima',
    description: 'El comportamiento evita confirmar creencias negativas sobre ti',
    underlyingNeed: 'Necesidad de valor propio',
    alternativeStrategies: [
      'Separar identidad de acciones',
      'Auto-compasión',
      'Evidencia contra creencias negativas',
    ],
    relatedTechniques: ['self_compassion', 'cognitive_restructuring', 'behavioral_activation'],
  },
};

// ============================================================================
// OPERACIONES
// ============================================================================

/**
 * Crea un análisis funcional profundo
 */
export async function createDeepFunctionalAnalysis(
  analysis: Omit<DeepFunctionalAnalysis, 'timestamp'>
): Promise<number> {
  // Crear el análisis básico primero si no existe
  let basicAnalysisId = analysis.basicAnalysisId;

  if (!basicAnalysisId) {
    const basicAnalysis: Omit<FunctionalAnalysis, 'id'> = {
      userId: analysis.userId,
      timestamp: new Date(),
      antecedent: {
        situation: analysis.antecedent.situation,
        location: analysis.antecedent.location,
        timeOfDay: analysis.antecedent.timeOfDay,
        internalTrigger: analysis.antecedent.internalTriggers.thoughts[0],
        externalTrigger: analysis.antecedent.externalTriggers.events[0],
      },
      behavior: {
        description: analysis.behavior.description,
        type: analysis.behavior.type,
        duration: analysis.behavior.duration,
        intensity: analysis.behavior.intensity,
      },
      consequence: {
        shortTerm: {
          feeling: analysis.consequences.shortTerm.emotionalState,
          relief: analysis.consequences.immediate.emotionalChange.relief,
          reliefLevel: analysis.consequences.immediate.emotionalChange.reliefLevel,
        },
        longTerm: {
          feeling: analysis.maintenanceCycle.predictedOutcomeIfContinues,
          problemWorsened: analysis.consequences.longTerm.patternStrengthened,
        },
      },
      insights: {
        patternIdentified: analysis.maintenanceCycle.maintainingFactors[0]?.factor,
        maintainingFactors: analysis.maintenanceCycle.maintainingFactors.map(f => f.factor),
        alternativeBehaviors: analysis.behaviorFunction.alternativeWaysToMeetNeed,
      },
    };

    basicAnalysisId = await db.functionalAnalysis.add(basicAnalysis);
  }

  // TODO: Guardar el análisis profundo en una tabla separada
  // Por ahora retornamos el ID del análisis básico
  return basicAnalysisId as number;
}

/**
 * Analiza un comportamiento y sugiere su función
 */
export function analyzeBehaviorFunction(
  behaviorType: string,
  immediateRelief: boolean,
  automaticThoughts: string[]
): {
  suggestedFunction: BehaviorFunction;
  confidence: number;
  reasoning: string;
} {
  // Análisis basado en el tipo de comportamiento
  const functionsByBehavior: Record<string, BehaviorFunction[]> = {
    avoidance: ['escape_discomfort', 'reduce_anxiety', 'avoid_failure'],
    procrastination: ['seek_comfort', 'avoid_failure', 'delay_decision'],
    escape: ['escape_discomfort', 'reduce_anxiety', 'protect_self_esteem'],
    compulsion: ['reduce_anxiety', 'maintain_control', 'escape_discomfort'],
  };

  const possibleFunctions = functionsByBehavior[behaviorType] || ['escape_discomfort'];

  // Analizar pensamientos para refinar
  let suggestedFunction = possibleFunctions[0];
  let confidence = 0.5;
  let reasoning = 'Basado en el tipo de comportamiento.';

  // Buscar pistas en los pensamientos
  const thoughtsLower = automaticThoughts.map(t => t.toLowerCase()).join(' ');

  if (thoughtsLower.includes('fallar') || thoughtsLower.includes('fracaso')) {
    suggestedFunction = 'avoid_failure';
    confidence = 0.8;
    reasoning = 'Detectado miedo al fracaso en los pensamientos.';
  } else if (thoughtsLower.includes('pensar') || thoughtsLower.includes('juzgar')) {
    suggestedFunction = 'avoid_judgment';
    confidence = 0.8;
    reasoning = 'Detectada preocupación por el juicio de otros.';
  } else if (thoughtsLower.includes('energía') || thoughtsLower.includes('cansado')) {
    suggestedFunction = 'preserve_energy';
    confidence = 0.75;
    reasoning = 'Detectada preocupación por la energía.';
  } else if (thoughtsLower.includes('ansiedad') || thoughtsLower.includes('nervioso')) {
    suggestedFunction = 'reduce_anxiety';
    confidence = 0.8;
    reasoning = 'Detectada ansiedad como factor principal.';
  } else if (immediateRelief) {
    suggestedFunction = 'escape_discomfort';
    confidence = 0.7;
    reasoning = 'El alivio inmediato sugiere escape del malestar.';
  }

  return { suggestedFunction, confidence, reasoning };
}

/**
 * Identifica el tipo de refuerzo
 */
export function identifyReinforcementType(
  relief: boolean,
  gainedSomething: boolean,
  physicalRelief: boolean
): {
  type: ReinforcementType;
  explanation: string;
} {
  if (gainedSomething && !relief) {
    return {
      type: 'positive_reinforcement',
      explanation: 'El comportamiento te dio algo agradable (tiempo, diversión, etc.)',
    };
  }

  if (relief && !physicalRelief) {
    return {
      type: 'negative_reinforcement',
      explanation: 'El comportamiento te liberó de algo desagradable (estrés, presión, etc.)',
    };
  }

  if (physicalRelief) {
    return {
      type: 'automatic_negative',
      explanation: 'El comportamiento alivió sensaciones físicas desagradables',
    };
  }

  return {
    type: 'automatic_positive',
    explanation: 'El comportamiento produjo sensaciones agradables de comodidad',
  };
}

/**
 * Genera puntos de intervención basados en el análisis
 */
export function generateInterventionPoints(
  analysis: DeepFunctionalAnalysis
): Array<{
  point: 'before_trigger' | 'at_trigger' | 'during_behavior' | 'after_behavior';
  intervention: string;
  technique: TCCTechnique;
  rationale: string;
}> {
  const interventions: Array<{
    point: 'before_trigger' | 'at_trigger' | 'during_behavior' | 'after_behavior';
    intervention: string;
    technique: TCCTechnique;
    rationale: string;
  }> = [];

  const functionInfo = BEHAVIOR_FUNCTION_INFO[analysis.behaviorFunction.primaryFunction];

  // 1. ANTES DEL DISPARADOR
  if (analysis.antecedent.cognitivePatterns.length > 0) {
    interventions.push({
      point: 'before_trigger',
      intervention: 'Identificar y cuestionar pensamientos anticipatorios',
      technique: 'cognitive_restructuring',
      rationale: 'Los patrones cognitivos detectados pueden abordarse antes de que disparen el comportamiento',
    });
  }

  if (analysis.antecedent.recentStressors && analysis.antecedent.recentStressors.length > 0) {
    interventions.push({
      point: 'before_trigger',
      intervention: 'Planificar momentos de autocuidado y gestión del estrés',
      technique: 'activity_scheduling',
      rationale: 'Reducir el estrés base disminuye la vulnerabilidad al comportamiento',
    });
  }

  // 2. EN EL MOMENTO DEL DISPARADOR
  interventions.push({
    point: 'at_trigger',
    intervention: 'Usar una micro-tarea de 2 minutos para romper la inercia',
    technique: 'micro_tasks',
    rationale: 'Actuar antes de que el comportamiento problemático se active',
  });

  if (analysis.antecedent.internalTriggers.physicalSensations.length > 0) {
    interventions.push({
      point: 'at_trigger',
      intervention: 'Aplicar técnicas de relajación rápida (respiración 4-7-8)',
      technique: 'relaxation',
      rationale: 'Calmar el cuerpo puede prevenir la cascada hacia el comportamiento',
    });
  }

  // 3. DURANTE EL COMPORTAMIENTO
  if (analysis.behavior.automaticity >= 3) {
    interventions.push({
      point: 'during_behavior',
      intervention: 'Practicar "pausar y notar" - interrumpir el patrón automático',
      technique: 'self_compassion',
      rationale: 'El comportamiento es muy automático; necesita consciencia sin juicio',
    });
  }

  // 4. DESPUÉS DEL COMPORTAMIENTO
  interventions.push({
    point: 'after_behavior',
    intervention: 'Registrar el ABC completo para aprender del episodio',
    technique: 'functional_analysis',
    rationale: 'El autoconocimiento es clave para el cambio a largo plazo',
  });

  // Agregar técnicas específicas de la función
  for (const technique of functionInfo.relatedTechniques.slice(0, 2)) {
    if (!interventions.some(i => i.technique === technique)) {
      interventions.push({
        point: 'at_trigger',
        intervention: functionInfo.alternativeStrategies[0] || 'Aplicar estrategia alternativa',
        technique,
        rationale: `Esta técnica aborda directamente la función "${functionInfo.name}"`,
      });
    }
  }

  return interventions;
}

/**
 * Analiza el ciclo de mantenimiento
 */
export function analyzeMaintenanceCycle(
  analysis: Partial<DeepFunctionalAnalysis>
): {
  cycleStrength: 1 | 2 | 3 | 4 | 5;
  mainFactors: string[];
  breakingPoints: string[];
  prognosis: string;
} {
  let cycleStrength = 1;
  const mainFactors: string[] = [];
  const breakingPoints: string[] = [];

  // Evaluar factores de mantenimiento
  if (analysis.consequences?.immediate.emotionalChange.relief) {
    cycleStrength += 1;
    mainFactors.push('Alivio inmediato refuerza el comportamiento');
  }

  if (analysis.reinforcement?.isImmediate) {
    cycleStrength += 1;
    mainFactors.push('El refuerzo es inmediato y potente');
  }

  if (analysis.behavior?.automaticity && analysis.behavior.automaticity >= 4) {
    cycleStrength += 1;
    mainFactors.push('El comportamiento es muy automático');
  }

  if (analysis.consequences?.longTerm.patternStrengthened) {
    cycleStrength += 1;
    mainFactors.push('El patrón se fortalece con cada repetición');
  }

  // Identificar puntos de ruptura
  if (analysis.antecedent?.cognitivePatterns && analysis.antecedent.cognitivePatterns.length > 0) {
    breakingPoints.push('Cuestionar los pensamientos automáticos antes de actuar');
  }

  if (analysis.behaviorFunction?.alternativeWaysToMeetNeed) {
    breakingPoints.push('Usar alternativas que satisfagan la misma necesidad');
  }

  breakingPoints.push('Planificar respuestas diferentes para los disparadores conocidos');
  breakingPoints.push('Reducir el impacto del refuerzo (tolerar el malestar gradualmente)');

  // Pronóstico
  let prognosis: string;
  if (cycleStrength >= 4) {
    prognosis = 'Este patrón está bien establecido. Requerirá esfuerzo consistente, pero puede cambiar.';
  } else if (cycleStrength >= 3) {
    prognosis = 'El patrón tiene fuerza moderada. Con intervención regular, verás cambios en semanas.';
  } else {
    prognosis = 'El patrón no está fuertemente establecido. Pequeños cambios pueden tener gran impacto.';
  }

  return {
    cycleStrength: Math.min(cycleStrength, 5) as 1 | 2 | 3 | 4 | 5,
    mainFactors,
    breakingPoints,
    prognosis,
  };
}

/**
 * Resultado de detección de un patrón cognitivo con confianza
 */
export interface PatternDetection {
  pattern: CognitivePattern;
  confidence: number;  // 0-100
  matchedKeywords: string[];
  reframe: string;
}

/**
 * Configuración mejorada de patrones con pesos y contexto
 */
const PATTERN_CONFIG: Record<CognitivePattern, {
  keywords: Array<{ text: string; weight: number; isPhrase?: boolean }>;
  negativeContext?: string[];  // Palabras que reducen confianza si están cerca
  reframe: string;
  baseConfidence: number;  // Confianza mínima al detectar
}> = {
  all_or_nothing: {
    keywords: [
      { text: 'nunca', weight: 1.0 },
      { text: 'siempre', weight: 1.0 },
      { text: 'todo o nada', weight: 1.5, isPhrase: true },
      { text: 'completamente', weight: 0.8 },
      { text: 'perfecto', weight: 0.9 },
      { text: 'todo', weight: 0.5 },  // Más común, menos peso
      { text: 'nada', weight: 0.7 },
      { text: 'absoluto', weight: 0.9 },
    ],
    negativeContext: ['a veces', 'quizás', 'tal vez', 'parcialmente'],
    reframe: 'El progreso parcial también cuenta. No tiene que ser perfecto.',
    baseConfidence: 35,
  },
  fortune_telling: {
    keywords: [
      { text: 'va a salir mal', weight: 1.5, isPhrase: true },
      { text: 'seguro que va a', weight: 1.5, isPhrase: true },
      { text: 'no va a funcionar', weight: 1.5, isPhrase: true },
      { text: 'seguro que', weight: 1.0 },
      { text: 'va a fallar', weight: 1.3, isPhrase: true },
      { text: 'terminará mal', weight: 1.3, isPhrase: true },
      { text: 'será un desastre', weight: 1.4, isPhrase: true },
    ],
    reframe: 'No puedes predecir el futuro. Solo puedes intentarlo.',
    baseConfidence: 40,
  },
  magnification: {
    keywords: [
      { text: 'terrible', weight: 1.0 },
      { text: 'horrible', weight: 1.0 },
      { text: 'catástrofe', weight: 1.2 },
      { text: 'catastrófico', weight: 1.2 },
      { text: 'imposible', weight: 0.9 },
      { text: 'insoportable', weight: 1.1 },
      { text: 'devastador', weight: 1.2 },
      { text: 'el peor', weight: 1.0, isPhrase: true },
      { text: 'lo peor que', weight: 1.3, isPhrase: true },
    ],
    negativeContext: ['no es tan', 'tampoco es', 'exagero'],
    reframe: 'Esto es difícil, pero no es una catástrofe. Puedes manejarlo.',
    baseConfidence: 40,
  },
  should_statements: {
    keywords: [
      { text: 'debería', weight: 1.0 },
      { text: 'tendría que', weight: 1.0 },
      { text: 'debo', weight: 0.9 },
      { text: 'tengo que', weight: 0.8 },
      { text: 'debí haber', weight: 1.1, isPhrase: true },
      { text: 'no debería', weight: 1.0 },
    ],
    negativeContext: ['me gustaría', 'prefiero', 'elijo'],
    reframe: 'Cambiar "debería" por "me gustaría" reduce la presión.',
    baseConfidence: 35,
  },
  emotional_reasoning: {
    keywords: [
      { text: 'me siento', weight: 0.6 },  // Muy común, bajo peso
      { text: 'siento que soy', weight: 1.2, isPhrase: true },
      { text: 'parece que todo', weight: 1.0, isPhrase: true },
      { text: 'si me siento así es porque', weight: 1.5, isPhrase: true },
      { text: 'como me siento mal entonces', weight: 1.5, isPhrase: true },
    ],
    reframe: 'Sentirlo no lo hace verdad. Las emociones son información, no hechos.',
    baseConfidence: 30,
  },
  mind_reading: {
    keywords: [
      { text: 'piensan que', weight: 1.0 },
      { text: 'creen que soy', weight: 1.2, isPhrase: true },
      { text: 'van a pensar', weight: 1.0 },
      { text: 'seguro piensa', weight: 1.1, isPhrase: true },
      { text: 'deben creer', weight: 1.0, isPhrase: true },
      { text: 'todos creen', weight: 1.1, isPhrase: true },
    ],
    reframe: 'No puedes leer mentes. Solo puedes preguntar o aceptar la incertidumbre.',
    baseConfidence: 40,
  },
  mental_filter: {
    keywords: [
      { text: 'solo veo lo malo', weight: 1.5, isPhrase: true },
      { text: 'nada está bien', weight: 1.3, isPhrase: true },
      { text: 'todo está mal', weight: 1.3, isPhrase: true },
      { text: 'solo lo negativo', weight: 1.4, isPhrase: true },
      { text: 'no hay nada bueno', weight: 1.4, isPhrase: true },
    ],
    reframe: '¿Qué cosas sí están bien que no estás viendo?',
    baseConfidence: 45,
  },
  disqualifying_positive: {
    keywords: [
      { text: 'sí pero', weight: 1.0, isPhrase: true },
      { text: 'no cuenta', weight: 1.2 },
      { text: 'no es suficiente', weight: 1.0, isPhrase: true },
      { text: 'eso no vale', weight: 1.1, isPhrase: true },
      { text: 'da igual porque', weight: 1.2, isPhrase: true },
      { text: 'pero igual', weight: 0.9, isPhrase: true },
    ],
    reframe: 'Cada paso cuenta. No necesitas invalidar tus logros.',
    baseConfidence: 35,
  },
  personalization: {
    keywords: [
      { text: 'es mi culpa', weight: 1.3, isPhrase: true },
      { text: 'por mi culpa', weight: 1.3, isPhrase: true },
      { text: 'soy responsable de todo', weight: 1.5, isPhrase: true },
      { text: 'si yo hubiera', weight: 1.0, isPhrase: true },
      { text: 'todo es por mí', weight: 1.4, isPhrase: true },
    ],
    reframe: 'Las situaciones tienen múltiples causas. No todo depende de ti.',
    baseConfidence: 45,
  },
  labeling: {
    keywords: [
      { text: 'soy un fracaso', weight: 1.5, isPhrase: true },
      { text: 'soy un desastre', weight: 1.5, isPhrase: true },
      { text: 'soy un inútil', weight: 1.5, isPhrase: true },
      { text: 'soy una persona', weight: 0.7, isPhrase: true },  // Depende del contexto
      { text: 'no sirvo para', weight: 1.3, isPhrase: true },
      { text: 'soy patético', weight: 1.4 },
      { text: 'soy un perdedor', weight: 1.5, isPhrase: true },
    ],
    negativeContext: ['no soy', 'ya no soy'],
    reframe: 'Tú no eres tus acciones. Las acciones cambian.',
    baseConfidence: 50,
  },
  overgeneralization: {
    keywords: [
      { text: 'siempre me pasa', weight: 1.4, isPhrase: true },
      { text: 'nunca puedo', weight: 1.3, isPhrase: true },
      { text: 'jamás logro', weight: 1.3, isPhrase: true },
      { text: 'todos los días', weight: 0.8, isPhrase: true },
      { text: 'cada vez que', weight: 0.7, isPhrase: true },
      { text: 'siempre es igual', weight: 1.2, isPhrase: true },
      { text: 'nunca cambia nada', weight: 1.4, isPhrase: true },
    ],
    negativeContext: ['a veces', 'en esta ocasión', 'hoy'],
    reframe: 'Un evento no define todos los eventos. "A veces" es más preciso.',
    baseConfidence: 40,
  },
};

/**
 * Detecta patrones cognitivos con confianza escalada
 *
 * La confianza se calcula basándose en:
 * 1. Número de keywords encontrados (más = mayor confianza)
 * 2. Peso de cada keyword (frases completas > palabras sueltas)
 * 3. Presencia de contexto negativo (reduce confianza)
 * 4. Posición en el pensamiento (inicio = mayor peso)
 */
export function detectCognitivePatterns(
  thought: string
): PatternDetection[] {
  const lowerThought = thought.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const detections: PatternDetection[] = [];

  for (const [patternKey, config] of Object.entries(PATTERN_CONFIG)) {
    const pattern = patternKey as CognitivePattern;
    const matchedKeywords: string[] = [];
    let totalWeight = 0;

    // Buscar keywords
    for (const kw of config.keywords) {
      const kwNormalized = kw.text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

      if (lowerThought.includes(kwNormalized)) {
        matchedKeywords.push(kw.text);

        // Bonus por posición al inicio del pensamiento
        const positionBonus = lowerThought.indexOf(kwNormalized) < 20 ? 0.2 : 0;

        // Bonus por ser frase completa
        const phraseBonus = kw.isPhrase ? 0.3 : 0;

        totalWeight += kw.weight + positionBonus + phraseBonus;
      }
    }

    if (matchedKeywords.length === 0) continue;

    // Penalización por contexto negativo
    let negativePenalty = 0;
    if (config.negativeContext) {
      for (const neg of config.negativeContext) {
        if (lowerThought.includes(neg.toLowerCase())) {
          negativePenalty += 15;  // -15% por cada contexto negativo
        }
      }
    }

    // Calcular confianza final
    // Base + (peso acumulado × 15) - penalizaciones, con máximo de 95
    let confidence = config.baseConfidence + (totalWeight * 15) - negativePenalty;

    // Bonus por múltiples keywords del mismo patrón
    if (matchedKeywords.length >= 2) {
      confidence += 10;
    }
    if (matchedKeywords.length >= 3) {
      confidence += 10;
    }

    // Limitar entre 20 y 95
    confidence = Math.max(20, Math.min(95, Math.round(confidence)));

    detections.push({
      pattern,
      confidence,
      matchedKeywords,
      reframe: config.reframe,
    });
  }

  // Ordenar por confianza descendente
  return detections.sort((a, b) => b.confidence - a.confidence);
}

/**
 * Conecta pensamientos con patrones cognitivos (versión mejorada)
 * Mantiene compatibilidad con la API anterior
 */
export function linkThoughtsToPatterns(
  thoughts: string[]
): Array<{
  thought: string;
  patterns: CognitivePattern[];
  reframe: string;
  patternDetails?: PatternDetection[];  // Nuevo: detalles con confianza
}> {
  const results: Array<{
    thought: string;
    patterns: CognitivePattern[];
    reframe: string;
    patternDetails?: PatternDetection[];
  }> = [];

  for (const thought of thoughts) {
    const detections = detectCognitivePatterns(thought);

    // Filtrar solo patrones con confianza >= 40%
    const significantPatterns = detections.filter(d => d.confidence >= 40);

    const patterns = significantPatterns.map(d => d.pattern);
    const reframe = significantPatterns[0]?.reframe ||
      'Considera: ¿Hay otra forma de ver esta situación?';

    results.push({
      thought,
      patterns,
      reframe,
      patternDetails: detections,  // Incluir todos para análisis
    });
  }

  return results;
}

/**
 * Genera un resumen del análisis para el usuario
 */
export function generateAnalysisSummary(
  analysis: DeepFunctionalAnalysis
): {
  whatHappened: string;
  whyItHappened: string;
  whatMaintainsIt: string;
  howToChange: string[];
  keyInsight: string;
} {
  const functionInfo = BEHAVIOR_FUNCTION_INFO[analysis.behaviorFunction.primaryFunction];
  const reinforcementInfo = REINFORCEMENT_INFO[analysis.reinforcement.type];

  const whatHappened = `Ante ${analysis.antecedent.situation}, respondiste con ${analysis.behavior.description}.`;

  const whyItHappened = `Este comportamiento cumple la función de "${functionInfo.name}": ${functionInfo.description}. ` +
    `La necesidad subyacente es: ${functionInfo.underlyingNeed}.`;

  const whatMaintainsIt = `Lo que mantiene este patrón es ${reinforcementInfo.name.toLowerCase()}: ` +
    `${analysis.reinforcement.description}. ` +
    (analysis.consequences.longTerm.patternStrengthened
      ? 'Cada vez que esto ocurre, el patrón se fortalece.'
      : 'El patrón aún no está muy establecido.');

  const howToChange = [
    ...functionInfo.alternativeStrategies.slice(0, 2),
    ...(analysis.cognitiveLink.alternativeThoughts?.slice(0, 1).map(t => t.alternative) || []),
  ];

  const keyInsight = `Tu comportamiento intenta ${analysis.behaviorFunction.whatDoesItProvide}. ` +
    `Hay otras formas de conseguir esto sin las consecuencias negativas a largo plazo.`;

  return {
    whatHappened,
    whyItHappened,
    whatMaintainsIt,
    howToChange,
    keyInsight,
  };
}
