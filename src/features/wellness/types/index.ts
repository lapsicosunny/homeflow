/**
 * Tipos para el sistema de Wellness/Relaxation
 */

import type { MoodLevel, ThoughtEmotion } from '../../../db/database';

// ============================================================================
// TIPOS DE TÉCNICAS DE RELAJACIÓN
// ============================================================================

export type RelaxationTechnique =
  | 'breathing'
  | 'grounding'
  | 'body_scan'
  | 'visualization';

export type BreathingExercise =
  | 'breathing_4_7_8'
  | 'box_breathing'
  | 'deep_breaths'
  | 'calming_breath';

export type BreathingPhase = 'inhale' | 'hold' | 'exhale' | 'rest';

// ============================================================================
// INFORMACIÓN DE TÉCNICAS
// ============================================================================

export interface RelaxationTechniqueInfo {
  id: RelaxationTechnique;
  name: string;
  emoji: string;
  duration: string;
  description: string;
  color: string;
  benefits: string[];
  bestFor: ThoughtEmotion[];
}

export const RELAXATION_TECHNIQUES: Record<RelaxationTechnique, RelaxationTechniqueInfo> = {
  breathing: {
    id: 'breathing',
    name: 'Respiración',
    emoji: '🌬️',
    duration: '2-5 min',
    description: 'Calma tu sistema nervioso',
    color: 'sky',
    benefits: [
      'Reduce la frecuencia cardíaca',
      'Activa el sistema parasimpático',
      'Calma la mente rápidamente',
    ],
    bestFor: ['anxious', 'overwhelmed', 'angry'],
  },
  grounding: {
    id: 'grounding',
    name: 'Anclaje 5-4-3-2-1',
    emoji: '🌳',
    duration: '3 min',
    description: 'Vuelve al presente',
    color: 'emerald',
    benefits: [
      'Te saca de pensamientos rumiativos',
      'Conecta con el momento presente',
      'Reduce la disociación',
    ],
    bestFor: ['anxious', 'overwhelmed', 'hopeless'],
  },
  body_scan: {
    id: 'body_scan',
    name: 'Escaneo Corporal',
    emoji: '🧘',
    duration: '5 min',
    description: 'Suelta la tensión',
    color: 'violet',
    benefits: [
      'Libera tensión muscular',
      'Aumenta la conciencia corporal',
      'Promueve la relajación profunda',
    ],
    bestFor: ['anxious', 'frustrated', 'angry'],
  },
  visualization: {
    id: 'visualization',
    name: 'Lugar Seguro',
    emoji: '🏝️',
    duration: '3-5 min',
    description: 'Imagina tu refugio',
    color: 'amber',
    benefits: [
      'Crea un espacio mental de calma',
      'Reduce el estrés',
      'Mejora el estado de ánimo',
    ],
    bestFor: ['sad', 'hopeless', 'overwhelmed'],
  },
};

// ============================================================================
// EJERCICIOS DE RESPIRACIÓN
// ============================================================================

export interface BreathingExerciseInfo {
  id: BreathingExercise;
  name: string;
  description: string;
  emoji: string;

  // Tiempos en segundos
  inhale: number;
  hold: number;
  exhale: number;
  rest: number;

  // Configuración
  defaultCycles: number;
  minCycles: number;
  maxCycles: number;

  // Para qué es mejor
  bestFor: string[];

  // Instrucciones
  instructions: string[];
}

