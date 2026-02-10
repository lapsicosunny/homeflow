/**
 * Tipos para el Sistema de Laboratorio Personal
 *
 * "Mi Laboratorio" - Donde el usuario estudia su propia mente
 *
 * Las hojas de registro son fundamentales en TCC porque:
 * 1. Objetividad vs. Memoria - Evitan distorsiones del recuerdo
 * 2. Identificación de Patrones - Detectan ciclos y gatillos
 * 3. Distanciamiento Cognitivo - Ayudan a analizar pensamientos como hipótesis
 * 4. Evidencia del Progreso - Muestran cambios a lo largo del tiempo
 * 5. Estructura el "Trabajo de Casa" - Puente entre sesión y vida real
 */

import type { ThoughtEmotion, CognitivePattern, MoodLevel } from '../../db/database';

// ============================================================================
// TIPOS BASE
// ============================================================================

export type RecordType =
  | 'emotion'           // Registro de emociones
  | 'thought'           // Registro de pensamientos automáticos
  | 'abc'               // Análisis ABC funcional
  | 'situation'         // Registro de situaciones difíciles
  | 'gratitude'         // Diario de gratitud
  | 'achievement';      // Registro de logros

export type EmotionIntensity = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

// ============================================================================
// REGISTRO DE EMOCIONES
// ============================================================================

/**
 * Hoja de Registro de Emociones
 * Campos: Emoción → Evento desencadenante → Comportamiento → Consecuencias
 */
export interface EmotionRecord {
  id?: number;
  oderId: string;
  timestamp: Date;

  // Emoción identificada
  emotion: ThoughtEmotion;
  emotionIntensity: EmotionIntensity;
  secondaryEmotions?: ThoughtEmotion[];

  // Evento desencadenante (situación o pensamiento)
  triggerEvent: string;
  triggerType: 'situation' | 'thought' | 'physical' | 'memory' | 'other';

  // Comportamiento (lo que hice)
  behavior: string;
  behaviorType: 'action' | 'avoidance' | 'escape' | 'freeze' | 'other';

  // Consecuencias del comportamiento
  consequences: {
    immediate: string;      // ¿Qué pasó justo después?
    shortTerm: string;      // ¿Cómo me sentí en las siguientes horas?
    thoughtAfter?: string;  // ¿Qué pensé después?
  };

  // Reflexión opcional
  reflection?: string;

  // Intensidad después de registrar (para medir efecto terapéutico)
  intensityAfterRecording?: EmotionIntensity;

  // Metadata
  location?: string;
  timeOfDay?: 'morning' | 'afternoon' | 'evening' | 'night';
}

// ============================================================================
// REGISTRO DE PENSAMIENTOS AUTOMÁTICOS
// ============================================================================

/**
 * Hoja de Registro de Pensamientos
 * Versión simplificada del ThoughtRecord existente, como modal rápido
 */
export interface ThoughtRecordSheet {
  id?: number;
  oderId: string;
  timestamp: Date;

  // Situación
  situation: string;
  situationCategory: 'work' | 'family' | 'social' | 'health' | 'home' | 'other';

  // Pensamiento automático
  automaticThought: string;
  believability: EmotionIntensity; // ¿Cuánto creo este pensamiento? 1-10

  // Emoción resultante
  emotion: ThoughtEmotion;
  emotionIntensity: EmotionIntensity;

  // Patrón cognitivo detectado (opcional, puede ser automático)
  cognitivePattern?: CognitivePattern;

  // Evidencia (simplificada)
  evidenceFor?: string;     // Evidencia a favor del pensamiento
  evidenceAgainst?: string; // Evidencia en contra

  // Pensamiento alternativo
  alternativeThought?: string;
  newBelievability?: EmotionIntensity;
  newEmotionIntensity?: EmotionIntensity;

  // Metadata
  isComplete: boolean; // Si completó todos los campos opcionales
}

// ============================================================================
// REGISTRO ABC (ANÁLISIS FUNCIONAL RÁPIDO)
// ============================================================================

/**
 * Hoja ABC Simplificada
 * Antecedente → Comportamiento → Consecuencia
 */
export interface ABCRecordSheet {
  id?: number;
  oderId: string;
  timestamp: Date;

