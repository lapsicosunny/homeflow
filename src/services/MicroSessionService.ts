/**
 * MicroSessionService
 *
 * V18: Sistema de micro-sesiones TCC - versiones cortas (1-3 minutos)
 * de técnicas terapéuticas para momentos de baja energía o poco tiempo.
 *
 * Las micro-sesiones son intervenciones TCC simplificadas que:
 * - Duran 1-3 minutos máximo
 * - Requieren mínima energía cognitiva
 * - Pueden hacerse en cualquier momento
 * - Generan momentum para técnicas más profundas
 */

import type {
  TCCTechnique,
  ThoughtEmotion,
  MoodLevel,
  RouteType,
} from '../db/database';

// ============================================================================
// TIPOS
// ============================================================================

/**
 * Tipo de micro-sesión
 */
export type MicroSessionType =
  | 'breathing'           // Respiración consciente (1 min)
  | 'grounding'           // Técnica 5-4-3-2-1 (2 min)
  | 'quick_reframe'       // Reencuadre rápido (2 min)
  | 'body_scan'           // Escaneo corporal breve (2 min)
  | 'gratitude'           // Gratitud rápida (1 min)
  | 'self_compassion'     // Frase de autocompasión (1 min)
  | 'micro_exposure'      // Micro-exposición (1 min)
  | 'thought_defusion'    // Defusión de pensamiento (1 min)
  | 'values_check'        // Chequeo de valores (1 min)
  | 'opposite_action';    // Acción opuesta (2 min)

/**
 * Definición de una micro-sesión
 */
export interface MicroSessionDefinition {
  type: MicroSessionType;
  name: string;
  description: string;
  durationSeconds: number;
  emoji: string;

  /** Técnica TCC padre de la que deriva */
  parentTechnique: TCCTechnique;

  /** Emociones para las que es efectiva */
  effectiveFor: ThoughtEmotion[];

  /** Estados de ánimo recomendados */
  suitableForMoods: MoodLevel[];

  /** Rutas donde es útil */
  suitableForRoutes: RouteType[];

  /** Nivel de energía requerido (1=muy bajo, 5=alto) */
  energyRequired: 1 | 2 | 3 | 4 | 5;

  /** Instrucciones paso a paso */
  steps: MicroSessionStep[];

  /** Puntos base por completar */
  basePoints: number;

  /** Mensaje de cierre */
  closingMessage: string;
}

/**
 * Paso de una micro-sesión
 */
export interface MicroSessionStep {
  instruction: string;
  durationSeconds: number;
  type: 'action' | 'prompt' | 'reflection' | 'breathing' | 'visualization';
  optional?: boolean;
}

/**
 * Sesión en progreso
 */
export interface MicroSessionInProgress {
  sessionType: MicroSessionType;
  startedAt: Date;
  currentStep: number;
  responses?: Record<number, string>;
  moodBefore?: MoodLevel;
}

/**
 * Resultado de una micro-sesión completada
 */
export interface MicroSessionResult {
  sessionType: MicroSessionType;
  completedAt: Date;
  durationSeconds: number;
  moodBefore?: MoodLevel;
  moodAfter?: MoodLevel;
  moodChange?: number;
  pointsEarned: number;
  responses?: Record<number, string>;
  userRating?: 1 | 2 | 3 | 4 | 5;
}

// ============================================================================
// DEFINICIONES DE MICRO-SESIONES
// ============================================================================