export const BREATHING_EXERCISES: Record<BreathingExercise, BreathingExerciseInfo> = {
  breathing_4_7_8: {
    id: 'breathing_4_7_8',
    name: 'Respiración 4-7-8',
    description: 'Técnica del Dr. Andrew Weil para calmar la ansiedad',
    emoji: '😌',
    inhale: 4,
    hold: 7,
    exhale: 8,
    rest: 0,
    defaultCycles: 4,
    minCycles: 3,
    maxCycles: 8,
    bestFor: ['Ansiedad', 'Insomnio', 'Estrés agudo'],
    instructions: [
      'Coloca la punta de la lengua detrás de los dientes frontales superiores',
      'Exhala completamente por la boca haciendo un sonido suave',
      'Cierra la boca e inhala por la nariz contando hasta 4',
      'Sostén la respiración contando hasta 7',
      'Exhala completamente por la boca contando hasta 8',
    ],
  },
  box_breathing: {
    id: 'box_breathing',
    name: 'Respiración Cuadrada',
    description: 'Usada por Navy SEALs para mantener la calma',
    emoji: '⬜',
    inhale: 4,
    hold: 4,
    exhale: 4,
    rest: 4,
    defaultCycles: 4,
    minCycles: 3,
    maxCycles: 10,
    bestFor: ['Estrés', 'Concentración', 'Antes de tareas difíciles'],
    instructions: [
      'Siéntate cómodo con la espalda recta',
      'Inhala lentamente contando hasta 4',
      'Sostén contando hasta 4',
      'Exhala lentamente contando hasta 4',
      'Mantén los pulmones vacíos contando hasta 4',
    ],
  },
  deep_breaths: {
    id: 'deep_breaths',
    name: 'Respiraciones Profundas',
    description: 'Simple y efectiva para principiantes',
    emoji: '🌊',
    inhale: 4,
    hold: 2,
    exhale: 6,
    rest: 1,
    defaultCycles: 5,
    minCycles: 3,
    maxCycles: 10,
    bestFor: ['Principiantes', 'Momento de pausa', 'Cualquier situación'],
    instructions: [
      'Relaja los hombros',
      'Inhala profundo por la nariz, llenando el abdomen',
      'Pausa brevemente',
      'Exhala lentamente por la boca, vaciando completamente',
    ],
  },
  calming_breath: {
    id: 'calming_breath',
    name: 'Respiración Calmante',
    description: 'Exhalar más largo que inhalar activa la calma',
    emoji: '🍃',
    inhale: 3,
    hold: 1,
    exhale: 6,
    rest: 1,
    defaultCycles: 6,
    minCycles: 4,
    maxCycles: 12,
    bestFor: ['Ansiedad leve', 'Antes de dormir', 'Momentos de tensión'],
    instructions: [
      'La clave es exhalar el doble de lo que inhalas',
      'Inhala suavemente por la nariz',
      'Exhala lentamente, imaginando que sueltas la tensión',
      'Deja que cada exhalación sea más relajada',
    ],
  },
};

// ============================================================================
// GROUNDING - 5-4-3-2-1
// ============================================================================

export interface GroundingSense {
  count: number;
  sense: string;
  emoji: string;
  prompt: string;
  color: string;
}

export const GROUNDING_SENSES: GroundingSense[] = [
  {
    count: 5,
    sense: 'VER',
    emoji: '👀',
    prompt: '¿Qué 5 cosas puedes VER ahora mismo?',
    color: 'sky',
  },
  {
    count: 4,
    sense: 'TOCAR',
    emoji: '✋',
    prompt: '¿Qué 4 cosas puedes TOCAR o sentir?',
    color: 'emerald',
  },
  {
    count: 3,
    sense: 'OÍR',
    emoji: '👂',
    prompt: '¿Qué 3 cosas puedes OÍR?',
    color: 'amber',
  },
  {
    count: 2,
    sense: 'OLER',
    emoji: '👃',
    prompt: '¿Qué 2 cosas puedes OLER?',
    color: 'rose',
  },
  {
    count: 1,
    sense: 'SABOREAR',
    emoji: '👅',
    prompt: '¿Qué 1 cosa puedes SABOREAR?',
    color: 'violet',
  },
];

// ============================================================================
// BODY SCAN - ZONAS CORPORALES
// ============================================================================

export interface BodyZone {
  id: string;
  name: string;
  emoji: string;
  instruction: string;
  duration: number; // segundos
  tips: string[];
}

