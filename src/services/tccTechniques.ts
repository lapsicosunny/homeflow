/**
 * ============================================================================
 * TÉCNICAS TCC ADICIONALES PARA HOMEFLOW
 * ============================================================================
 *
 * Este archivo implementa tres técnicas TCC de forma natural y no medicalizada:
 *
 * 1. EXPOSICIÓN GRADUAL - Jerarquía de pasos para espacios que generan ansiedad
 * 2. REESTRUCTURACIÓN COGNITIVA - Identificar y responder a pensamientos que bloquean
 * 3. ACTIVACIÓN CONDUCTUAL GENERAL - Ciclo acción → emoción con seguimiento
 */

import type { Barrier } from '../features/home/types';
import type { MoodLevel, RouteType } from '../db/database';

// ============================================================================
// 1. EXPOSICIÓN GRADUAL
// ============================================================================
// Para usuarios con ansiedad ante ciertos espacios o tareas.
// Progresión: Mirar → Acercarse → Tocar/Mover → Completar

export type ExposureLevel = 'observe' | 'approach' | 'touch' | 'act' | 'complete';

export interface ExposureStep {
  level: ExposureLevel;
  instruction: string;
  duration: string;
  encouragement: string;
  nextPrompt: string;
}

export interface ExposureHierarchy {
  targetSpace: string;
  currentLevel: ExposureLevel;
  completedLevels: ExposureLevel[];
  successCount: number; // Veces completado este nivel
  lastAttempt?: Date;
}

/**
 * Genera los pasos de exposición gradual para un espacio específico
 */
export function getExposureSteps(space: string): ExposureStep[] {
  const spaceName = getSpaceFriendlyName(space);

  return [
    {
      level: 'observe',
      instruction: `Solo mira ${spaceName} desde donde estás. No tienes que hacer nada más.`,
      duration: '30 segundos',
      encouragement: 'Solo observar ya es un paso. Tu cerebro se está acostumbrando.',
      nextPrompt: '¿Quieres acercarte un poco?'
    },
    {
      level: 'approach',
      instruction: `Acércate a ${spaceName}. Quédate ahí un momento.`,
      duration: '1 minuto',
      encouragement: 'Estar presente sin actuar reduce la ansiedad con el tiempo.',
      nextPrompt: '¿Te animas a tocar o mover algo pequeño?'
    },
    {
      level: 'touch',
      instruction: `Toca o mueve UN solo objeto en ${spaceName}. Solo uno.`,
      duration: '1-2 minutos',
      encouragement: 'Cada pequeña acción le demuestra a tu cerebro que es seguro.',
      nextPrompt: '¿Quieres hacer una micro-tarea aquí?'
    },
    {
      level: 'act',
      instruction: `Haz una micro-tarea de 2 minutos en ${spaceName}.`,
      duration: '2 minutos',
      encouragement: 'Ya estás actuando. La ansiedad baja cuando actuamos.',
      nextPrompt: '¿Completamos algo más?'
    },
    {
      level: 'complete',
      instruction: `Completa una tarea pequeña en ${spaceName}.`,
      duration: '5-10 minutos',
      encouragement: '¡Lo lograste! Has completado el ciclo de exposición.',
      nextPrompt: '¿Cómo te sientes ahora comparado con antes?'
    }
  ];
}

/**
 * Determina el siguiente nivel de exposición basado en el progreso
 */
export function getNextExposureLevel(
  current: ExposureLevel,
  wasSuccessful: boolean,
  successCount: number
): ExposureLevel {
  const levels: ExposureLevel[] = ['observe', 'approach', 'touch', 'act', 'complete'];
  const currentIndex = levels.indexOf(current);

  if (!wasSuccessful) {
    // Si no fue exitoso, mantener o bajar un nivel
    return currentIndex > 0 ? levels[currentIndex - 1] : current;
  }

  // Necesita 2-3 éxitos para avanzar (reduce ansiedad de forma gradual)
  const successesNeeded = current === 'observe' ? 2 : 3;

  if (successCount >= successesNeeded && currentIndex < levels.length - 1) {
    return levels[currentIndex + 1];
  }

  return current;
}