export const MICRO_SESSIONS: Record<MicroSessionType, MicroSessionDefinition> = {
  breathing: {
    type: 'breathing',
    name: 'Respiración 4-7-8',
    description: 'Técnica de respiración para calmar el sistema nervioso',
    durationSeconds: 60,
    emoji: '🌬️',
    parentTechnique: 'relaxation',
    effectiveFor: ['anxious', 'overwhelmed', 'angry', 'frustrated'],
    suitableForMoods: ['very_bad', 'bad', 'neutral', 'good', 'very_good'],
    suitableForRoutes: ['overwhelmed', 'hardtostart', 'tengoalgodeenergia', 'good'],
    energyRequired: 1,
    basePoints: 5,
    steps: [
      { instruction: 'Inhala por la nariz contando hasta 4', durationSeconds: 4, type: 'breathing' },
      { instruction: 'Mantén el aire contando hasta 7', durationSeconds: 7, type: 'breathing' },
      { instruction: 'Exhala por la boca contando hasta 8', durationSeconds: 8, type: 'breathing' },
      { instruction: 'Repite: Inhala (4)', durationSeconds: 4, type: 'breathing' },
      { instruction: 'Mantén (7)', durationSeconds: 7, type: 'breathing' },
      { instruction: 'Exhala (8)', durationSeconds: 8, type: 'breathing' },
      { instruction: 'Una vez más: Inhala (4)', durationSeconds: 4, type: 'breathing' },
      { instruction: 'Mantén (7)', durationSeconds: 7, type: 'breathing' },
      { instruction: 'Exhala lentamente (8)', durationSeconds: 8, type: 'breathing' },
    ],
    closingMessage: 'Has activado tu respuesta de relajación. Tómate un momento para notar cómo te sientes.',
  },

  grounding: {
    type: 'grounding',
    name: 'Anclaje 5-4-3-2-1',
    description: 'Técnica de grounding para volver al presente',
    durationSeconds: 120,
    emoji: '🌳',
    parentTechnique: 'relaxation',
    effectiveFor: ['anxious', 'overwhelmed', 'hopeless'],
    suitableForMoods: ['very_bad', 'bad', 'neutral'],
    suitableForRoutes: ['overwhelmed', 'hardtostart'],
    energyRequired: 2,
    basePoints: 8,
    steps: [
      { instruction: 'Observa 5 cosas que puedes VER a tu alrededor', durationSeconds: 20, type: 'action' },
      { instruction: 'Identifica 4 cosas que puedes TOCAR', durationSeconds: 20, type: 'action' },
      { instruction: 'Escucha 3 sonidos que puedes OÍR', durationSeconds: 20, type: 'action' },
      { instruction: 'Nota 2 cosas que puedes OLER', durationSeconds: 20, type: 'action' },
      { instruction: 'Identifica 1 cosa que puedes SABOREAR', durationSeconds: 15, type: 'action' },
      { instruction: 'Respira profundo. Estás aquí, en el presente.', durationSeconds: 10, type: 'reflection' },
    ],
    closingMessage: 'Bien hecho. Has regresado al momento presente. La ansiedad es temporal.',
  },

  quick_reframe: {
    type: 'quick_reframe',
    name: 'Reencuadre Rápido',
    description: 'Versión express del detective de pensamientos',
    durationSeconds: 120,
    emoji: '🔄',
    parentTechnique: 'cognitive_restructuring',
    effectiveFor: ['anxious', 'sad', 'guilty', 'frustrated'],
    suitableForMoods: ['bad', 'neutral', 'good'],
    suitableForRoutes: ['hardtostart', 'tengoalgodeenergia'],
    energyRequired: 3,
    basePoints: 10,
    steps: [
      { instruction: '¿Cuál es el pensamiento que te molesta?', durationSeconds: 20, type: 'prompt' },
      { instruction: '¿Este pensamiento es un hecho o una interpretación?', durationSeconds: 15, type: 'reflection' },
      { instruction: '¿Qué le dirías a un amigo con este pensamiento?', durationSeconds: 25, type: 'prompt' },
      { instruction: 'Reformula el pensamiento de forma más equilibrada', durationSeconds: 30, type: 'prompt' },
      { instruction: 'Respira y reconoce tu esfuerzo', durationSeconds: 10, type: 'breathing' },
    ],
    closingMessage: 'Has practicado ver las cosas desde otra perspectiva. Eso requiere valentía.',
  },

  body_scan: {
    type: 'body_scan',
    name: 'Escaneo Corporal Express',
    description: 'Breve reconocimiento de sensaciones corporales',
    durationSeconds: 90,
    emoji: '🧘',
    parentTechnique: 'relaxation',
    effectiveFor: ['anxious', 'overwhelmed', 'angry'],
    suitableForMoods: ['very_bad', 'bad', 'neutral'],
    suitableForRoutes: ['overwhelmed', 'hardtostart'],
    energyRequired: 1,
    basePoints: 6,
    steps: [
      { instruction: 'Cierra los ojos. Nota cómo sientes los pies', durationSeconds: 10, type: 'visualization' },
      { instruction: 'Sube la atención a las piernas y caderas', durationSeconds: 10, type: 'visualization' },
      { instruction: 'Observa tu abdomen y espalda baja', durationSeconds: 10, type: 'visualization' },
      { instruction: 'Nota tu pecho y hombros', durationSeconds: 10, type: 'visualization' },
      { instruction: 'Siente tus brazos y manos', durationSeconds: 10, type: 'visualization' },
      { instruction: 'Observa tu cuello y cabeza', durationSeconds: 10, type: 'visualization' },
      { instruction: 'Siente todo tu cuerpo como un todo', durationSeconds: 15, type: 'visualization' },
      { instruction: 'Abre los ojos lentamente', durationSeconds: 5, type: 'action' },
    ],
    closingMessage: 'Has conectado con tu cuerpo. Esta consciencia te ayuda a regular tus emociones.',
  },

  gratitude: {
    type: 'gratitude',
    name: 'Gratitud Rápida',
    description: 'Reconocer algo positivo en tu día',
    durationSeconds: 60,
    emoji: '🙏',
    parentTechnique: 'behavioral_activation',
    effectiveFor: ['sad', 'hopeless', 'guilty'],
    suitableForMoods: ['bad', 'neutral', 'good', 'very_good'],
    suitableForRoutes: ['hardtostart', 'tengoalgodeenergia', 'good'],
    energyRequired: 2,
    basePoints: 5,
    steps: [
      { instruction: 'Piensa en UNA cosa buena de hoy, por pequeña que sea', durationSeconds: 20, type: 'prompt' },
      { instruction: '¿Por qué esa cosa es significativa para ti?', durationSeconds: 20, type: 'reflection' },
      { instruction: 'Tómate un momento para sentir agradecimiento', durationSeconds: 15, type: 'reflection' },
    ],
    closingMessage: 'Reconocer lo bueno, incluso en días difíciles, fortalece tu resiliencia.',
  },

  self_compassion: {
    type: 'self_compassion',
    name: 'Momento de Autocompasión',
    description: 'Breve práctica de amabilidad hacia ti mismo',
    durationSeconds: 60,
    emoji: '💚',
    parentTechnique: 'self_compassion',
    effectiveFor: ['guilty', 'ashamed', 'sad', 'frustrated'],
    suitableForMoods: ['very_bad', 'bad', 'neutral'],
    suitableForRoutes: ['overwhelmed', 'hardtostart'],
    energyRequired: 1,
    basePoints: 6,
    steps: [
      { instruction: 'Reconoce: "Este es un momento difícil"', durationSeconds: 10, type: 'action' },
      { instruction: 'Recuerda: "El sufrimiento es parte de ser humano"', durationSeconds: 10, type: 'reflection' },
      { instruction: 'Pon una mano en tu corazón', durationSeconds: 5, type: 'action' },
      { instruction: 'Dite: "Que pueda ser amable conmigo mismo/a"', durationSeconds: 15, type: 'action' },
      { instruction: 'Respira con esa intención de bondad', durationSeconds: 15, type: 'breathing' },
    ],
    closingMessage: 'Mereces la misma compasión que darías a alguien que quieres.',
  },

  micro_exposure: {
    type: 'micro_exposure',
    name: 'Micro-Exposición',
    description: 'Pequeño paso hacia algo que evitas',
    durationSeconds: 60,
    emoji: '🎯',
    parentTechnique: 'gradual_exposure',
    effectiveFor: ['anxious', 'overwhelmed'],
    suitableForMoods: ['neutral', 'good'],
    suitableForRoutes: ['tengoalgodeenergia', 'good'],
    energyRequired: 3,
    basePoints: 10,
    steps: [
      { instruction: 'Piensa en algo que has estado evitando', durationSeconds: 10, type: 'prompt' },
      { instruction: '¿Cuál es el paso MÁS PEQUEÑO que podrías dar?', durationSeconds: 15, type: 'prompt' },
      { instruction: 'Imagínate dando ese paso. ¿Cómo se siente?', durationSeconds: 15, type: 'visualization' },
      { instruction: '¿Puedes comprometerte a intentarlo hoy?', durationSeconds: 10, type: 'reflection' },
    ],
    closingMessage: 'Cada pequeño paso cuenta. La valentía no es ausencia de miedo, sino actuar a pesar de él.',
  },

  thought_defusion: {
    type: 'thought_defusion',
    name: 'Defusión de Pensamiento',
    description: 'Separarte de un pensamiento negativo',
    durationSeconds: 60,
    emoji: '☁️',
    parentTechnique: 'cognitive_restructuring',
    effectiveFor: ['anxious', 'sad', 'guilty', 'hopeless'],
    suitableForMoods: ['very_bad', 'bad', 'neutral'],
    suitableForRoutes: ['overwhelmed', 'hardtostart'],
    energyRequired: 2,
    basePoints: 7,
    steps: [
      { instruction: 'Identifica el pensamiento negativo', durationSeconds: 10, type: 'prompt' },
      { instruction: 'Añade "Estoy notando que tengo el pensamiento de que..."', durationSeconds: 15, type: 'action' },
      { instruction: 'Repítelo en voz de dibujo animado (mentalmente)', durationSeconds: 15, type: 'action' },
      { instruction: 'Observa: el pensamiento es solo palabras, no la realidad', durationSeconds: 15, type: 'reflection' },
    ],
    closingMessage: 'Los pensamientos van y vienen como nubes. No tienes que creer todo lo que piensas.',
  },

  values_check: {
    type: 'values_check',
    name: 'Chequeo de Valores',
    description: 'Reconectar con lo que importa',
    durationSeconds: 60,
    emoji: '⭐',
    parentTechnique: 'behavioral_activation',
    effectiveFor: ['hopeless', 'sad', 'frustrated'],
    suitableForMoods: ['bad', 'neutral', 'good'],
    suitableForRoutes: ['hardtostart', 'tengoalgodeenergia'],
    energyRequired: 2,
    basePoints: 6,
    steps: [
      { instruction: '¿Qué es importante para ti en la vida?', durationSeconds: 15, type: 'prompt' },
      { instruction: '¿Hay algo pequeño que puedas hacer hoy que honre ese valor?', durationSeconds: 20, type: 'prompt' },
      { instruction: 'Visualiza cómo te sentirías al hacerlo', durationSeconds: 15, type: 'visualization' },
    ],
    closingMessage: 'Vivir según tus valores, incluso en pequeñas acciones, da significado a cada día.',
  },

  opposite_action: {
    type: 'opposite_action',
    name: 'Acción Opuesta',
    description: 'Actuar de forma contraria a la emoción',
    durationSeconds: 90,
    emoji: '🔀',
    parentTechnique: 'behavioral_activation',
    effectiveFor: ['sad', 'anxious', 'angry', 'guilty'],
    suitableForMoods: ['very_bad', 'bad', 'neutral'],
    suitableForRoutes: ['overwhelmed', 'hardtostart'],
    energyRequired: 3,
    basePoints: 10,
    steps: [
      { instruction: '¿Qué emoción difícil sientes ahora?', durationSeconds: 10, type: 'prompt' },
      { instruction: '¿Qué te impulsa a hacer esa emoción?', durationSeconds: 15, type: 'reflection' },
      { instruction: '¿Cuál sería la acción OPUESTA?', durationSeconds: 15, type: 'prompt' },
      { instruction: 'Haz una versión pequeña de la acción opuesta', durationSeconds: 30, type: 'action' },
      { instruction: 'Nota cómo cambió tu estado', durationSeconds: 10, type: 'reflection' },
    ],
    closingMessage: 'A veces, cambiar lo que hacemos cambia cómo nos sentimos. Bien hecho.',
  },
};