export const BODY_SCAN_ZONES: BodyZone[] = [
  {
    id: 'feet_legs',
    name: 'Pies y Piernas',
    emoji: '🦶',
    instruction: 'Siente el peso de tus pies. Nota cualquier tensión en las piernas y déjala ir.',
    duration: 30,
    tips: ['Imagina que la tensión se derrite hacia el suelo', 'Siente el contacto con la superficie'],
  },
  {
    id: 'hips_abdomen',
    name: 'Caderas y Abdomen',
    emoji: '🫁',
    instruction: 'Lleva tu atención al abdomen. Siente cómo se expande y contrae con cada respiración.',
    duration: 30,
    tips: ['Respira hacia tu vientre', 'Suelta cualquier tensión en la zona lumbar'],
  },
  {
    id: 'chest_back',
    name: 'Pecho y Espalda',
    emoji: '💗',
    instruction: 'Nota tu pecho subir y bajar. Deja caer los hombros lejos de las orejas.',
    duration: 30,
    tips: ['Imagina que tu espalda se hace más ancha', 'Suelta la tensión entre los omóplatos'],
  },
  {
    id: 'arms_hands',
    name: 'Brazos y Manos',
    emoji: '🤲',
    instruction: 'Siente tus brazos pesados y relajados. Nota las palmas de tus manos.',
    duration: 25,
    tips: ['Deja que los dedos se relajen', 'Suelta cualquier puño que estés haciendo'],
  },
  {
    id: 'neck_face',
    name: 'Cuello y Cara',
    emoji: '😌',
    instruction: 'Relaja la mandíbula. Suelta la tensión en la frente y alrededor de los ojos.',
    duration: 30,
    tips: ['Deja un pequeño espacio entre los dientes', 'Suaviza el ceño', 'Relaja la lengua'],
  },
  {
    id: 'whole_body',
    name: 'Todo el Cuerpo',
    emoji: '🧘',
    instruction: 'Siente todo tu cuerpo como una unidad. Nota la sensación de calma y relajación.',
    duration: 20,
    tips: ['Respira profundo una vez más', 'Agradece a tu cuerpo por este momento'],
  },
];

// ============================================================================
// VISUALIZACIÓN - LUGARES SEGUROS
// ============================================================================

export interface SafePlaceTemplate {
  id: string;
  name: string;
  emoji: string;
  description: string;
  sensoryPrompts: {
    see: string[];
    hear: string[];
    feel: string[];
    smell: string[];
  };
}

export const SAFE_PLACE_TEMPLATES: SafePlaceTemplate[] = [
  {
    id: 'beach',
    name: 'Playa Tranquila',
    emoji: '🏖️',
    description: 'Una playa serena al atardecer',
    sensoryPrompts: {
      see: ['El sol poniéndose en tonos naranjas', 'Olas suaves llegando a la orilla', 'Arena dorada brillando'],
      hear: ['El sonido rítmico de las olas', 'Gaviotas a lo lejos', 'La brisa suave'],
      feel: ['La arena tibia bajo tus pies', 'La brisa fresca en tu cara', 'El sol cálido en tu piel'],
      smell: ['El aire salado del mar', 'Brisa fresca', 'Naturaleza pura'],
    },
  },
  {
    id: 'forest',
    name: 'Bosque Sereno',
    emoji: '🌲',
    description: 'Un claro en un bosque verde',
    sensoryPrompts: {
      see: ['Luz filtrándose entre las hojas', 'Árboles altos y verdes', 'Un arroyo cercano'],
      hear: ['Pájaros cantando', 'Hojas susurrando', 'Agua corriendo suavemente'],
      feel: ['El musgo suave bajo tus pies', 'Aire fresco en tus pulmones', 'Tranquilidad profunda'],
      smell: ['Pino fresco', 'Tierra húmeda', 'Flores silvestres'],
    },
  },
  {
    id: 'mountain',
    name: 'Cima de Montaña',
    emoji: '🏔️',
    description: 'Una vista panorámica desde lo alto',
    sensoryPrompts: {
      see: ['Valles extendiéndose abajo', 'Cielo azul infinito', 'Nubes flotando debajo'],
      hear: ['Silencio profundo', 'Viento suave', 'Tu propia respiración tranquila'],
      feel: ['Logro y paz', 'El aire fresco y puro', 'Conexión con la naturaleza'],
      smell: ['Aire puro de montaña', 'Frescura', 'Libertad'],
    },
  },
  {
    id: 'cozy_room',
    name: 'Habitación Acogedora',
    emoji: '🛋️',
    description: 'Un espacio cálido y seguro',
    sensoryPrompts: {
      see: ['Luz suave y cálida', 'Mantas acogedoras', 'Tu libro favorito'],
      hear: ['Silencio acogedor', 'Quizás lluvia afuera', 'Paz absoluta'],
      feel: ['Comodidad total', 'Seguridad', 'Calidez envolvente'],
      smell: ['Tu aroma favorito', 'Café o té caliente', 'Hogar'],
    },
  },
];

// ============================================================================
// REGISTRO DE SESIÓN
// ============================================================================

export interface RelaxationSession {
  id?: number;
  oduserId: string;
  timestamp: Date;

  // Técnica usada
  technique: RelaxationTechnique;
  exerciseVariant?: BreathingExercise | string;