/**
 * Genera mensaje de validación para exposición
 */
export function getExposureValidation(level: ExposureLevel, feeling: 'better' | 'same' | 'worse'): string {
  const messages = {
    observe: {
      better: 'Observar sin actuar ya redujo algo de ansiedad. Eso es el inicio.',
      same: 'Mantener la calma mientras observas es un logro. La ansiedad irá bajando.',
      worse: 'Es normal sentir más ansiedad al principio. Esto se llama "pico de ansiedad" y baja con práctica.'
    },
    approach: {
      better: 'Acercarte sin huir le enseña a tu cerebro que es seguro.',
      same: 'Quedarte ahí aunque no se sienta cómodo es valentía.',
      worse: 'La ansiedad puede subir antes de bajar. Eso es parte del proceso.'
    },
    touch: {
      better: 'Tocar algo pequeño rompe la barrera. Ya no es solo en tu mente.',
      same: 'Cada contacto reduce el poder que este espacio tiene sobre ti.',
      worse: 'Sentir más es señal de que estás enfrentando algo importante.'
    },
    act: {
      better: 'La acción genera cambio real. Tu cerebro está aprendiendo.',
      same: 'Actuar aunque no se sienta bien es la definición de coraje.',
      worse: 'Has actuado a pesar de la incomodidad. Eso es más de lo que hacías antes.'
    },
    complete: {
      better: '¡Completaste el ciclo! Tu tolerancia a la ansiedad ha crecido.',
      same: 'Completar tareas difíciles construye confianza con el tiempo.',
      worse: 'Terminaste algo que te costaba. Eso merece reconocimiento.'
    }
  };

  return messages[level][feeling];
}

// ============================================================================
// 2. REESTRUCTURACIÓN COGNITIVA
// ============================================================================
// Identificar pensamientos que bloquean y ofrecer respuestas alternativas.
// NO es terapia, es "reencuadre" práctico y accesible.

export interface BlockingThought {
  id: string;
  thought: string;           // El pensamiento que bloquea
  pattern: CognitivePattern; // Patrón cognitivo
  response: string;          // Respuesta alternativa
  action: string;            // Acción sugerida
  emoji: string;
}

export type CognitivePattern =
  | 'all_or_nothing'      // "Tiene que estar perfecto o no vale la pena"
  | 'fortune_telling'     // "No voy a poder"
  | 'magnification'       // "Es demasiado"
  | 'should_statements'   // "Debería poder hacerlo"
  | 'emotional_reasoning' // "No me siento motivado, así que no puedo"
  | 'mind_reading';       // "Los demás piensan que soy un desastre"

/**
 * Pensamientos bloqueantes comunes y sus respuestas
 */