// ============================================================================
// FUNCIONES DEL SERVICIO
// ============================================================================

/**
 * Obtiene micro-sesiones recomendadas para el contexto actual
 */
export function getRecommendedMicroSessions(context: {
  mood?: MoodLevel;
  emotion?: ThoughtEmotion;
  route?: RouteType;
  energyLevel?: 1 | 2 | 3 | 4 | 5;
  availableSeconds?: number;
}): MicroSessionDefinition[] {
  const sessions = Object.values(MICRO_SESSIONS);

  // Filtrar por tiempo disponible
  let filtered = context.availableSeconds
    ? sessions.filter(s => s.durationSeconds <= context.availableSeconds!)
    : sessions;

  // Filtrar por energía disponible
  if (context.energyLevel) {
    filtered = filtered.filter(s => s.energyRequired <= context.energyLevel!);
  }

  // Ordenar por relevancia
  const scored = filtered.map(session => {
    let score = 0;

    // Match con emoción
    if (context.emotion && session.effectiveFor.includes(context.emotion)) {
      score += 30;
    }

    // Match con mood
    if (context.mood && session.suitableForMoods.includes(context.mood)) {
      score += 20;
    }

    // Match con ruta
    if (context.route && session.suitableForRoutes.includes(context.route)) {
      score += 15;
    }

    // Bonus por bajo requerimiento de energía cuando hay baja energía
    if (context.energyLevel && context.energyLevel <= 2 && session.energyRequired <= 2) {
      score += 10;
    }

    return { session, score };
  });

  // Ordenar por score y retornar
  return scored
    .sort((a, b) => b.score - a.score)
    .map(s => s.session);
}