  // A - Antecedente
  antecedent: {
    situation: string;
    internalTrigger?: string;  // Pensamiento, emoción, sensación física
    externalTrigger?: string;  // Evento externo
  };

  // B - Behavior (Comportamiento)
  behavior: {
    description: string;
    type: 'avoidance' | 'procrastination' | 'escape' | 'compulsion' | 'healthy' | 'other';
    intensity: EmotionIntensity;
  };

  // C - Consecuencia
  consequence: {
    immediate: string;        // Resultado inmediato
    emotionAfter: ThoughtEmotion;
    intensityAfter: EmotionIntensity;
    reinforcementType?: 'positive' | 'negative' | 'punishment' | 'none';
    longTermEffect?: string;  // ¿Ayuda o empeora el problema?
  };

  // Reflexión
  functionOfBehavior?: string; // ¿Para qué me sirvió este comportamiento?
  alternativeBehavior?: string; // ¿Qué podría hacer diferente?
}

// ============================================================================
// REGISTRO DE SITUACIONES DIFÍCILES
// ============================================================================

/**
 * Hoja de Registro de Situaciones Difíciles
 * Para momentos de crisis o alta intensidad emocional
 */
export interface SituationRecordSheet {
  id?: number;
  oderId: string;
  timestamp: Date;

  // La situación
  situation: string;
  difficultyLevel: EmotionIntensity;

  // Mi reacción
  initialReaction: {
    thought: string;
    emotion: ThoughtEmotion;
    physicalSensation?: string;
    urge: string; // ¿Qué quería hacer?
  };

  // Lo que hice
  actualBehavior: string;
  wasHelpful: boolean;

  // Resultado
  outcome: string;
  lessonLearned?: string;

  // Planificación futura
  whatWouldDoDifferently?: string;
  copingStrategyUsed?: string;
}

// ============================================================================
// DIARIO DE GRATITUD
// ============================================================================

/**
 * Hoja de Gratitud
 * Enfoque en lo positivo - Activación conductual
 */
export interface GratitudeRecordSheet {
  id?: number;
  oderId: string;
  timestamp: Date;
  date: string; // YYYY-MM-DD

  // 3 cosas buenas
  goodThings: Array<{
    description: string;
    whyItHappened: string;      // ¿Por qué crees que pasó?
    howItMakesYouFeel: string;  // ¿Cómo te hace sentir?
  }>;

  // Estado de ánimo general del día
  overallMood: MoodLevel;

  // Algo que esperas mañana (opcional)
  lookingForwardTo?: string;
}

// ============================================================================
// REGISTRO DE LOGROS
// ============================================================================

/**
 * Hoja de Registro de Logros
 * Para construir autoeficacia y reconocer progreso
 */
export interface AchievementRecordSheet {
  id?: number;
  oderId: string;
  timestamp: Date;

  // El logro
  achievement: string;
  achievementCategory: 'task' | 'social' | 'self-care' | 'emotional' | 'learning' | 'other';

  // Contexto
  difficultyOvercome: string;  // ¿Qué dificultad superaste?
  effortRequired: 'minimal' | 'moderate' | 'significant' | 'major';

  // Reflexión
  whatILearned: string;
  howIFeel: ThoughtEmotion;

  // Autovalidación
  whyItMatters: string;  // ¿Por qué esto es importante para ti?

  // Reconocimiento
  selfPraise?: string;  // Algo amable que te dirías a ti mismo
}

// ============================================================================
// TIPO UNIFICADO PARA HISTORIAL
// ============================================================================

export interface LabRecord {
  id: number;
  oderId: string;
  type: RecordType;
  timestamp: Date;

  // Datos específicos según el tipo
  data: EmotionRecord | ThoughtRecordSheet | ABCRecordSheet |
        SituationRecordSheet | GratitudeRecordSheet | AchievementRecordSheet;

  // Metadata común
  primaryEmotion?: ThoughtEmotion;
  emotionIntensity?: EmotionIntensity;
  tags?: string[];

  // Para búsqueda
  searchableText: string;
}

// ============================================================================
// ESTADÍSTICAS DEL LABORATORIO
// ============================================================================

export interface LabStats {
  oderId: string;

  // Contadores por tipo
  totalRecords: number;
  recordsByType: Record<RecordType, number>;