export const BLOCKING_THOUGHTS: BlockingThought[] = [
  // ALL OR NOTHING
  {
    id: 'perfect_or_nothing',
    thought: 'Si no lo hago perfecto, no vale la pena empezar',
    pattern: 'all_or_nothing',
    response: 'Hecho es mejor que perfecto. El 50% de algo es infinitamente más que el 100% de nada.',
    action: 'Haz solo el nivel básico. Eso ya es un logro.',
    emoji: '🎯'
  },
  {
    id: 'all_at_once',
    thought: 'Tengo que limpiar todo o no sirve de nada',
    pattern: 'all_or_nothing',
    response: 'Cada pequeña mejora suma. Una superficie limpia es mejor que ninguna.',
    action: 'Elige UNA sola cosa. Solo una.',
    emoji: '1️⃣'
  },

  // FORTUNE TELLING
  {
    id: 'cant_do_it',
    thought: 'No voy a poder terminarlo',
    pattern: 'fortune_telling',
    response: 'No puedes saber el futuro. Lo que sí sabes es que no has empezado.',
    action: 'Empieza con 2 minutos. Solo 2.',
    emoji: '🔮'
  },
  {
    id: 'will_fail',
    thought: 'Siempre empiezo y nunca termino',
    pattern: 'fortune_telling',
    response: 'El pasado no determina el futuro. Esta vez es diferente porque tienes apoyo.',
    action: 'Define "terminar" como algo muy pequeño.',
    emoji: '🔄'
  },

  // MAGNIFICATION
  {
    id: 'too_much',
    thought: 'Es demasiado, no puedo con todo esto',
    pattern: 'magnification',
    response: 'Tu cerebro está magnificando. No tienes que hacer "todo", solo UNA cosa.',
    action: 'Ignora el resto. Elige una micro-tarea de 2 minutos.',
    emoji: '🔍'
  },
  {
    id: 'overwhelming',
    thought: 'El desorden es incontrolable',
    pattern: 'magnification',
    response: 'Lo que parece un monstruo es solo muchas cosas pequeñas juntas.',
    action: 'Mira solo 1 metro cuadrado. Solo eso existe ahora.',
    emoji: '📦'
  },

  // SHOULD STATEMENTS
  {
    id: 'should_be_easy',
    thought: 'Debería ser capaz de mantener mi casa ordenada',
    pattern: 'should_statements',
    response: '"Debería" es una palabra que genera culpa, no acción. Cambia por "quiero intentar".',
    action: 'Suelta el "debería". Haz lo que puedas hoy.',
    emoji: '💭'
  },
  {
    id: 'others_can',
    thought: 'Otros pueden, ¿por qué yo no?',
    pattern: 'should_statements',
    response: 'Cada persona tiene sus batallas. Compararte no ayuda, actuar sí.',
    action: 'Enfócate en TU siguiente paso, no en los demás.',
    emoji: '👤'
  },

  // EMOTIONAL REASONING
  {
    id: 'not_motivated',
    thought: 'No estoy motivado/a, así que no puedo hacerlo',
    pattern: 'emotional_reasoning',
    response: 'La motivación NO precede a la acción. La acción GENERA motivación.',
    action: 'Actúa sin ganas. La energía viene después.',
    emoji: '⚡'
  },
  {
    id: 'dont_feel_like_it',
    thought: 'Cuando me sienta con ganas, lo haré',
    pattern: 'emotional_reasoning',
    response: 'Esperar "sentirse listo" es una trampa. La acción crea el sentimiento.',
    action: 'Empieza ahora, aunque sea 1 minuto.',
    emoji: '🚀'
  },

  // MIND READING
  {
    id: 'judge_me',
    thought: 'Si alguien ve mi casa, pensará que soy un desastre',
    pattern: 'mind_reading',
    response: 'No puedes leer mentes. La mayoría está demasiado ocupada con sus propios problemas.',
    action: 'Hazlo por ti, no por lo que otros piensen.',
    emoji: '🧠'
  }
];

/**
 * Detecta el pensamiento bloqueante más probable según la barrera
 */
export function detectBlockingThought(barrier: Barrier): BlockingThought[] {
  const thoughtsByBarrier: Record<string, string[]> = {
    'anxiety': ['too_much', 'overwhelming', 'cant_do_it'],
    'too_much': ['too_much', 'all_at_once', 'overwhelming'],
    'not_perfect_time': ['perfect_or_nothing', 'should_be_easy'],
    'no_energy': ['not_motivated', 'dont_feel_like_it', 'will_fail'],
    'lack_energy': ['not_motivated', 'dont_feel_like_it'],
    'lack_motivation': ['not_motivated', 'dont_feel_like_it', 'cant_do_it'],
    'dont_know_first': ['all_at_once', 'too_much', 'will_fail'],
    'lack_time': ['all_at_once', 'perfect_or_nothing']
  };

  const thoughtIds = thoughtsByBarrier[barrier] || ['not_motivated', 'too_much'];
  return BLOCKING_THOUGHTS.filter(t => thoughtIds.includes(t.id));
}

/**
 * Genera una intervención de reestructuración cognitiva
 */