/**
 * Obtiene una micro-sesión por tipo
 */
export function getMicroSession(type: MicroSessionType): MicroSessionDefinition {
  return MICRO_SESSIONS[type];
}

/**
 * Obtiene todas las micro-sesiones disponibles
 */
export function getAllMicroSessions(): MicroSessionDefinition[] {
  return Object.values(MICRO_SESSIONS);
}

/**
 * Obtiene micro-sesiones por técnica padre
 */
export function getMicroSessionsByParentTechnique(
  technique: TCCTechnique
): MicroSessionDefinition[] {
  return Object.values(MICRO_SESSIONS).filter(s => s.parentTechnique === technique);
}

/**
 * Calcula los puntos ganados por una micro-sesión
 */
export function calculateMicroSessionPoints(
  sessionType: MicroSessionType,
  result: {
    completed: boolean;
    moodChange?: number;
    userRating?: 1 | 2 | 3 | 4 | 5;
    durationSeconds: number;
  }
): { points: number; bonuses: string[] } {
  const session = MICRO_SESSIONS[sessionType];
  let points = 0;
  const bonuses: string[] = [];

  if (!result.completed) {
    // Puntos parciales por intentar
    points = Math.floor(session.basePoints * 0.3);
    bonuses.push('Puntos por intentarlo');
    return { points, bonuses };
  }

  // Puntos base
  points = session.basePoints;
  bonuses.push(`${session.name} completada`);

  // Bonus por mejora de ánimo
  if (result.moodChange && result.moodChange > 0) {
    const moodBonus = result.moodChange * 2;
    points += moodBonus;
    bonuses.push(`+${moodBonus} por mejora de ánimo`);
  }

  // Bonus por rating alto
  if (result.userRating && result.userRating >= 4) {
    const ratingBonus = result.userRating === 5 ? 5 : 3;
    points += ratingBonus;
    bonuses.push(`+${ratingBonus} por sesión efectiva`);
  }

  return { points, bonuses };
}