  // Emociones más frecuentes
  topEmotions: Array<{
    emotion: ThoughtEmotion;
    count: number;
    averageIntensity: number;
  }>;

  // Patrones detectados
  detectedPatterns: Array<{
    pattern: CognitivePattern;
    count: number;
    lastSeen: Date;
  }>;

  // Tendencias
  weeklyMoodTrend: Array<{
    week: string;
    averageMood: number;
    recordCount: number;
  }>;

  // Progreso
  averageIntensityReduction: number;  // % reducción después de registrar
  streakDays: number;                  // Días consecutivos registrando
  lastRecordDate: Date;

  // Horarios frecuentes
  peakRecordingTimes: Array<{
    timeSlot: 'morning' | 'afternoon' | 'evening' | 'night';
    count: number;
  }>;
}

// ============================================================================
// PROPS PARA COMPONENTES
// ============================================================================

export interface RecordSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (record: any) => Promise<void>;
  initialData?: any;
  mode?: 'create' | 'edit' | 'view';
}

export interface RecordHistoryProps {
  oderId: string;
  filterType?: RecordType;
  filterEmotion?: ThoughtEmotion;
  filterDateRange?: { start: Date; end: Date };
  onRecordSelect?: (record: LabRecord) => void;
}

// ============================================================================
// CONSTANTES PARA UI
// ============================================================================

export const RECORD_TYPE_INFO: Record<RecordType, {
  name: string;
  emoji: string;
  description: string;
  color: string;
  gradient: string;
}> = {
  emotion: {
    name: 'Registro de Emociones',
    emoji: '💜',
    description: 'Registra y reflexiona sobre tus emociones',
    color: '#8b5cf6',
    gradient: 'from-purple-500 to-indigo-600',
  },
  thought: {
    name: 'Pensamientos Automáticos',
    emoji: '💭',
    description: 'Examina tus pensamientos automáticos',
    color: '#6366f1',
    gradient: 'from-indigo-500 to-blue-600',
  },
  abc: {
    name: 'Análisis ABC',
    emoji: '🔬',
    description: 'Antecedente → Comportamiento → Consecuencia',
    color: '#0ea5e9',
    gradient: 'from-cyan-500 to-blue-600',
  },
  situation: {
    name: 'Situación Difícil',
    emoji: '⚡',
    description: 'Analiza momentos de alta intensidad',
    color: '#f59e0b',
    gradient: 'from-amber-500 to-orange-600',
  },
  gratitude: {
    name: 'Diario de Gratitud',
    emoji: '🌟',
    description: '3 cosas buenas del día',
    color: '#10b981',
    gradient: 'from-emerald-500 to-teal-600',
  },
  achievement: {
    name: 'Registro de Logros',
    emoji: '🏆',
    description: 'Celebra tus pequeñas victorias',
    color: '#f43f5e',
    gradient: 'from-rose-500 to-pink-600',
  },
};

export const EMOTION_OPTIONS: Array<{
  value: ThoughtEmotion;
  label: string;
  emoji: string;
  color: string;
}> = [
  { value: 'anxious', label: 'Ansiedad', emoji: '😰', color: '#f59e0b' },
  { value: 'sad', label: 'Tristeza', emoji: '😢', color: '#3b82f6' },
  { value: 'frustrated', label: 'Frustración', emoji: '😤', color: '#ef4444' },
  { value: 'guilty', label: 'Culpa', emoji: '😔', color: '#6366f1' },
  { value: 'overwhelmed', label: 'Abrumado', emoji: '😵', color: '#8b5cf6' },
  { value: 'angry', label: 'Enojo', emoji: '😠', color: '#dc2626' },
  { value: 'hopeless', label: 'Desesperanza', emoji: '😞', color: '#64748b' },
  { value: 'ashamed', label: 'Vergüenza', emoji: '😳', color: '#ec4899' },
];

export const INTENSITY_LABELS: Record<EmotionIntensity, string> = {
  1: 'Mínima',
  2: 'Muy leve',
  3: 'Leve',
  4: 'Leve-Moderada',
  5: 'Moderada',
  6: 'Moderada-Alta',
  7: 'Alta',
  8: 'Muy alta',
  9: 'Intensa',
  10: 'Máxima',
};