export function getCognitiveReframe(barrier: Barrier): {
  possibleThought: string;
  pattern: string;
  reframe: string;
  action: string;
} {
  const thoughts = detectBlockingThought(barrier);
  const selected = thoughts[Math.floor(Math.random() * thoughts.length)];

  const patternNames: Record<CognitivePattern, string> = {
    'all_or_nothing': 'Pensamiento todo-o-nada',
    'fortune_telling': 'Adivinar el futuro',
    'magnification': 'Magnificación',
    'should_statements': 'Exigencias ("debería")',
    'emotional_reasoning': 'Razonamiento emocional',
    'mind_reading': 'Leer la mente'
  };

  return {
    possibleThought: selected.thought,
    pattern: patternNames[selected.pattern],
    reframe: selected.response,
    action: selected.action
  };
}

// ============================================================================
// 3. ACTIVACIÓN CONDUCTUAL GENERAL
// ============================================================================
// Sistema para trackear el ciclo: Estado inicial → Acción → Estado final
// Refuerza que la acción mejora el estado (aunque no siempre)

export interface BehavioralActivationLog {
  id: string;
  userId: string;
  timestamp: Date;

  // Estado PRE-acción
  preActionMood: MoodLevel;
  preActionEnergy: 'very_low' | 'low' | 'medium' | 'high';
  preActionThought?: string; // Pensamiento antes de actuar (opcional)

  // La acción
  actionType: 'micro_task' | 'exposure' | 'planned_activity';
  actionDescription: string;
  actionDuration: number; // minutos

  // Estado POST-acción
  postActionMood?: MoodLevel;
  postActionEnergy?: 'very_low' | 'low' | 'medium' | 'high';
  postActionReflection?: string;

  // Métricas
  moodChange?: number; // -4 a +4
  energyChange?: number;
  completed: boolean;
}

export interface ActivationInsight {
  type: 'pattern' | 'encouragement' | 'learning';
  message: string;
  data?: Record<string, unknown>;
}

/**
 * Genera insights basados en el historial de activación conductual
 */
export function generateActivationInsights(
  logs: BehavioralActivationLog[]
): ActivationInsight[] {
  const insights: ActivationInsight[] = [];

  if (logs.length < 3) {
    insights.push({
      type: 'encouragement',
      message: 'Cada registro nos ayuda a entender qué funciona para ti. ¡Sigue así!'
    });
    return insights;
  }

  // Calcular tasa de mejora
  const completedLogs = logs.filter(l => l.completed && l.moodChange !== undefined);
  const improvedCount = completedLogs.filter(l => l.moodChange! > 0).length;
  const improvementRate = completedLogs.length > 0
    ? Math.round((improvedCount / completedLogs.length) * 100)
    : 0;

  if (improvementRate >= 60) {
    insights.push({
      type: 'pattern',
      message: `El ${improvementRate}% de las veces que actúas, tu ánimo mejora. La acción funciona para ti.`,
      data: { improvementRate }
    });
  }

  // Detectar mejor momento del día
  const byTimeOfDay = groupByTimeOfDay(completedLogs);
  const bestTime = Object.entries(byTimeOfDay)
    .sort((a, b) => b[1].avgImprovement - a[1].avgImprovement)[0];

  if (bestTime && bestTime[1].avgImprovement > 0.5) {
    const timeLabels = { morning: 'mañanas', afternoon: 'tardes', evening: 'noches' };
    insights.push({
      type: 'learning',
      message: `Tus ${timeLabels[bestTime[0] as keyof typeof timeLabels]} son especialmente productivas. Considera aprovecharlas.`,
      data: { bestTime: bestTime[0], avgImprovement: bestTime[1].avgImprovement }
    });
  }

  // Detectar tipo de tarea más efectiva
  const byActionType = groupByActionType(completedLogs);
  const bestAction = Object.entries(byActionType)
    .sort((a, b) => b[1].avgImprovement - a[1].avgImprovement)[0];

  if (bestAction && bestAction[1].avgImprovement > 0.3) {
    const actionLabels = {
      'micro_task': 'Las micro-tareas',
      'exposure': 'La exposición gradual',
      'planned_activity': 'Las actividades planificadas'
    };
    insights.push({
      type: 'pattern',
      message: `${actionLabels[bestAction[0] as keyof typeof actionLabels]} funcionan especialmente bien para ti.`,
      data: { bestAction: bestAction[0] }
    });
  }

  // Mensaje sobre consistencia
  const recentLogs = logs.filter(l =>
    l.timestamp > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
  );

  if (recentLogs.length >= 5) {
    insights.push({
      type: 'encouragement',
      message: '¡Gran consistencia esta semana! La regularidad es más importante que la intensidad.'
    });
  }

  return insights;
}