/**
 * Genera un mensaje motivacional basado en la micro-sesión completada
 */
export function getCompletionMessage(sessionType: MicroSessionType): string {
  const session = MICRO_SESSIONS[sessionType];
  return session.closingMessage;
}

/**
 * Sugiere la siguiente micro-sesión basada en la anterior
 */
export function suggestNextMicroSession(
  previousSession: MicroSessionType,
  context: {
    mood?: MoodLevel;
    emotion?: ThoughtEmotion;
  }
): MicroSessionDefinition | null {
  const previous = MICRO_SESSIONS[previousSession];

  // Buscar sesiones complementarias
  const complementary: Record<MicroSessionType, MicroSessionType[]> = {
    breathing: ['body_scan', 'grounding'],
    grounding: ['breathing', 'self_compassion'],
    quick_reframe: ['thought_defusion', 'values_check'],
    body_scan: ['breathing', 'self_compassion'],
    gratitude: ['values_check', 'self_compassion'],
    self_compassion: ['gratitude', 'breathing'],
    micro_exposure: ['breathing', 'self_compassion'],
    thought_defusion: ['quick_reframe', 'self_compassion'],
    values_check: ['gratitude', 'opposite_action'],
    opposite_action: ['values_check', 'breathing'],
  };

  const suggestions = complementary[previousSession];
  if (!suggestions || suggestions.length === 0) return null;

  // Filtrar por contexto actual
  const candidates = suggestions
    .map(type => MICRO_SESSIONS[type])
    .filter(session => {
      if (context.mood && !session.suitableForMoods.includes(context.mood)) {
        return false;
      }
      if (context.emotion && !session.effectiveFor.includes(context.emotion)) {
        return false;
      }
      return true;
    });

  return candidates[0] || MICRO_SESSIONS[suggestions[0]];
}

/**
 * Obtiene estadísticas de uso de micro-sesiones
 * (Esta función se conectaría con la base de datos en implementación real)
 */
export function getMicroSessionCategories(): Array<{
  category: string;
  emoji: string;
  sessions: MicroSessionType[];
  description: string;
}> {
  return [
    {
      category: 'Calma Rápida',
      emoji: '🌊',
      sessions: ['breathing', 'grounding', 'body_scan'],
      description: 'Para cuando necesitas reducir la ansiedad rápidamente',
    },
    {
      category: 'Cambio de Perspectiva',
      emoji: '💡',
      sessions: ['quick_reframe', 'thought_defusion', 'values_check'],
      description: 'Para cuando los pensamientos te atrapan',
    },
    {
      category: 'Autocompasión',
      emoji: '💚',
      sessions: ['self_compassion', 'gratitude'],
      description: 'Para cuando necesitas ser amable contigo',
    },
    {
      category: 'Activación',
      emoji: '⚡',
      sessions: ['micro_exposure', 'opposite_action'],
      description: 'Para romper ciclos de evitación',
    },
  ];
}

// Tipos exportados inline arriba (export type ...)