  // Métricas
  duration: number;            // segundos que duró la sesión
  completed: boolean;          // si completó todo el ejercicio
  cyclesCompleted?: number;    // para respiración

  // Estado emocional
  anxietyBefore?: number;      // 1-10
  anxietyAfter?: number;       // 1-10
  moodBefore?: MoodLevel;
  moodAfter?: MoodLevel;

  // Feedback
  feltCalmer: boolean;
  wouldRepeat: boolean;
  notes?: string;

  // Datos específicos
  groundingResponses?: string[];    // Respuestas del 5-4-3-2-1
  safePlaceChosen?: string;         // ID del lugar seguro
}

// ============================================================================
// LOGROS DE RELAJACIÓN
// ============================================================================

export interface RelaxationAchievement {
  id: string;
  name: string;
  description: string;
  emoji: string;
  points: number;
  condition: (stats: RelaxationStats) => boolean;
}

export interface RelaxationStats {
  totalSessions: number;
  breathingSessions: number;
  groundingSessions: number;
  bodyScanSessions: number;
  visualizationSessions: number;
  currentStreak: number;
  longestStreak: number;
  techniquesUsed: RelaxationTechnique[];
  totalMinutes: number;
  avgAnxietyReduction: number;
}

export const RELAXATION_ACHIEVEMENTS: RelaxationAchievement[] = [
  {
    id: 'first_breath',
    name: 'Primera Respiración',
    description: 'Completaste tu primer ejercicio de respiración',
    emoji: '🌬️',
    points: 15,
    condition: (stats) => stats.breathingSessions >= 1,
  },
  {
    id: 'grounded',
    name: 'Anclado/a',
    description: 'Usaste la técnica 5-4-3-2-1',
    emoji: '🌳',
    points: 15,
    condition: (stats) => stats.groundingSessions >= 1,
  },
  {
    id: 'body_aware',
    name: 'Consciente del Cuerpo',
    description: 'Completaste un escaneo corporal',
    emoji: '🧘',
    points: 15,
    condition: (stats) => stats.bodyScanSessions >= 1,
  },
  {
    id: 'safe_place',
    name: 'Lugar Seguro',
    description: 'Creaste tu primer lugar seguro mental',
    emoji: '🏝️',
    points: 15,
    condition: (stats) => stats.visualizationSessions >= 1,
  },
  {
    id: 'calm_explorer',
    name: 'Explorador de la Calma',
    description: 'Probaste las 4 técnicas de relajación',
    emoji: '🗺️',
    points: 50,
    condition: (stats) => stats.techniquesUsed.length >= 4,
  },
  {
    id: 'breath_apprentice',
    name: 'Aprendiz de Respiración',
    description: 'Completaste 10 ejercicios de respiración',
    emoji: '💨',
    points: 40,
    condition: (stats) => stats.breathingSessions >= 10,
  },
  {
    id: 'zen_week',
    name: 'Semana Zen',
    description: '7 días consecutivos usando técnicas de relajación',
    emoji: '☯️',
    points: 100,
    condition: (stats) => stats.currentStreak >= 7,
  },
  {
    id: 'calm_master',
    name: 'Maestro de la Calma',
    description: 'Completaste 50 sesiones de relajación',
    emoji: '🧘‍♀️',
    points: 150,
    condition: (stats) => stats.totalSessions >= 50,
  },
  {
    id: 'anxiety_reducer',
    name: 'Reductor de Ansiedad',
    description: 'Promedio de reducción de ansiedad mayor a 3 puntos',
    emoji: '📉',
    points: 75,
    condition: (stats) => stats.avgAnxietyReduction >= 3,
  },
  {
    id: 'hour_of_calm',
    name: 'Hora de Calma',
    description: 'Acumulaste 60 minutos de práctica',
    emoji: '⏰',
    points: 60,
    condition: (stats) => stats.totalMinutes >= 60,
  },
];

// ============================================================================
// PUNTOS
// ============================================================================

export const RELAXATION_POINTS = {
  baseCompletion: 10,           // Por completar cualquier ejercicio
  anxietyReduction: 2,          // Por cada punto de reducción de ansiedad
  moodImprovement: 5,           // Por mejora de ánimo
  streakBonus: 5,               // Por mantener racha
  explorationBonus: 15,         // Por probar nueva técnica
  fullCompletion: 5,            // Por completar sin saltarse partes
};