/**
 * Mensaje de refuerzo post-acción basado en el cambio de estado
 */
export function getPostActionReinforcement(
  moodBefore: MoodLevel,
  moodAfter: MoodLevel,
  actionType: string
): string {
  const moodValues: Record<MoodLevel, number> = {
    'very_bad': 1, 'bad': 2, 'neutral': 3, 'good': 4, 'very_good': 5
  };

  const change = moodValues[moodAfter] - moodValues[moodBefore];

  if (change >= 2) {
    return '¡Gran mejora! Tu cerebro acaba de aprender que actuar ayuda. Recuérdalo.';
  } else if (change === 1) {
    return 'Mejoraste un poco. Eso es activación conductual en acción.';
  } else if (change === 0) {
    return 'Tu ánimo se mantuvo, pero completaste algo. Eso cuenta.';
  } else if (change === -1) {
    return 'A veces actuar no mejora el ánimo inmediatamente. Pero hiciste algo, y eso importa.';
  } else {
    return 'Fue difícil, pero actuaste. A veces el cambio viene después, no durante.';
  }
}

// ============================================================================
// HELPERS
// ============================================================================

function getSpaceFriendlyName(space: string): string {
  const names: Record<string, string> = {
    'bedroom': 'el dormitorio',
    'bathroom': 'el baño',
    'kitchen': 'la cocina',
    'living_room': 'el salón',
    'dining_room': 'el comedor',
    'entrance': 'la entrada',
    'laundry': 'la zona de lavado',
    'office': 'el despacho',
    'garage': 'el garaje',
    'terrace': 'la terraza'
  };
  return names[space] || space;
}

function groupByTimeOfDay(logs: BehavioralActivationLog[]): Record<string, { count: number; avgImprovement: number }> {
  const groups: Record<string, { total: number; count: number }> = {
    morning: { total: 0, count: 0 },
    afternoon: { total: 0, count: 0 },
    evening: { total: 0, count: 0 }
  };

  for (const log of logs) {
    const hour = new Date(log.timestamp).getHours();
    let timeOfDay: string;
    if (hour < 12) timeOfDay = 'morning';
    else if (hour < 18) timeOfDay = 'afternoon';
    else timeOfDay = 'evening';

    if (log.moodChange !== undefined) {
      groups[timeOfDay].total += log.moodChange;
      groups[timeOfDay].count++;
    }
  }

  const result: Record<string, { count: number; avgImprovement: number }> = {};
  for (const [key, value] of Object.entries(groups)) {
    result[key] = {
      count: value.count,
      avgImprovement: value.count > 0 ? value.total / value.count : 0
    };
  }
  return result;
}

function groupByActionType(logs: BehavioralActivationLog[]): Record<string, { count: number; avgImprovement: number }> {
  const groups: Record<string, { total: number; count: number }> = {};

  for (const log of logs) {
    if (!groups[log.actionType]) {
      groups[log.actionType] = { total: 0, count: 0 };
    }
    if (log.moodChange !== undefined) {
      groups[log.actionType].total += log.moodChange;
      groups[log.actionType].count++;
    }
  }

  const result: Record<string, { count: number; avgImprovement: number }> = {};
  for (const [key, value] of Object.entries(groups)) {
    result[key] = {
      count: value.count,
      avgImprovement: value.count > 0 ? value.total / value.count : 0
    };
  }
  return result;
}
