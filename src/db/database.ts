import Dexie, { Table } from 'dexie';

// ============================================================================
// TIPOS
// ============================================================================

// SISTEMA A: Rutas de navegación (qué flujo usó el usuario)
export type RouteType = 'overwhelmed' | 'hardtostart' | 'tengoalgodeenergia' | 'good';

// SISTEMA B: Niveles de ánimo (cómo se siente el usuario, escala 1-5)
export type MoodLevel = 'very_bad' | 'bad' | 'neutral' | 'good' | 'very_good';
export type MoodLevelNumeric = 1 | 2 | 3 | 4 | 5;

// DEPRECADO: Mantener para compatibilidad temporal, usar RouteType en su lugar
/** @deprecated Use RouteType instead */
export type EmotionalState = RouteType;

// ============================================================================
// HELPERS DE CONVERSIÓN
// ============================================================================

// Mapeo seguro entre números y niveles de ánimo
export const MOOD_MAP: Record<MoodLevelNumeric, MoodLevel> = {
  1: 'very_bad',
  2: 'bad',
  3: 'neutral',
  4: 'good',
  5: 'very_good'
} as const;

export const MOOD_REVERSE: Record<MoodLevel, MoodLevelNumeric> = {
  'very_bad': 1,
  'bad': 2,
  'neutral': 3,
  'good': 4,
  'very_good': 5
} as const;

/**
 * Convierte un MoodLevel a su valor numérico (1-5)
 */
export function moodToNumber(mood: MoodLevel): MoodLevelNumeric {
  return MOOD_REVERSE[mood];
}

/**
 * Convierte un número (1-5) a MoodLevel
 * @throws Error si el número no está en el rango 1-5
 */
export function numberToMood(num: number): MoodLevel {
  if (num < 1 || num > 5) {
    throw new Error(`Invalid mood number: ${num}. Must be between 1 and 5`);
  }
  return MOOD_MAP[num as MoodLevelNumeric];
}

/**
 * Calcula la mejora de ánimo entre dos estados
 * @returns Un número entre -4 y +4
 */
export function calculateMoodImprovement(before: MoodLevel, after: MoodLevel): number {
  return moodToNumber(after) - moodToNumber(before);
}

/**
 * Mapea una ruta de navegación a un estado de ánimo inicial típico
 */
export function routeToInitialMood(route: RouteType): MoodLevel {
  switch (route) {
    case 'overwhelmed':
      return 'bad';        // Usuario abrumado → nivel bajo
    case 'hardtostart':
      return 'neutral';    // Usuario bloqueado → neutral
    case 'tengoalgodeenergia':
      return 'good';        // Usuario con energía → bueno
    case 'good':
      return 'very_good';   // Usuario motivado → muy bueno
  }
}

/**
 * Mapea un sentimiento post-tarea ('better'/'same'/'worse') a un MoodLevel
 * dado el mood inicial
 */
export function feelingToMoodLevel(
  feeling: 'better' | 'same' | 'worse',
  initialMood: MoodLevel
): MoodLevel {
  const currentLevel = moodToNumber(initialMood);

  if (feeling === 'better') {
    // Mejorar 1-2 niveles (máximo 5)
    const newLevel = Math.min(currentLevel + 1, 5) as MoodLevelNumeric;
    return MOOD_MAP[newLevel];
  } else if (feeling === 'worse') {
    // Empeorar 1 nivel (mínimo 1)
    const newLevel = Math.max(currentLevel - 1, 1) as MoodLevelNumeric;
    return MOOD_MAP[newLevel];
  } else {
    // Mantener igual
    return initialMood;
  }
}

// ============================================================================
// INTERFACES
// ============================================================================

export interface OnboardingData {
  userId: string;
  emotionalRoute: RouteType; // Renombrado de emotionalState para claridad
  homeName: string;
  bedroomsCount: number;
  bathroomsCount: number;
  hasKitchen: boolean;
  hasLivingRoom: boolean;
  hasDiningRoom: boolean;
  additionalSpaces: string[];
  completedAt: Date;

  // DEPRECADO: Usar emotionalRoute en su lugar
  /** @deprecated Use emotionalRoute instead */
  emotionalState?: EmotionalState;
}

export interface Room {
  id: string;
  userId: string;
  type: string;
  name: string;
  icon: string;
  enabled: boolean;
  priority: 'high' | 'medium' | 'low';
  lastCleaned?: Date;
  points: number;
}

export interface Task {
  id: string;
  category: 'cleaning' | 'organizing' | 'shopping' | 'maintenance';
  room?: string;
  title: string;
  description: string;
  estimatedMinutes: number;
  effortLevel: 'micro' | 'low' | 'medium' | 'high';
  impactLevel: 'low' | 'medium' | 'high';
  isMicroTask: boolean;
  requiresDecisions: boolean;
  requiresMovement: boolean;
  steps?: string[];
  intensityLevels?: {
    basic: { description: string; minutes: number };
    standard: { description: string; minutes: number };
    deep: { description: string; minutes: number };
  };
  // Campos para tareas personalizadas
  isCustom?: boolean;
  createdByUser?: string;
  baseTaskId?: string;
  customMetadata?: {
    createdAt: Date;
    lastModified: Date;
    usageCount: number;
    avgCompletionTime?: number;
  };
  // Soft delete
  deleted?: boolean;
  deletedAt?: Date;
}

export interface ActivityLog {
  id: string;
  userId: string;
  taskId: string;
  startTime: Date;
  endTime?: Date;
  completed: boolean;
  actualMinutes?: number;

  // SISTEMA B: Niveles de ánimo (cómo se sentía)
  moodBefore: MoodLevel;
  moodAfter?: MoodLevel;
  moodImprovement?: number; // Calculado con calculateMoodImprovement()

  // SISTEMA A: Ruta usada (qué flujo siguió)
  routeUsed: RouteType;

  // DEPRECADOS: Mantener para compatibilidad temporal
  /** @deprecated Use moodBefore instead */
  emotionalStateBefore?: MoodLevel;
  /** @deprecated Use moodAfter instead */
  emotionalStateAfter?: MoodLevel;
}

export interface UserProgress {
  userId: string;
  currentStreak: number;
  longestStreak: number;
  lastActivityDate?: Date;
  totalPointsEarned?: number;
  totalTasksCompleted: number;
  weeklyPoints: number;
  weeklyGoal: number;
  highImpactTasks: {
    taskId: string;
    avgMoodImprovement: number;
    timesCompleted: number;
  }[];
  achievements?: string[];

  // ✅ V13: Wellness/Relaxation
  totalRelaxationSessions?: number;
  relaxationAchievements?: string[];
  wellnessStreak?: number;
  longestWellnessStreak?: number;

  // ✅ V14: Problem Solving
  totalProblemSolvingSessions?: number;
  problemSolvingAchievements?: string[];

  // ✅ V15: Functional Analysis (ABC) Deep
  totalFunctionalAnalyses?: number;
  functionalAnalysisAchievements?: string[];

  // ✅ V16: Self-Compassion
  totalSelfCompassionSessions?: number;
  selfCompassionAchievements?: string[];
  compassionStreak?: number;
  longestCompassionStreak?: number;

  // ✅ V18: Behavioral Experiments
  totalBehavioralExperiments?: number;
  completedBehavioralExperiments?: number;
  behavioralExperimentAchievements?: string[];
  experimentStreak?: number;
  longestExperimentStreak?: number;
  totalBeliefChange?: number;  // Suma total de cambios de creencia
}

// ============================================================================
// SHOPPING LIST
// ============================================================================

export interface ShoppingItem {
  id: string;
  name: string;
  category: 'fresh' | 'pantry' | 'frozen' | 'cleaning' | 'hygiene' | 'other';
  addedAt: Date;
  addedBy: 'user' | 'suggestion';
  checked: boolean;
  quantity?: number;
  notes?: string;
}

export interface ShoppingList {
  userId: string;
  items: ShoppingItem[];
  lastModified: Date;
}

export interface FrequentItem {
  userId: string;
  name: string;
  category: 'fresh' | 'pantry' | 'frozen' | 'cleaning' | 'hygiene' | 'other';
  purchaseCount: number;
  averageDaysBetweenPurchases: number;
  lastPurchased?: Date;
}

// ============================================================================
// USER PATTERNS (Aprendizaje automático del sistema)
// ============================================================================

/**
 * Patrones de comportamiento detectados AUTOMÁTICAMENTE por el sistema.
 * Esta tabla se actualiza constantemente basándose en el uso real.
 *
 * Diferencia con UserTCCProfile:
 * - UserTCCProfile: Lo que el usuario DICE (cuestionario inicial, inmutable)
 * - UserPatterns: Lo que el usuario HACE (detectado, se actualiza constantemente)
 */
export interface UserPatterns {
  userId: string;

  // === PATRONES DE ENERGÍA (detectados automáticamente) ===

  /**
   * Hora del día donde el usuario completa más tareas exitosamente
   * Calculado automáticamente basado en activity logs
   */
  detectedEnergyPeakTime?: 'morning' | 'afternoon' | 'evening';

  /**
   * Días de la semana con mayor tasa de éxito
   */
  bestDayOfWeek?: string[];

  // === PATRONES DE TAREAS (detectados automáticamente) ===

  /**
   * Tipos de tareas que el usuario completa frecuentemente
   * Ejemplo: ['cleaning', 'organizing']
   */
  preferredTaskTypes: string[];

  /**
   * Tipos de tareas que el usuario evita o completa con baja frecuencia
   * Ejemplo: ['maintenance', 'coordination']
   */
  avoidedTaskTypes: string[];

  /**
   * Duración promedio preferida (en minutos)
   */
  preferredTaskDuration?: number;

  // === MÉTRICAS DE TIEMPO (detectadas automáticamente) ===

  /**
   * Slots de tiempo exitosos: { "09:00-10:00": 15, "14:00-15:00": 8 }
   */
  successfulTimeSlots: Record<string, number>;

  /**
   * Historial de duraciones de tareas completadas
   */
  taskDurations: number[];

  // === MÉTRICAS GENERALES ===

  /**
   * Total de puntos ganados (gamification)
   */
  totalPointsEarned: number;

  /**
   * Total de tareas completadas
   */
  totalTasksCompleted: number;

  /**
   * Puntuación de consistencia (0-100)
   */
  consistencyScore: number;

  // === METADATA ===
  lastUpdated: Date;
}

// ============================================================================
// PERFIL TCC (Terapia Cognitivo-Conductual)
// ============================================================================

/**
 * Perfil TCC del usuario basado en cuestionario inicial.
 * Esta tabla es SEMI-INMUTABLE (solo se actualiza manualmente por el usuario).
 *
 * Diferencia con UserPatterns:
 * - UserTCCProfile: Lo que el usuario DICE (declarado, raramente cambia)
 * - UserPatterns: Lo que el usuario HACE (detectado automáticamente, cambia constantemente)
 *
 * Permite comparar "lo que dices vs lo que haces" para insights TCC
 */
// ============================================================================
// TABLA CENTRAL DE USUARIOS
// ============================================================================

/**
 * Tabla central de usuarios (V8+)
 * Fuente única de verdad para la existencia de un usuario en el sistema.
 *
 * Beneficios:
 * - Validación directa de userId (1 query vs 3)
 * - CASCADE DELETE simplificado
 * - Metadata centralizada
 * - Performance mejorado
 */
export interface User {
  /**
   * ID único del usuario (PK)
   * Generalmente almacenado en localStorage
   */
  id: string;

  /**
   * Fecha de creación de la cuenta
   */
  createdAt: Date;

  /**
   * Última vez que el usuario estuvo activo
   * Actualizado automáticamente en cada interacción
   */
  lastActive: Date;

  /**
   * Estado de la cuenta
   */
  isActive: boolean;

  /**
   * Nombre opcional del usuario
   */
  name?: string;

  /**
   * Email opcional (para futuras funcionalidades)
   */
  email?: string;
}

// ============================================================================
// PERFIL TCC (Terapia Cognitivo-Conductual)
// ============================================================================

/**
 * Perfil TCC del usuario basado en cuestionario inicial.
 * Esta tabla es SEMI-INMUTABLE (solo se actualiza manualmente por el usuario).
 *
 * Diferencia con UserPatterns:
 * - UserTCCProfile: Lo que el usuario DICE (declarado, raramente cambia)
 * - UserPatterns: Lo que el usuario HACE (detectado automáticamente, cambia constantemente)
 *
 * Permite comparar "lo que dices vs lo que haces" para insights TCC
 */
export interface UserTCCProfile {
  id?: number;
  userId: string;

  // === CUESTIONARIO INICIAL (lo que el usuario declara) ===

  /**
   * Principal dificultad reportada por el usuario
   */
  mainDifficulty: 'decisions' | 'energy' | 'maintenance' | 'accumulation' | 'coordination';

  /**
   * Hora del día donde el usuario CREE tener más energía
   * (puede diferir de detectedEnergyPeakTime en UserPatterns)
   */
  reportedEnergyPeakTime: 'morning' | 'afternoon' | 'evening' | 'variable';

  /**
   * Estilo de trabajo preferido declarado
   */
  workStyle: 'blocks' | 'micro' | 'mood_dependent' | 'needs_structure';

  /**
   * Barrera emocional principal reportada
   */
  emotionalBarrier: 'anxiety' | 'guilt' | 'frustration' | 'neutral' | 'motivated';

  // === TCC ADAPTATIVO (configurado manualmente) ===

  /**
   * Técnicas TCC que se han identificado como efectivas
   * Actualizado periódicamente basado en feedback del usuario
   */
  effectiveTechniques: Array<
    'micro_tasks' | 'gradual_exposure' | 'behavioral_activation' |
    'cognitive_restructuring' | 'time_blocking' | 'momentum_building'
  >;

  /**
   * Objetivos activos del usuario
   */
  activeGoals: string[];

  /**
   * Tips personalizados configurados por el usuario o terapeuta
   */
  customTips: string[];

  // === METADATA ===
  createdAt: Date;
  lastUpdated: Date;
}

// ============================================================================
// EXPOSICIÓN GRADUAL (V9)
// ============================================================================

export type ExposureLevel = 'observe' | 'approach' | 'touch' | 'act' | 'complete';

/**
 * Progreso de exposición gradual por espacio
 * Permite trackear el avance del usuario en enfrentar espacios difíciles
 */
export interface ExposureProgress {
  id?: number;
  userId: string;
  space: string;  // 'bedroom', 'kitchen', etc.

  // Progreso actual
  currentLevel: ExposureLevel;
  successCountAtLevel: number;  // Éxitos en el nivel actual

  // Historial
  completedLevels: ExposureLevel[];
  totalAttempts: number;
  totalSuccesses: number;

  // Métricas de ansiedad (opcional, 1-10)
  initialAnxietyLevel?: number;
  currentAnxietyLevel?: number;

  // Metadata
  startedAt: Date;
  lastAttempt?: Date;
  lastSuccess?: Date;
}

// ============================================================================
// REESTRUCTURACIÓN COGNITIVA (V9)
// ============================================================================

export type CognitivePattern =
  // Patrones originales
  | 'all_or_nothing'      // Pensamiento blanco/negro
  | 'fortune_telling'     // Predecir el futuro negativamente
  | 'magnification'       // Exagerar problemas
  | 'should_statements'   // Reglas rígidas con "debería"
  | 'emotional_reasoning' // Creer algo porque lo siento
  | 'mind_reading'        // Asumir qué piensan otros
  // Nuevos patrones (V13)
  | 'mental_filter'           // Enfocarse solo en lo negativo
  | 'disqualifying_positive'  // Invalidar lo positivo con "pero..."
  | 'personalization'         // Asumir culpa excesiva
  | 'labeling'                // Etiquetas negativas globales ("soy un desastre")
  | 'overgeneralization';     // Un evento = patrón permanente

/**
 * Registro de intervenciones de reestructuración cognitiva
 */
export interface CognitiveReframeLog {
  id?: number;
  userId: string;
  timestamp: Date;

  // El pensamiento identificado
  thoughtId: string;
  pattern: CognitivePattern;
  originalThought: string;

  // La intervención
  reframeShown: string;
  actionSuggested: string;

  // Resultado
  userResponse: 'accepted' | 'dismissed' | 'tried_another';
  helpedAfterAction?: boolean;  // ¿Ayudó después de actuar?

  // Contexto
  barrier?: string;
  emotionalState?: string;
}

/**
 * Patrones cognitivos frecuentes por usuario (aprendidos)
 */
export interface UserCognitivePatterns {
  userId: string;

  // Patrones más frecuentes (ordenados por frecuencia)
  frequentPatterns: Array<{
    pattern: CognitivePattern;
    count: number;
    helpfulReframes: number;
  }>;

  // Pensamientos específicos que aparecen frecuentemente
  recurringThoughts: string[];

  // Reframes que han funcionado
  effectiveReframes: string[];

  lastUpdated: Date;
}

// ============================================================================
// ACTIVACIÓN CONDUCTUAL LOG (V9)
// ============================================================================

/**
 * Registro detallado del ciclo Estado → Acción → Estado
 * Permite trackear el impacto real de la activación conductual
 */
export interface BehavioralActivationLog {
  id?: number;
  userId: string;
  timestamp: Date;

  // Estado PRE-acción
  preActionMood: MoodLevel;
  preActionEnergy: 'very_low' | 'low' | 'medium' | 'high';
  preActionThought?: string;

  // La acción
  actionType: 'micro_task' | 'exposure' | 'planned_activity' | 'cognitive_reframe';
  actionId?: string;  // ID de la tarea/exposición si aplica
  actionDescription: string;
  plannedDuration: number;
  actualDuration?: number;

  // Estado POST-acción
  postActionMood?: MoodLevel;
  postActionEnergy?: 'very_low' | 'low' | 'medium' | 'high';
  postActionReflection?: string;

  // Métricas calculadas
  moodChange?: number;  // -4 a +4
  energyChange?: number;  // -3 a +3
  completed: boolean;
}

// ============================================================================
// ACTIVITY SCHEDULING (V10) - Planificación Estructurada TCC
// ============================================================================

export type TimeSlot = 'early_morning' | 'morning' | 'midday' | 'afternoon' | 'evening' | 'night';
export type EnergyLevel = 'very_low' | 'low' | 'medium' | 'high' | 'very_high';
export type ScheduleStatus = 'planned' | 'in_progress' | 'completed' | 'skipped' | 'rescheduled';

/**
 * Mapeo de TimeSlot a rangos horarios
 */
export const TIME_SLOT_RANGES: Record<TimeSlot, { start: number; end: number; label: string }> = {
  early_morning: { start: 5, end: 8, label: '5:00 - 8:00' },
  morning: { start: 8, end: 12, label: '8:00 - 12:00' },
  midday: { start: 12, end: 14, label: '12:00 - 14:00' },
  afternoon: { start: 14, end: 18, label: '14:00 - 18:00' },
  evening: { start: 18, end: 21, label: '18:00 - 21:00' },
  night: { start: 21, end: 24, label: '21:00 - 00:00' }
};

/**
 * Actividad planificada individual dentro de un schedule
 */
export interface ScheduledActivity {
  id: string;
  title: string;
  description?: string;

  // Tiempo
  timeSlot: TimeSlot;
  specificTime?: string;  // Hora específica opcional "14:30"
  estimatedMinutes: number;

  // Tipo y categoría
  activityType: 'task' | 'self_care' | 'exercise' | 'social' | 'rest' | 'custom';
  linkedTaskId?: string;  // Si es una tarea de la biblioteca

  // Energía requerida/esperada
  requiredEnergy: EnergyLevel;

  // Estado y seguimiento
  status: ScheduleStatus;
  completedAt?: Date;
  actualMinutes?: number;

  // TCC: Predicciones vs Realidad
  predictedMood?: MoodLevel;
  actualMood?: MoodLevel;
  predictedDifficulty?: number;  // 1-10
  actualDifficulty?: number;  // 1-10

  // Notas
  userNotes?: string;
  skipReason?: string;
}

/**
 * Schedule diario completo
 * Un registro por día por usuario
 */
export interface ActivitySchedule {
  id?: number;
  userId: string;

  // Fecha del schedule (sin hora, solo día)
  date: Date;

  // Actividades planificadas
  activities: ScheduledActivity[];

  // Estado general del día
  dayStatus: 'planning' | 'active' | 'completed' | 'partially_completed';

  // Energía del día (detectada o reportada)
  morningEnergyLevel?: EnergyLevel;
  currentEnergyLevel?: EnergyLevel;

  // Métricas del día
  plannedActivities: number;
  completedActivities: number;
  totalPlannedMinutes: number;
  totalActualMinutes: number;

  // TCC: Análisis post-día
  overallMoodStart?: MoodLevel;
  overallMoodEnd?: MoodLevel;
  dayReflection?: string;
  lessonsLearned?: string[];

  // Metadata
  createdAt: Date;
  lastModified: Date;
}

/**
 * Plantillas de schedule reutilizables
 */
export interface ScheduleTemplate {
  id?: number;
  userId: string;

  name: string;
  description?: string;

  // Tipo de plantilla
  templateType: 'weekday' | 'weekend' | 'low_energy' | 'high_energy' | 'custom';

  // Actividades base (sin fechas específicas)
  activities: Omit<ScheduledActivity, 'id' | 'status' | 'completedAt' | 'actualMinutes' | 'actualMood' | 'actualDifficulty'>[];

  // Uso
  timesUsed: number;
  lastUsed?: Date;
  avgCompletionRate?: number;

  // Metadata
  createdAt: Date;
  isDefault?: boolean;
}

// ============================================================================
// THOUGHT DETECTIVE - Registro de Pensamientos TCC (V11)
// ============================================================================

/**
 * Tipo de emoción para el registro de pensamientos
 */
export type ThoughtEmotion =
  | 'anxious'
  | 'sad'
  | 'frustrated'
  | 'guilty'
  | 'overwhelmed'
  | 'angry'
  | 'hopeless'
  | 'ashamed';

/**
 * Categoría de situación que disparó el pensamiento
 */
export type SituationCategory =
  | 'task_avoidance'    // Evitar una tarea
  | 'mess_overwhelm'    // Abrumado por el desorden
  | 'comparison'        // Compararse con otros
  | 'time_pressure'     // Presión de tiempo
  | 'perfectionism'     // No poder hacerlo perfecto
  | 'failure'           // Sentir que fallé
  | 'social'            // Relacionado con otros
  | 'self_criticism'    // Autocrítica
  | 'other';

/**
 * Estado del registro de pensamiento
 */
export type ThoughtRecordStatus = 'draft' | 'investigating' | 'reframed' | 'bloomed';

/**
 * Registro completo de un pensamiento (El Detective)
 */
export interface ThoughtRecord {
  id?: number;
  userId: string;
  timestamp: Date;

  // === PASO 1: LA ESCENA (Situación) ===
  situation: string;
  situationCategory: SituationCategory;

  // === PASO 2: LA PISTA EMOCIONAL (Emoción) ===
  emotion: ThoughtEmotion;
  emotionIntensityBefore: number; // 1-10

  // === PASO 3: EL SOSPECHOSO (Pensamiento Automático) ===
  automaticThought: string;
  detectedPattern: CognitivePattern;

  // === PASO 4: LA INVESTIGACIÓN (Cuestionamiento Socrático) ===
  investigation: {
    // Pregunta 1: ¿Qué evidencia hay a favor?
    evidenceFor?: string;
    // Pregunta 2: ¿Qué evidencia hay en contra?
    evidenceAgainst?: string;
    // Pregunta 3: ¿Qué le dirías a un amigo?
    friendAdvice?: string;
    // Pregunta 4: ¿Cuál es el peor/mejor escenario realista?
    worstCase?: string;
    bestCase?: string;
    realisticCase?: string;
  };

  // === PASO 5: EL VEREDICTO (Pensamiento Adaptativo) ===
  adaptiveThought: string;
  emotionIntensityAfter: number; // 1-10

  // === ACCIÓN TOMADA ===
  actionTaken?: string;
  actionCompleted?: boolean;

  // === METÁFORA DEL JARDÍN ===
  // La "mala hierba" se convierte en "flor" cuando el usuario completa el proceso
  gardenStatus: 'weed' | 'seed' | 'sprout' | 'flower';

  // === METADATA ===
  status: ThoughtRecordStatus;
  completedAt?: Date;
  moodImprovementScore?: number; // Calculado: emotionIntensityBefore - emotionIntensityAfter
}

/**
 * Estadísticas del Jardín Mental del usuario
 */
export interface MentalGardenStats {
  userId: string;

  // Contadores del jardín
  totalWeeds: number;          // Pensamientos sin procesar
  totalSeeds: number;          // En proceso de investigación
  totalSprouts: number;        // Reencuadrados pero no probados
  totalFlowers: number;        // Completamente transformados

  // Patrones más frecuentes
  topPatterns: Array<{
    pattern: CognitivePattern;
    count: number;
    successfulReframes: number;
  }>;

  // Emociones más frecuentes
  topEmotions: Array<{
    emotion: ThoughtEmotion;
    count: number;
    avgImprovement: number;
  }>;

  // Situaciones más frecuentes
  topSituations: Array<{
    category: SituationCategory;
    count: number;
  }>;

  // Métricas generales
  avgMoodImprovement: number;
  totalInvestigations: number;
  streakDays: number;
  lastActivityDate?: Date;

  // Logros desbloqueados
  achievements: string[];

  lastUpdated: Date;
}

/**
 * Preguntas socráticas personalizadas que han funcionado
 */
export interface EffectiveSocraticQuestions {
  userId: string;

  // Preguntas que han resultado en mayor mejora de ánimo
  effectiveQuestions: Array<{
    question: string;
    pattern: CognitivePattern;
    timesUsed: number;
    avgMoodImprovement: number;
  }>;

  lastUpdated: Date;
}

// ============================================================================
// TCC ENGINE - Sistema Unificado de Barreras e Intervenciones (V12)
// ============================================================================

/**
 * Categorías de barreras unificadas
 * Usadas en TODA la aplicación para consistencia
 */
export type BarrierCategory = 'cognitive' | 'emotional' | 'behavioral' | 'environmental' | 'physical';

/**
 * Técnicas TCC disponibles
 */
export type TCCTechnique =
  | 'behavioral_activation'      // Activación conductual
  | 'gradual_exposure'           // Exposición gradual
  | 'cognitive_restructuring'    // Reestructuración cognitiva (Detective)
  | 'activity_scheduling'        // Planificación de actividades
  | 'functional_analysis'        // Análisis funcional ABC
  | 'micro_tasks'                // Micro-tareas (ya implementado)
  | 'momentum_building'          // Construir momentum
  | 'self_compassion'            // Auto-compasión
  | 'problem_solving'            // Resolución de problemas
  | 'relaxation';                // Técnicas de relajación

/**
 * Barrera unificada con metadatos para el motor TCC
 */
export interface UnifiedBarrier {
  id: string;

  // Clasificación
  category: BarrierCategory;
  name: string;
  description: string;

  // Síntomas/indicadores que detectan esta barrera
  indicators: string[];

  // Técnicas recomendadas (ordenadas por efectividad)
  recommendedTechniques: TCCTechnique[];

  // Preguntas de detección
  detectionQuestions: string[];

  // Mensajes de validación emocional
  validationMessages: string[];

  // Emojis para UI
  emoji: string;
  color: string;
}

/**
 * Análisis Funcional ABC
 * Antecedente → Comportamiento → Consecuencia
 */
export interface FunctionalAnalysis {
  id?: number;
  userId: string;
  timestamp: Date;

  // A - Antecedente (Situación disparadora)
  antecedent: {
    situation: string;
    location?: string;
    timeOfDay?: TimeSlot;
    peopleInvolved?: string[];
    internalTrigger?: string;  // Pensamiento, emoción, sensación física
    externalTrigger?: string;  // Evento externo
  };

  // B - Behavior (Comportamiento/Conducta)
  behavior: {
    description: string;
    type: 'avoidance' | 'procrastination' | 'escape' | 'compulsion' | 'other';
    duration?: number;  // Minutos
    intensity: 1 | 2 | 3 | 4 | 5;  // 1=leve, 5=muy intenso
  };

  // C - Consequence (Consecuencia)
  consequence: {
    shortTerm: {
      feeling: string;
      relief: boolean;  // ¿Hubo alivio inmediato?
      reliefLevel?: 1 | 2 | 3 | 4 | 5;
    };
    longTerm?: {
      feeling: string;
      problemWorsened: boolean;
      newProblemsCreated?: string[];
    };
  };

  // Análisis y aprendizaje
  insights?: {
    patternIdentified?: string;
    maintainingFactors?: string[];  // Qué mantiene el comportamiento
    alternativeBehaviors?: string[];
  };

  // Intervención sugerida por el motor
  suggestedIntervention?: {
    technique: TCCTechnique;
    reason: string;
    accepted: boolean;
  };

  // Metadata
  relatedBarrier?: string;
  linkedTaskId?: string;

  // ============================================================================
  // ✅ V17: DEEP ANALYSIS FIELDS (Persistencia directa - Fase 1 Mejora)
  // ============================================================================

  /**
   * Función del comportamiento detectada por DeepFunctionalAnalysis.
   * Ahora se persiste directamente para acceso rápido.
   */
  deepAnalysis?: {
    /** Función que cumple el comportamiento */
    behaviorFunction: BehaviorFunctionType;
    /** Confianza en la detección (0-100) */
    behaviorFunctionConfidence: number;

    /** Tipo de refuerzo que mantiene el comportamiento */
    reinforcementType: ReinforcementType;
    /** Confianza en el tipo de refuerzo (0-100) */
    reinforcementConfidence: number;

    /** Fortaleza del ciclo de mantenimiento */
    cycleStrength: 'weak' | 'moderate' | 'strong' | 'very_strong';

    /** Puntos identificados para romper el ciclo */
    breakingPoints: string[];

    /** Factores que mantienen el comportamiento */
    maintenanceFactors: string[];

    /** Patrones cognitivos detectados en este análisis */
    linkedCognitivePatterns: Array<{
      pattern: CognitivePattern;
      connection: string;
      confidence: number;  // 0-100
    }>;

    /** ID del ThoughtRecord auto-generado (si aplica) */
    autoGeneratedThoughtRecordId?: number;

    /** Puntos ganados por este análisis */
    pointsEarned: number;
  };
}

/**
 * Jerarquía de Exposición para un objetivo específico
 */
export interface ExposureHierarchy {
  id?: number;
  userId: string;

  // Objetivo de la jerarquía
  targetBehavior: string;  // Ej: "Limpiar mi habitación completa"
  targetSpace?: string;    // Ej: "bedroom"

  // Niveles de la jerarquía (ordenados de menor a mayor dificultad)
  levels: ExposureHierarchyLevel[];

  // Progreso general
  currentLevelIndex: number;
  startedAt: Date;
  completedAt?: Date;

  // Métricas
  totalAttempts: number;
  totalSuccesses: number;
  avgAnxietyReduction: number;

  // Estado
  status: 'active' | 'paused' | 'completed' | 'abandoned';
}

export interface ExposureHierarchyLevel {
  id: string;
  order: number;

  // Descripción del nivel
  description: string;

  // Predicciones del usuario
  predictedAnxiety: number;  // 0-100 SUDS
  predictedDifficulty: number;  // 1-10

  // Resultados reales
  attempts: Array<{
    date: Date;
    anxietyBefore: number;
    anxietyAfter: number;
    completed: boolean;
    notes?: string;
    copingStrategiesUsed?: string[];
  }>;

  // Estado
  status: 'locked' | 'available' | 'in_progress' | 'completed';
  completedAt?: Date;

  // Criterio de éxito (ej: 3 intentos exitosos con ansiedad < 30)
  successCriteria: {
    minAttempts: number;
    maxAnxietyThreshold: number;
  };
}

/**
 * Registro de intervención TCC
 * Trackea qué técnica se usó y su efectividad
 */
export interface TCCInterventionLog {
  id?: number;
  userId: string;
  timestamp: Date;

  // Contexto
  context: {
    route: RouteType;
    barrier?: string;
    mood: MoodLevel;
    energy: EnergyLevel;
    timeOfDay: TimeSlot;
  };

  // Intervención
  technique: TCCTechnique;
  techniqueVariant?: string;  // Sub-tipo si aplica
  suggestedByEngine: boolean;
  userChoseAlternative: boolean;

  // Resultados
  completed: boolean;
  moodBefore: MoodLevel;
  moodAfter?: MoodLevel;
  effectivenessRating?: 1 | 2 | 3 | 4 | 5;  // Rating del usuario

  // Vinculación
  linkedTaskId?: string;
  linkedThoughtRecordId?: number;
  linkedExposureId?: number;
  linkedAnalysisId?: number;

  // Feedback
  userFeedback?: string;
  wouldUseAgain?: boolean;
}

/**
 * Perfil de efectividad TCC del usuario
 * Aprende qué técnicas funcionan mejor para cada usuario
 */
export interface TCCEffectivenessProfile {
  userId: string;

  // Efectividad por técnica
  techniqueEffectiveness: Record<TCCTechnique, {
    timesUsed: number;
    timesCompleted: number;
    avgMoodImprovement: number;
    avgEffectivenessRating: number;
    bestContexts: Array<{
      route: RouteType;
      timeOfDay: TimeSlot;
      successRate: number;
    }>;
  }>;

  // Efectividad por barrera
  barrierResponses: Record<string, {
    barrierId: string;
    mostEffectiveTechnique: TCCTechnique;
    techniquesTriedAndFailed: TCCTechnique[];
    avgResolutionTime: number;  // Minutos
  }>;

  // Patrones detectados
  patterns: {
    bestTimeForInterventions: TimeSlot;
    preferredTechniqueStyle: 'action_first' | 'thinking_first' | 'feeling_first';
    avgSessionsToImprovement: number;
    resistanceToNewTechniques: 'low' | 'medium' | 'high';
  };

  lastUpdated: Date;
}

// ============================================================================
// RELAXATION SESSIONS (V13)
// ============================================================================

/**
 * Tipo de técnica de relajación
 */
export type RelaxationTechnique = 'breathing' | 'grounding' | 'body_scan' | 'visualization';

/**
 * Registro de sesión de relajación para la base de datos
 */
export interface RelaxationSessionDB {
  id?: number;
  userId: string;
  timestamp: Date;

  // Técnica usada
  technique: RelaxationTechnique;
  exerciseVariant?: string;

  // Métricas
  duration: number;            // segundos
  completed: boolean;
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
  groundingResponses?: string[];
  safePlaceChosen?: string;
}

// ============================================================================
// PROBLEM SOLVING SESSIONS (V14)
// ============================================================================

export type ProblemCategory = 'home' | 'personal' | 'work' | 'relationships' | 'health' | 'finances' | 'other';
export type ActionTiming = 'now' | '5min' | 'today' | 'tomorrow';
export type ProblemSolvingStatus = 'in_progress' | 'planned' | 'executing' | 'completed' | 'abandoned';

export interface SolutionIdeaDB {
  id: string;
  text: string;
  feasibility: number;
  effectiveness: number;
  score: number;
  isFromABC?: boolean;
}

export interface ProblemSolvingSessionDB {
  id?: number;
  userId: string;
  timestamp: Date;

  // Origen
  linkedThoughtRecordId?: number;
  linkedFunctionalAnalysisId?: number;

  // Fase 1: Definición
  problemDescription: string;
  category: ProblemCategory;
  severityBefore: number;

  // Fase 2: Perspectiva
  perspectiveGained: boolean;
  oneYearImportance?: number;
  isSolvable: 'yes' | 'partially' | 'no';
  whatIfNothing?: string;

  // Fase 3: Meta
  smartGoal: string;

  // Fase 4: Ideas
  ideas: SolutionIdeaDB[];

  // Fase 5: Evaluación
  chosenSolution: string;
  chosenSolutionIndex: number;
  potentialObstacle?: string;
  planB?: string;

  // Fase 6: Plan
  firstStep: string;
  scheduledFor: ActionTiming;
  scheduledTime?: Date;

  // Seguimiento
  firstStepStarted: boolean;
  firstStepStartedAt?: Date;
  firstStepCompleted: boolean;
  firstStepCompletedAt?: Date;
  solutionFullyImplemented: boolean;
  implementedAt?: Date;

  // Post-implementación
  severityAfter?: number;
  satisfactionRating?: 1 | 2 | 3 | 4 | 5;
  lessonsLearned?: string;
  wouldUseAgain?: boolean;

  // Métricas
  totalIdeasGenerated: number;
  timeSpentSeconds: number;
  status: ProblemSolvingStatus;
}

// ============================================================================
// DEEP FUNCTIONAL ANALYSIS INSIGHTS (V15)
// ============================================================================

/**
 * Tipos de función del comportamiento (detectados por DeepFunctionalAnalysis)
 */
export type BehaviorFunctionType =
  | 'escape_discomfort'
  | 'avoid_failure'
  | 'avoid_judgment'
  | 'maintain_control'
  | 'reduce_anxiety'
  | 'preserve_energy'
  | 'delay_decision'
  | 'seek_comfort'
  | 'protect_self_esteem';

/**
 * Tipos de refuerzo (TCC)
 */
export type ReinforcementType =
  | 'positive_reinforcement'
  | 'negative_reinforcement'
  | 'automatic_positive'
  | 'automatic_negative';

/**
 * Insight profundo de un análisis funcional
 * Persiste los resultados del DeepFunctionalAnalysis service
 */
export interface DeepAnalysisInsight {
  id?: number;
  userId: string;
  functionalAnalysisId: number;  // FK a FunctionalAnalysis
  timestamp: Date;

  // Resultados del análisis profundo
  behaviorFunction: BehaviorFunctionType;
  behaviorFunctionConfidence: number;  // 0-100
  reinforcementType: ReinforcementType;
  reinforcementConfidence: number;  // 0-100

  // Ciclo de mantenimiento
  cycleStrength: 'weak' | 'moderate' | 'strong' | 'very_strong';
  breakingPoints: string[];  // Puntos para romper el ciclo
  maintenanceFactors: string[];

  // Patrones cognitivos relacionados
  linkedCognitivePatterns: Array<{
    pattern: CognitivePattern;
    connection: string;
    strength: number;  // 0-100
  }>;

  // Auto-generación de Thought Record
  autoGeneratedThoughtRecordId?: number;

  // Predicciones
  predictedFrequencyChange?: 'increase' | 'stable' | 'decrease';
  predictedNextOccurrence?: {
    timeSlot: TimeSlot;
    dayOfWeek: number;  // 0-6
    confidence: number;
  };

  // Metadata temporal
  hourOfDay: number;  // 0-23
  dayOfWeek: number;  // 0-6
  weekOfYear: number;
}

/**
 * Historial agregado de insights para comparación
 * Actualizado automáticamente al guardar nuevos insights
 */
export interface AnalysisPatternHistory {
  userId: string;

  // Contadores por función de comportamiento
  behaviorFunctionCounts: Record<BehaviorFunctionType, number>;

  // Contadores por tipo de refuerzo
  reinforcementTypeCounts: Record<ReinforcementType, number>;

  // Patrones temporales detectados
  peakHours: number[];  // Horas con más comportamientos problemáticos
  peakDays: number[];   // Días con más comportamientos problemáticos

  // Tendencias (últimos 30 días vs anteriores)
  trendData: {
    avoidanceCount30Days: number;
    avoidanceCountPrevious30Days: number;
    avgCycleStrengthRecent: number;
    avgCycleStrengthPrevious: number;
  };

  // Racha de autoconocimiento
  selfAwarenessStreak: number;
  longestSelfAwarenessStreak: number;
  lastAnalysisDate?: Date;

  // Puntos de autoconocimiento
  selfAwarenessPoints: number;

  lastUpdated: Date;
}

/**
 * Predicción generada por el sistema
 */
export interface BehaviorPrediction {
  id?: number;
  userId: string;
  createdAt: Date;

  // Predicción
  predictedBehaviorType: 'avoidance' | 'procrastination' | 'escape' | 'compulsion';
  predictedTimeSlot: TimeSlot;
  predictedDayOfWeek: number;
  predictedTrigger: string;
  confidence: number;  // 0-100

  // Validación
  wasAccurate?: boolean;
  actualOccurred?: boolean;
  actualTimestamp?: Date;

  // Intervención preventiva
  suggestedPrevention?: string;
  preventionUsed?: boolean;
  preventionEffective?: boolean;
}

// ============================================================================
// SELF-COMPASSION (V16) - Autocompasión TCC
// ============================================================================

/**
 * Los 3 componentes de la autocompasión (Kristin Neff)
 */
export type SelfCompassionComponent =
  | 'self_kindness'      // Amabilidad hacia uno mismo (vs autocrítica)
  | 'common_humanity'    // Humanidad compartida (vs aislamiento)
  | 'mindfulness';       // Atención plena (vs sobreidentificación)

/**
 * Tipo de situación que desencadena autocrítica
 */
export type SelfCriticismTrigger =
  | 'task_failure'           // No completar una tarea
  | 'perceived_laziness'     // Sentirse "perezoso"
  | 'comparison_others'      // Compararse con otros
  | 'mess_accumulation'      // Desorden acumulado
  | 'broken_promise'         // Promesa incumplida a uno mismo
  | 'time_wasted'            // Tiempo "perdido"
  | 'repeated_pattern'       // Patrón repetitivo
  | 'physical_state'         // Estado físico (cansancio, dolor)
  | 'emotional_reaction'     // Reacción emocional "exagerada"
  | 'other';

/**
 * Intensidad de la autocrítica
 */
export type SelfCriticismIntensity = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

/**
 * Estado del ejercicio de autocompasión
 */
export type SelfCompassionStatus = 'started' | 'in_progress' | 'completed' | 'abandoned';

/**
 * Registro de una sesión de autocompasión
 * Complementa al Detective de Pensamientos enfocándose en la relación con uno mismo
 */
export interface SelfCompassionSession {
  id?: number;
  userId: string;
  timestamp: Date;

  // ============================================
  // FASE 1: RECONOCER EL SUFRIMIENTO
  // ============================================
  suffering: {
    // ¿Qué situación difícil enfrentas?
    situation: string;
    trigger: SelfCriticismTrigger;

    // ¿Qué te dices a ti mismo? (voz crítica interna)
    selfCriticalThought: string;
    criticismIntensity: SelfCriticismIntensity;

    // ¿Cómo te hace sentir esa voz?
    emotionsFelt: string[];
    bodyFeelings?: string;  // ¿Dónde lo sientes en el cuerpo?
  };

  // ============================================
  // FASE 2: MINDFULNESS (Atención Plena)
  // ============================================
  mindfulness: {
    // Reconocer sin juzgar: "Esto es un momento de sufrimiento"
    acknowledgment: string;

    // ¿Qué emociones puedo nombrar sin resistirlas?
    namedEmotions: string[];

    // Nivel de sobreidentificación antes (1-10)
    overIdentificationBefore: number;

    // Nivel después del ejercicio (1-10)
    overIdentificationAfter?: number;
  };

  // ============================================
  // FASE 3: HUMANIDAD COMPARTIDA
  // ============================================
  commonHumanity: {
    // "Otros también sienten esto cuando..."
    sharedExperience: string;

    // ¿Qué tan aislado te sentías antes? (1-10)
    isolationBefore: number;

    // ¿Qué tan aislado te sientes ahora? (1-10)
    isolationAfter?: number;

    // Frase de conexión elegida/creada
    connectionPhrase?: string;
  };

  // ============================================
  // FASE 4: AMABILIDAD HACIA UNO MISMO
  // ============================================
  selfKindness: {
    // ¿Qué le dirías a un amigo en esta situación?
    friendAdvice: string;

    // ¿Puedes decirte lo mismo a ti?
    selfMessage: string;

    // Frase de autocompasión elegida/personalizada
    compassionPhrase: string;

    // ¿Qué gesto amable puedes hacerte? (acción concreta)
    kindAction?: string;
    kindActionCompleted?: boolean;

    // Nivel de autocrítica después (1-10)
    selfCriticismAfter?: SelfCriticismIntensity;
  };

  // ============================================
  // CONEXIONES CON OTROS MÓDULOS
  // ============================================
  connections: {
    // Si vino de un Thought Record
    linkedThoughtRecordId?: number;

    // Si vino de un Análisis ABC
    linkedFunctionalAnalysisId?: number;

    // Si detectamos un patrón cognitivo relacionado
    relatedCognitivePatterns?: CognitivePattern[];

    // Comportamiento que intentaba cambiar
    relatedBehaviorType?: 'avoidance' | 'procrastination' | 'escape' | 'compulsion';
  };

  // ============================================
  // MÉTRICAS Y METADATA
  // ============================================
  metrics: {
    // Cambio en autocrítica (negativo = mejora)
    criticismChange: number;

    // Cambio en aislamiento (negativo = mejora)
    isolationChange: number;

    // Cambio en sobreidentificación (negativo = mejora)
    overIdentificationChange: number;

    // Puntuación general de mejora
    overallImprovement: number;

    // Tiempo dedicado (segundos)
    timeSpentSeconds: number;
  };

  status: SelfCompassionStatus;
  completedAt?: Date;
}

/**
 * Frases de autocompasión predefinidas/personalizadas
 */
export interface CompassionPhrase {
  id?: number;
  userId: string;

  // Texto de la frase
  text: string;

  // Componente al que pertenece
  component: SelfCompassionComponent;

  // Origen
  source: 'predefined' | 'user_created' | 'ai_suggested';

  // Efectividad (basada en uso)
  timesUsed: number;
  avgEffectiveness: number;  // Promedio de mejora cuando se usa

  // Si es favorita
  isFavorite: boolean;

  createdAt: Date;
}

/**
 * Estadísticas de autocompasión del usuario
 */
export interface SelfCompassionStats {
  userId: string;

  // Totales
  totalSessions: number;
  completedSessions: number;

  // Por trigger más frecuente
  topTriggers: Array<{
    trigger: SelfCriticismTrigger;
    count: number;
    avgImprovement: number;
  }>;

  // Mejoras promedio
  avgCriticismReduction: number;
  avgIsolationReduction: number;
  avgOverIdentificationReduction: number;

  // Componente más efectivo para este usuario
  mostEffectiveComponent: SelfCompassionComponent;

  // Frases favoritas
  favoritePhrasesCount: number;

  // Racha
  compassionStreak: number;
  longestCompassionStreak: number;
  lastSessionDate?: Date;

  // Puntos
  compassionPoints: number;

  // Logros
  achievements: string[];

  lastUpdated: Date;
}

/**
 * Perfil de voz crítica interna del usuario
 * Detectado automáticamente de las sesiones
 */
export interface InnerCriticProfile {
  userId: string;

  // Temas recurrentes de la voz crítica
  recurringThemes: string[];

  // Frases críticas más comunes (detectadas)
  commonCriticalPhrases: string[];

  // Triggers más frecuentes
  primaryTriggers: SelfCriticismTrigger[];

  // Patrón: ¿Cuándo es más fuerte la voz crítica?
  peakTimes: TimeSlot[];
  peakDays: number[];  // 0-6

  // Conexión con patrones cognitivos
  linkedCognitivePatterns: CognitivePattern[];

  // Nivel base de autocrítica (1-10)
  baselineSelfCriticism: number;

  // Evolución del nivel base (por semana)
  weeklyBaselineTrend: Array<{
    weekNumber: number;
    avgCriticism: number;
  }>;

  lastUpdated: Date;
}

// ============================================================================
// ✅ V17: USER TECHNIQUE EFFECTIVENESS (Fase 1 Mejora)
// ============================================================================

/**
 * Tracking de efectividad de técnicas TCC por usuario.
 * Permite recomendaciones personalizadas basadas en historial real.
 *
 * Esta tabla complementa tccEffectivenessProfiles con datos más detallados.
 */
export interface UserTechniqueEffectiveness {
  id?: number;
  userId: string;
  technique: TCCTechnique;

  // === MÉTRICAS DE USO ===
  /** Veces que se usó esta técnica */
  timesUsed: number;
  /** Veces que se completó */
  timesCompleted: number;
  /** Veces que se abandonó */
  timesAbandoned: number;

  // === MÉTRICAS DE EFECTIVIDAD ===
  /** Mejora promedio de mood (-4 a +4) */
  avgMoodImprovement: number;
  /** Desviación estándar de mejora */
  moodImprovementStdDev: number;
  /** Rating promedio dado por el usuario (1-5) */
  avgUserRating: number;

  // === CONTEXTO ÓPTIMO ===
  /** Horas del día con mejor efectividad */
  bestHours: number[];  // 0-23
  /** Días de la semana con mejor efectividad */
  bestDays: number[];   // 0-6
  /** Emociones donde más funciona */
  bestForEmotions: ThoughtEmotion[];
  /** Barreras donde más funciona */
  bestForBarriers: string[];

  // === CONTEXTO SUBÓPTIMO ===
  /** Emociones donde menos funciona */
  avoidForEmotions: ThoughtEmotion[];
  /** Barreras donde menos funciona */
  avoidForBarriers: string[];

  // === PUNTUACIÓN FINAL ===
  /**
   * Puntuación de recomendación (0-100)
   * Calculada como: (completionRate * 40) + (moodImprovement * 30) + (userRating * 30)
   */
  recommendationScore: number;

  // === METADATA ===
  firstUsed: Date;
  lastUsed: Date;
  lastUpdated: Date;
}

/**
 * Historial individual de uso de técnica
 * Para calcular métricas de UserTechniqueEffectiveness
 */
export interface TechniqueUsageRecord {
  id?: number;
  userId: string;
  technique: TCCTechnique;
  timestamp: Date;

  // Contexto
  emotion?: ThoughtEmotion;
  barrier?: string;
  hourOfDay: number;  // 0-23
  dayOfWeek: number;  // 0-6

  // Resultados
  completed: boolean;
  moodBefore: MoodLevel;
  moodAfter?: MoodLevel;
  moodChange?: number;  // -4 a +4
  userRating?: 1 | 2 | 3 | 4 | 5;

  // Puntos ganados
  pointsEarned: number;

  // Duración real vs estimada
  estimatedMinutes: number;
  actualMinutes?: number;
}

// ============================================================================
// V18: BEHAVIORAL EXPERIMENTS (Experimentos Conductuales)
// ============================================================================

/**
 * Estado del experimento conductual
 */
export type ExperimentStatus = 'planning' | 'ready' | 'in_progress' | 'completed' | 'abandoned';

/**
 * Tipo de predicción del experimento
 */
export type PredictionType =
  | 'catastrophic'     // "Si hago X, sucederá algo terrible Y"
  | 'inability'        // "No seré capaz de hacer X"
  | 'rejection'        // "Otros me rechazarán si hago X"
  | 'judgment'         // "Otros pensarán mal de mí"
  | 'failure'          // "Fracasaré en X"
  | 'emotional'        // "Si hago X, no podré soportar la emoción"
  | 'custom';          // Predicción personalizada

/**
 * Nivel de creencia en la predicción (0-100%)
 */
export type BeliefLevel = number;

/**
 * Experimento Conductual Completo
 *
 * Técnica TCC fundamental para poner a prueba pensamientos automáticos
 * y creencias disfuncionales de forma estructurada.
 */
export interface BehavioralExperiment {
  id?: number;
  userId: string;
  status: ExperimentStatus;
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;

  // === FASE 1: PLANIFICACIÓN ===

  /**
   * El pensamiento automático o creencia a probar
   * Ej: "Si pido ayuda, los demás pensarán que soy incompetente"
   */
  beliefToTest: string;

  /**
   * Tipo de predicción (categorización TCC)
   */
  predictionType: PredictionType;

  /**
   * Nivel de creencia ANTES del experimento (0-100%)
   */
  beliefBefore: BeliefLevel;

  /**
   * Predicción específica: ¿Qué crees que sucederá?
   * Ej: "La persona se burlará de mí o me ignorará"
   */
  prediction: string;

  /**
   * ¿Qué tan probable crees que es la predicción? (0-100%)
   */
  predictionProbability: number;

  /**
   * Criterios para evaluar el resultado
   * Ej: ["La persona me ayuda", "La persona no se ríe", "No me siento humillado"]
   */
  successCriteria: string[];

  /**
   * El experimento: ¿Qué harás exactamente?
   * Ej: "Pediré ayuda a mi compañero con el informe"
   */
  experimentDescription: string;

  /**
   * ¿Cuándo realizarás el experimento?
   */
  scheduledDate?: Date;

  /**
   * Preparación: ¿Qué necesitas antes?
   */
  preparation?: string[];

  /**
   * Posibles obstáculos anticipados
   */
  anticipatedObstacles?: string[];

  /**
   * Estrategias de afrontamiento si el obstáculo ocurre
   */
  copingStrategies?: string[];

  // === FASE 2: EJECUCIÓN ===

  /**
   * ¿Se realizó el experimento?
   */
  wasExecuted: boolean;

  /**
   * Fecha real de ejecución
   */
  executedAt?: Date;

  /**
   * Si no se ejecutó, ¿por qué?
   */
  notExecutedReason?: string;

  /**
   * Dificultad percibida durante la ejecución (1-10)
   */
  executionDifficulty?: number;

  // === FASE 3: RESULTADOS ===

  /**
   * ¿Qué sucedió realmente?
   * Descripción objetiva del resultado
   */
  actualOutcome?: string;

  /**
   * Evaluación de criterios de éxito
   * true si se cumplió, false si no
   */
  criteriaResults?: boolean[];

  /**
   * ¿La predicción se cumplió? (parcialmente = some criteria met)
   */
  predictionFulfilled?: 'yes' | 'no' | 'partially';

  /**
   * Nivel de creencia DESPUÉS del experimento (0-100%)
   */
  beliefAfter?: BeliefLevel;

  /**
   * Cambio en la creencia (beliefAfter - beliefBefore)
   */
  beliefChange?: number;

  // === FASE 4: APRENDIZAJE ===

  /**
   * ¿Qué aprendiste de este experimento?
   */
  learnings?: string;

  /**
   * Nueva perspectiva o pensamiento alternativo
   */
  newPerspective?: string;

  /**
   * ¿Qué harías diferente la próxima vez?
   */
  improvements?: string;

  /**
   * Nivel de sorpresa con el resultado (1-5)
   * 1 = esperaba esto, 5 = muy sorprendido
   */
  surpriseLevel?: 1 | 2 | 3 | 4 | 5;

  // === CONEXIONES ===

  /**
   * ID del ThoughtRecord relacionado (si existe)
   */
  linkedThoughtRecordId?: number;

  /**
   * ID del FunctionalAnalysis relacionado (si existe)
   */
  linkedFunctionalAnalysisId?: number;

  /**
   * Emoción principal asociada
   */
  emotion?: ThoughtEmotion;

  /**
   * Barrera asociada
   */
  barrier?: string;

  // === GAMIFICACIÓN ===

  /**
   * Puntos ganados por este experimento
   */
  pointsEarned: number;

  /**
   * Bonus especiales ganados
   */
  bonuses?: Array<{
    type: 'courage' | 'insight' | 'belief_shift' | 'completion' | 'streak';
    description: string;
    points: number;
  }>;

  // === MOOD TRACKING ===

  moodBefore?: MoodLevel;
  moodAfter?: MoodLevel;
  moodChange?: number;
}

/**
 * Historial de creencias del usuario
 * Trackea cómo cambian las creencias a lo largo del tiempo
 */
export interface BeliefTrackingHistory {
  id?: number;
  userId: string;
  beliefText: string;
  experimentIds: number[];

  /** Historial de niveles de creencia con timestamps */
  history: Array<{
    date: Date;
    level: BeliefLevel;
    experimentId?: number;
    trigger: 'experiment' | 'manual' | 'session';
  }>;

  /** Nivel actual de creencia */
  currentLevel: BeliefLevel;

  /** Cambio total desde el primer registro */
  totalChange: number;

  firstRecorded: Date;
  lastUpdated: Date;
}

// ============================================================================
// BASE DE DATOS
// ============================================================================

export class HomeFlowDatabase extends Dexie {
  users!: Table<User, string>;  // ✅ V8: Tabla central de usuarios
  onboarding!: Table<OnboardingData, string>;
  rooms!: Table<Room, string>;
  tasks!: Table<Task, string>;
  activityLogs!: Table<ActivityLog, string>;
  userProgress!: Table<UserProgress, string>;
  shoppingLists!: Table<ShoppingList, string>;
  frequentItems!: Table<FrequentItem, [string, string]>;
  userPatterns!: Table<UserPatterns, string>;
  userTCCProfiles!: Table<UserTCCProfile, number>;

  // ✅ V9: Tablas para técnicas TCC adicionales
  exposureProgress!: Table<ExposureProgress, number>;
  cognitiveRefameLogs!: Table<CognitiveReframeLog, number>;
  userCognitivePatterns!: Table<UserCognitivePatterns, string>;
  behavioralActivationLogs!: Table<BehavioralActivationLog, number>;

  // ✅ V10: Tablas para Activity Scheduling
  activitySchedules!: Table<ActivitySchedule, number>;
  scheduleTemplates!: Table<ScheduleTemplate, number>;

  // ✅ V11: Tablas para Thought Detective (Reestructuración Cognitiva Completa)
  thoughtRecords!: Table<ThoughtRecord, number>;
  mentalGardenStats!: Table<MentalGardenStats, string>;
  effectiveSocraticQuestions!: Table<EffectiveSocraticQuestions, string>;

  // ✅ V12: Tablas para TCC Engine (Motor Central)
  functionalAnalysis!: Table<FunctionalAnalysis, number>;
  exposureHierarchies!: Table<ExposureHierarchy, number>;
  tccInterventionLogs!: Table<TCCInterventionLog, number>;
  tccEffectivenessProfiles!: Table<TCCEffectivenessProfile, string>;

  // ✅ V13: Tablas para Wellness/Relaxation
  relaxationSessions!: Table<RelaxationSessionDB, number>;

  // ✅ V14: Tablas para Problem Solving
  problemSolvingSessions!: Table<ProblemSolvingSessionDB, number>;

  // ✅ V15: Tablas para Deep Functional Analysis
  deepAnalysisInsights!: Table<DeepAnalysisInsight, number>;
  analysisPatternHistory!: Table<AnalysisPatternHistory, string>;
  behaviorPredictions!: Table<BehaviorPrediction, number>;

  // ✅ V16: Tablas para Self-Compassion
  selfCompassionSessions!: Table<SelfCompassionSession, number>;
  compassionPhrases!: Table<CompassionPhrase, number>;
  selfCompassionStats!: Table<SelfCompassionStats, string>;
  innerCriticProfiles!: Table<InnerCriticProfile, string>;

  // ✅ V17: Tablas para User Technique Effectiveness
  userTechniqueEffectiveness!: Table<UserTechniqueEffectiveness, number>;
  techniqueUsageRecords!: Table<TechniqueUsageRecord, number>;

  // ✅ V18: Tablas para Behavioral Experiments
  behavioralExperiments!: Table<BehavioralExperiment, number>;
  beliefTrackingHistory!: Table<BeliefTrackingHistory, number>;

  constructor() {
    super('HomeFlowDB');
    
    // Versión 1: Schema inicial
    this.version(1).stores({
      onboarding: 'userId, completedAt',
      rooms: 'id, userId, type, enabled',
      tasks: 'id, category, room, effortLevel, isMicroTask',
      activityLogs: 'id, userId, taskId, startTime, completed',
      userProgress: 'userId, lastActivityDate',
    });
    
    // Versión 2: Añadir shopping y patterns
    this.version(2).stores({
      onboarding: 'userId, completedAt',
      rooms: 'id, userId, type, enabled',
      tasks: 'id, category, room, effortLevel, isMicroTask',
      activityLogs: 'id, userId, taskId, startTime, completed',
      userProgress: 'userId, lastActivityDate',
      shoppingLists: 'userId, lastModified',
      frequentItems: '[userId+name], userId, category, lastPurchased',
      userPatterns: 'userId',
    });

    // Versión 3: Añadir índice para tareas personalizadas
    this.version(3).stores({
      onboarding: 'userId, completedAt',
      rooms: 'id, userId, type, enabled',
      tasks: 'id, category, room, effortLevel, isMicroTask, createdByUser, isCustom',
      activityLogs: 'id, userId, taskId, startTime, completed',
      userProgress: 'userId, lastActivityDate',
      shoppingLists: 'userId, lastModified',
      frequentItems: '[userId+name], userId, category, lastPurchased',
      userPatterns: 'userId',
    });

    // Versión 4: Añadir perfiles TCC
    this.version(4).stores({
      onboarding: 'userId, completedAt',
      rooms: 'id, userId, type, enabled',
      tasks: 'id, category, room, effortLevel, isMicroTask, createdByUser, isCustom',
      activityLogs: 'id, userId, taskId, startTime, completed',
      userProgress: 'userId, lastActivityDate',
      shoppingLists: 'userId, lastModified',
      frequentItems: '[userId+name], userId, category, lastPurchased',
      userPatterns: 'userId',
      userTCCProfiles: '++id, userId, createdAt',
    });

    // Versión 5: Migrar campos de ActivityLog (emotionalStateBefore → moodBefore)
    // y OnboardingData (emotionalState → emotionalRoute)
    this.version(5).stores({
      // Schema sin cambios (IndexedDB no valida tipos en runtime)
      onboarding: 'userId, completedAt',
      rooms: 'id, userId, type, enabled',
      tasks: 'id, category, room, effortLevel, isMicroTask, createdByUser, isCustom',
      activityLogs: 'id, userId, taskId, startTime, completed',
      userProgress: 'userId, lastActivityDate',
      shoppingLists: 'userId, lastModified',
      frequentItems: '[userId+name], userId, category, lastPurchased',
      userPatterns: 'userId',
      userTCCProfiles: '++id, userId, createdAt',
    }).upgrade(async (trans) => {
      console.log('🔄 Migrando base de datos a V5: Actualizando tipos de ánimo...');

      // Migrar ActivityLogs
      const logs = await trans.table('activityLogs').toArray();
      let migratedLogs = 0;

      for (const log of logs) {
        const updates: any = {};
        let needsUpdate = false;

        // Migrar emotionalStateBefore → moodBefore
        if ('emotionalStateBefore' in log && !('moodBefore' in log)) {
          updates.moodBefore = log.emotionalStateBefore;
          needsUpdate = true;
        }

        // Migrar emotionalStateAfter → moodAfter
        if ('emotionalStateAfter' in log && !('moodAfter' in log)) {
          updates.moodAfter = log.emotionalStateAfter;
          needsUpdate = true;
        }

        if (needsUpdate) {
          await trans.table('activityLogs').update(log.id, updates);
          migratedLogs++;
        }
      }

      // Migrar OnboardingData
      const onboardings = await trans.table('onboarding').toArray();
      let migratedOnboarding = 0;

      for (const onboarding of onboardings) {
        if ('emotionalState' in onboarding && !('emotionalRoute' in onboarding)) {
          await trans.table('onboarding').update(onboarding.userId, {
            emotionalRoute: onboarding.emotionalState
          });
          migratedOnboarding++;
        }
      }

      console.log(`✅ Migración V5 completada:`);
      console.log(`   - ${migratedLogs} activity logs actualizados`);
      console.log(`   - ${migratedOnboarding} onboarding records actualizados`);
    });

    // Versión 6: Añadir índices compuestos para optimización de performance
    this.version(6).stores({
      onboarding: 'userId, completedAt',

      // Índices compuestos para búsquedas por userId+type
      rooms: 'id, userId, type, enabled, [userId+type]',

      // Índices para soft delete y filtros combinados
      tasks:
        'id, category, room, effortLevel, isMicroTask, ' +
        'createdByUser, isCustom, deleted, ' +
        '[category+deleted], [room+deleted], [effortLevel+deleted]',

      // Índices compuestos para queries frecuentes de logs
      activityLogs:
        'id, userId, taskId, startTime, completed, ' +
        '[userId+completed], [userId+startTime], ' +
        '[userId+completed+startTime], [taskId+completed]',

      userProgress: 'userId, lastActivityDate',

      shoppingLists: 'userId, lastModified',

      // Índice compuesto para búsquedas por userId+category
      frequentItems:
        '[userId+name], userId, category, lastPurchased, ' +
        '[userId+category]',

      userPatterns: 'userId',

      // Índice compuesto para búsquedas por userId+createdAt
      userTCCProfiles: '++id, userId, createdAt, [userId+createdAt]',
    });

    // Versión 7: Consolidar UserPatterns y UserTCCProfile (eliminar duplicación)
    this.version(7).stores({
      onboarding: 'userId, completedAt',
      rooms: 'id, userId, type, enabled, [userId+type]',
      tasks:
        'id, category, room, effortLevel, isMicroTask, ' +
        'createdByUser, isCustom, deleted, ' +
        '[category+deleted], [room+deleted], [effortLevel+deleted]',
      activityLogs:
        'id, userId, taskId, startTime, completed, ' +
        '[userId+completed], [userId+startTime], ' +
        '[userId+completed+startTime], [taskId+completed]',
      userProgress: 'userId, lastActivityDate',
      shoppingLists: 'userId, lastModified',
      frequentItems:
        '[userId+name], userId, category, lastPurchased, ' +
        '[userId+category]',
      userPatterns: 'userId, lastUpdated',
      userTCCProfiles: '++id, userId, createdAt, [userId+createdAt]',
    }).upgrade(async (trans) => {
      console.log('🔄 Migrando base de datos a V7: Consolidando UserPatterns y UserTCCProfile...');

      // === MIGRAR UserPatterns ===
      const patterns = await trans.table('userPatterns').toArray();
      let migratedPatterns = 0;

      for (const pattern of patterns) {
        const updates: any = {};
        let needsUpdate = false;

        // Migrar bestTimeOfDay → detectedEnergyPeakTime
        if ('bestTimeOfDay' in pattern && !('detectedEnergyPeakTime' in pattern)) {
          updates.detectedEnergyPeakTime = pattern.bestTimeOfDay;
          needsUpdate = true;
        }

        // Migrar avoidsTasksWith → avoidedTaskTypes
        if ('avoidsTasksWith' in pattern && !('avoidedTaskTypes' in pattern)) {
          updates.avoidedTaskTypes = pattern.avoidsTasksWith || [];
          needsUpdate = true;
        }

        // Añadir campos nuevos si no existen
        if (!('preferredTaskTypes' in pattern)) {
          updates.preferredTaskTypes = [];
          needsUpdate = true;
        }

        if (!('totalTasksCompleted' in pattern)) {
          updates.totalTasksCompleted = 0;
          needsUpdate = true;
        }

        if (!('consistencyScore' in pattern)) {
          updates.consistencyScore = 0;
          needsUpdate = true;
        }

        if (!('lastUpdated' in pattern)) {
          updates.lastUpdated = new Date();
          needsUpdate = true;
        }

        if (needsUpdate) {
          await trans.table('userPatterns').update(pattern.userId, updates);
          migratedPatterns++;
        }
      }

      // === MIGRAR UserTCCProfile ===
      const profiles = await trans.table('userTCCProfiles').toArray();
      let migratedProfiles = 0;

      for (const profile of profiles) {
        const updates: any = {};
        let needsUpdate = false;

        // Migrar energyPeakTime → reportedEnergyPeakTime
        if ('energyPeakTime' in profile && !('reportedEnergyPeakTime' in profile)) {
          updates.reportedEnergyPeakTime = profile.energyPeakTime;
          needsUpdate = true;
        }

        // Remover campos duplicados que ahora van a UserPatterns
        // (IndexedDB no requiere borrar campos, solo dejan de usarse)

        if (needsUpdate && profile.id) {
          await trans.table('userTCCProfiles').update(profile.id, updates);
          migratedProfiles++;
        }
      }

      console.log(`✅ Migración V7 completada:`);
      console.log(`   - ${migratedPatterns} user patterns actualizados`);
      console.log(`   - ${migratedProfiles} TCC profiles actualizados`);
      console.log(`   - Campos duplicados eliminados`);
      console.log(`   - UserPatterns: Solo datos detectados automáticamente`);
      console.log(`   - UserTCCProfile: Solo datos del cuestionario inicial`);
    });

    // ✅ Versión 8: Añadir tabla central de Users
    this.version(8).stores({
      users: 'id, createdAt, lastActive, isActive',  // ✅ Nueva tabla central
      onboarding: 'userId, completedAt',
      rooms: 'id, userId, type, enabled, [userId+type]',
      tasks:
        'id, category, room, effortLevel, isMicroTask, ' +
        'createdByUser, isCustom, deleted, ' +
        '[category+deleted], [room+deleted], [effortLevel+deleted]',
      activityLogs:
        'id, userId, taskId, startTime, completed, ' +
        '[userId+completed], [userId+startTime], ' +
        '[userId+completed+startTime], [taskId+completed]',
      userProgress: 'userId, lastActivityDate',
      shoppingLists: 'userId, lastModified',
      frequentItems:
        '[userId+name], userId, category, lastPurchased, ' +
        '[userId+category]',
      userPatterns: 'userId, lastUpdated',
      userTCCProfiles: '++id, userId, createdAt, [userId+createdAt]',
    }).upgrade(async (trans) => {
      console.log('🔄 Migrando base de datos a V8: Creando tabla central de Users...');

      // === CREAR TABLA USERS DESDE DATOS EXISTENTES ===
      const usersToCreate = new Set<string>();

      // Recopilar todos los userIds existentes de todas las tablas
      const [patterns, progress, profiles, onboardings] = await Promise.all([
        trans.table('userPatterns').toArray(),
        trans.table('userProgress').toArray(),
        trans.table('userTCCProfiles').toArray(),
        trans.table('onboarding').toArray(),
      ]);

      // Agregar userIds al set (elimina duplicados automáticamente)
      patterns.forEach((p: any) => usersToCreate.add(p.userId));
      progress.forEach((p: any) => usersToCreate.add(p.userId));
      profiles.forEach((p: any) => usersToCreate.add(p.userId));
      onboardings.forEach((o: any) => usersToCreate.add(o.userId));

      // Crear registros de User para cada userId único
      let createdUsers = 0;
      for (const userId of usersToCreate) {
        // Determinar createdAt basado en la fecha más antigua encontrada
        let createdAt = new Date();
        let lastActive = new Date();

        // Buscar fecha de creación en onboarding
        const onboarding = onboardings.find((o: any) => o.userId === userId);
        if (onboarding?.completedAt) {
          createdAt = new Date(onboarding.completedAt);
        }

        // Buscar última actividad en userProgress
        const userProg = progress.find((p: any) => p.userId === userId);
        if (userProg?.lastActivityDate) {
          lastActive = new Date(userProg.lastActivityDate);
        }

        const user: User = {
          id: userId,
          createdAt,
          lastActive,
          isActive: true,
        };

        await trans.table('users').add(user);
        createdUsers++;
      }

      console.log(`✅ Migración V8 completada:`);
      console.log(`   - ${createdUsers} usuarios creados en tabla central`);
      console.log(`   - Validación de userId ahora usa 1 query (antes 3)`);
      console.log(`   - CASCADE DELETE simplificado`);
    });

    // ✅ Versión 9: Añadir tablas para técnicas TCC (Exposición Gradual, Reestructuración Cognitiva, Activación Conductual)
    this.version(9).stores({
      users: 'id, createdAt, lastActive, isActive',
      onboarding: 'userId, completedAt',
      rooms: 'id, userId, type, enabled, [userId+type]',
      tasks:
        'id, category, room, effortLevel, isMicroTask, ' +
        'createdByUser, isCustom, deleted, ' +
        '[category+deleted], [room+deleted], [effortLevel+deleted]',
      activityLogs:
        'id, userId, taskId, startTime, completed, ' +
        '[userId+completed], [userId+startTime], ' +
        '[userId+completed+startTime], [taskId+completed]',
      userProgress: 'userId, lastActivityDate',
      shoppingLists: 'userId, lastModified',
      frequentItems:
        '[userId+name], userId, category, lastPurchased, ' +
        '[userId+category]',
      userPatterns: 'userId, lastUpdated',
      userTCCProfiles: '++id, userId, createdAt, [userId+createdAt]',

      // ✅ V9: Nuevas tablas para técnicas TCC
      exposureProgress: '++id, userId, space, [userId+space], lastAttempt',
      cognitiveRefameLogs: '++id, userId, timestamp, pattern, [userId+timestamp]',
      userCognitivePatterns: 'userId, lastUpdated',
      behavioralActivationLogs: '++id, userId, timestamp, actionType, completed, [userId+timestamp], [userId+actionType]',
    });

    // ✅ Versión 10: Añadir tablas para Activity Scheduling (Planificación Estructurada TCC)
    this.version(10).stores({
      users: 'id, createdAt, lastActive, isActive',
      onboarding: 'userId, completedAt',
      rooms: 'id, userId, type, enabled, [userId+type]',
      tasks:
        'id, category, room, effortLevel, isMicroTask, ' +
        'createdByUser, isCustom, deleted, ' +
        '[category+deleted], [room+deleted], [effortLevel+deleted]',
      activityLogs:
        'id, userId, taskId, startTime, completed, ' +
        '[userId+completed], [userId+startTime], ' +
        '[userId+completed+startTime], [taskId+completed]',
      userProgress: 'userId, lastActivityDate',
      shoppingLists: 'userId, lastModified',
      frequentItems:
        '[userId+name], userId, category, lastPurchased, ' +
        '[userId+category]',
      userPatterns: 'userId, lastUpdated',
      userTCCProfiles: '++id, userId, createdAt, [userId+createdAt]',
      exposureProgress: '++id, userId, space, [userId+space], lastAttempt',
      cognitiveRefameLogs: '++id, userId, timestamp, pattern, [userId+timestamp]',
      userCognitivePatterns: 'userId, lastUpdated',
      behavioralActivationLogs: '++id, userId, timestamp, actionType, completed, [userId+timestamp], [userId+actionType]',

      // ✅ V10: Activity Scheduling
      activitySchedules: '++id, userId, date, dayStatus, [userId+date], [userId+dayStatus]',
      scheduleTemplates: '++id, userId, templateType, name, [userId+templateType]',
    });

    // ✅ Versión 11: Añadir Thought Detective (Reestructuración Cognitiva Completa)
    this.version(11).stores({
      users: 'id, createdAt, lastActive, isActive',
      onboarding: 'userId, completedAt',
      rooms: 'id, userId, type, enabled, [userId+type]',
      tasks:
        'id, category, room, effortLevel, isMicroTask, ' +
        'createdByUser, isCustom, deleted, ' +
        '[category+deleted], [room+deleted], [effortLevel+deleted]',
      activityLogs:
        'id, userId, taskId, startTime, completed, ' +
        '[userId+completed], [userId+startTime], ' +
        '[userId+completed+startTime], [taskId+completed]',
      userProgress: 'userId, lastActivityDate',
      shoppingLists: 'userId, lastModified',
      frequentItems:
        '[userId+name], userId, category, lastPurchased, ' +
        '[userId+category]',
      userPatterns: 'userId, lastUpdated',
      userTCCProfiles: '++id, userId, createdAt, [userId+createdAt]',
      exposureProgress: '++id, userId, space, [userId+space], lastAttempt',
      cognitiveRefameLogs: '++id, userId, timestamp, pattern, [userId+timestamp]',
      userCognitivePatterns: 'userId, lastUpdated',
      behavioralActivationLogs: '++id, userId, timestamp, actionType, completed, [userId+timestamp], [userId+actionType]',
      activitySchedules: '++id, userId, date, dayStatus, [userId+date], [userId+dayStatus]',
      scheduleTemplates: '++id, userId, templateType, name, [userId+templateType]',

      // ✅ V11: Thought Detective
      thoughtRecords: '++id, userId, timestamp, status, gardenStatus, detectedPattern, [userId+timestamp], [userId+status], [userId+gardenStatus]',
      mentalGardenStats: 'userId, lastUpdated',
      effectiveSocraticQuestions: 'userId, lastUpdated',
    });

    // ✅ Versión 12: Añadir TCC Engine (Motor Central de Intervenciones)
    this.version(12).stores({
      users: 'id, createdAt, lastActive, isActive',
      onboarding: 'userId, completedAt',
      rooms: 'id, userId, type, enabled, [userId+type]',
      tasks:
        'id, category, room, effortLevel, isMicroTask, ' +
        'createdByUser, isCustom, deleted, ' +
        '[category+deleted], [room+deleted], [effortLevel+deleted]',
      activityLogs:
        'id, userId, taskId, startTime, completed, ' +
        '[userId+completed], [userId+startTime], ' +
        '[userId+completed+startTime], [taskId+completed]',
      userProgress: 'userId, lastActivityDate',
      shoppingLists: 'userId, lastModified',
      frequentItems:
        '[userId+name], userId, category, lastPurchased, ' +
        '[userId+category]',
      userPatterns: 'userId, lastUpdated',
      userTCCProfiles: '++id, userId, createdAt, [userId+createdAt]',
      exposureProgress: '++id, userId, space, [userId+space], lastAttempt',
      cognitiveRefameLogs: '++id, userId, timestamp, pattern, [userId+timestamp]',
      userCognitivePatterns: 'userId, lastUpdated',
      behavioralActivationLogs: '++id, userId, timestamp, actionType, completed, [userId+timestamp], [userId+actionType]',
      activitySchedules: '++id, userId, date, dayStatus, [userId+date], [userId+dayStatus]',
      scheduleTemplates: '++id, userId, templateType, name, [userId+templateType]',
      thoughtRecords: '++id, userId, timestamp, status, gardenStatus, detectedPattern, [userId+timestamp], [userId+status], [userId+gardenStatus]',
      mentalGardenStats: 'userId, lastUpdated',
      effectiveSocraticQuestions: 'userId, lastUpdated',

      // ✅ V12: TCC Engine
      functionalAnalysis: '++id, userId, timestamp, [userId+timestamp]',
      exposureHierarchies: '++id, userId, targetSpace, status, [userId+status], [userId+targetSpace]',
      tccInterventionLogs: '++id, userId, timestamp, technique, completed, [userId+timestamp], [userId+technique], [userId+completed]',
      tccEffectivenessProfiles: 'userId, lastUpdated',
    });

    // ✅ Versión 13: Añadir Wellness/Relaxation
    this.version(13).stores({
      users: 'id, createdAt, lastActive, isActive',
      onboarding: 'userId, completedAt',
      rooms: 'id, userId, type, enabled, [userId+type]',
      tasks:
        'id, category, room, effortLevel, isMicroTask, ' +
        'createdByUser, isCustom, deleted, ' +
        '[category+deleted], [room+deleted], [effortLevel+deleted]',
      activityLogs:
        'id, userId, taskId, startTime, completed, ' +
        '[userId+completed], [userId+startTime], ' +
        '[userId+completed+startTime], [taskId+completed]',
      userProgress: 'userId, lastActivityDate',
      shoppingLists: 'userId, lastModified',
      frequentItems:
        '[userId+name], userId, category, lastPurchased, ' +
        '[userId+category]',
      userPatterns: 'userId, lastUpdated',
      userTCCProfiles: '++id, userId, createdAt, [userId+createdAt]',
      exposureProgress: '++id, userId, space, [userId+space], lastAttempt',
      cognitiveRefameLogs: '++id, userId, timestamp, pattern, [userId+timestamp]',
      userCognitivePatterns: 'userId, lastUpdated',
      behavioralActivationLogs: '++id, userId, timestamp, actionType, completed, [userId+timestamp], [userId+actionType]',
      activitySchedules: '++id, userId, date, dayStatus, [userId+date], [userId+dayStatus]',
      scheduleTemplates: '++id, userId, templateType, name, [userId+templateType]',
      thoughtRecords: '++id, userId, timestamp, status, gardenStatus, detectedPattern, [userId+timestamp], [userId+status], [userId+gardenStatus]',
      mentalGardenStats: 'userId, lastUpdated',
      effectiveSocraticQuestions: 'userId, lastUpdated',
      functionalAnalysis: '++id, userId, timestamp, [userId+timestamp]',
      exposureHierarchies: '++id, userId, targetSpace, status, [userId+status], [userId+targetSpace]',
      tccInterventionLogs: '++id, userId, timestamp, technique, completed, [userId+timestamp], [userId+technique], [userId+completed]',
      tccEffectivenessProfiles: 'userId, lastUpdated',

      // ✅ V13: Wellness/Relaxation
      relaxationSessions: '++id, userId, timestamp, technique, completed, [userId+timestamp], [userId+technique], [userId+completed]',
    });

    // ✅ Versión 14: Añadir Problem Solving (Resolución de Problemas TCC)
    this.version(14).stores({
      users: 'id, createdAt, lastActive, isActive',
      onboarding: 'userId, completedAt',
      rooms: 'id, userId, type, enabled, [userId+type]',
      tasks:
        'id, category, room, effortLevel, isMicroTask, ' +
        'createdByUser, isCustom, deleted, ' +
        '[category+deleted], [room+deleted], [effortLevel+deleted]',
      activityLogs:
        'id, userId, taskId, startTime, completed, ' +
        '[userId+completed], [userId+startTime], ' +
        '[userId+completed+startTime], [taskId+completed]',
      userProgress: 'userId, lastActivityDate',
      shoppingLists: 'userId, lastModified',
      frequentItems:
        '[userId+name], userId, category, lastPurchased, ' +
        '[userId+category]',
      userPatterns: 'userId, lastUpdated',
      userTCCProfiles: '++id, userId, createdAt, [userId+createdAt]',
      exposureProgress: '++id, userId, space, [userId+space], lastAttempt',
      cognitiveRefameLogs: '++id, userId, timestamp, pattern, [userId+timestamp]',
      userCognitivePatterns: 'userId, lastUpdated',
      behavioralActivationLogs: '++id, userId, timestamp, actionType, completed, [userId+timestamp], [userId+actionType]',
      activitySchedules: '++id, userId, date, dayStatus, [userId+date], [userId+dayStatus]',
      scheduleTemplates: '++id, userId, templateType, name, [userId+templateType]',
      thoughtRecords: '++id, userId, timestamp, status, gardenStatus, detectedPattern, [userId+timestamp], [userId+status], [userId+gardenStatus]',
      mentalGardenStats: 'userId, lastUpdated',
      effectiveSocraticQuestions: 'userId, lastUpdated',
      functionalAnalysis: '++id, userId, timestamp, [userId+timestamp]',
      exposureHierarchies: '++id, userId, targetSpace, status, [userId+status], [userId+targetSpace]',
      tccInterventionLogs: '++id, userId, timestamp, technique, completed, [userId+timestamp], [userId+technique], [userId+completed]',
      tccEffectivenessProfiles: 'userId, lastUpdated',
      relaxationSessions: '++id, userId, timestamp, technique, completed, [userId+timestamp], [userId+technique], [userId+completed]',

      // ✅ V14: Problem Solving
      problemSolvingSessions: '++id, userId, timestamp, category, status, [userId+timestamp], [userId+category], [userId+status]',
    });

    // ✅ Versión 15: Deep Functional Analysis + Predicciones + Historial
    this.version(15).stores({
      users: 'id, createdAt, lastActive, isActive',
      onboarding: 'userId, completedAt',
      rooms: 'id, userId, type, enabled, [userId+type]',
      tasks:
        'id, category, room, effortLevel, isMicroTask, ' +
        'createdByUser, isCustom, deleted, ' +
        '[category+deleted], [room+deleted], [effortLevel+deleted]',
      activityLogs:
        'id, userId, taskId, startTime, completed, ' +
        '[userId+completed], [userId+startTime], ' +
        '[userId+completed+startTime], [taskId+completed]',
      userProgress: 'userId, lastActivityDate',
      shoppingLists: 'userId, lastModified',
      frequentItems:
        '[userId+name], userId, category, lastPurchased, ' +
        '[userId+category]',
      userPatterns: 'userId, lastUpdated',
      userTCCProfiles: '++id, userId, createdAt, [userId+createdAt]',

      // V9: TCC básico
      exposureProgress: '++id, userId, space, [userId+space], lastAttempt',
      cognitiveRefameLogs: '++id, userId, timestamp, pattern, [userId+timestamp]',
      userCognitivePatterns: 'userId, lastUpdated',
      behavioralActivationLogs: '++id, userId, timestamp, actionType, completed, [userId+timestamp], [userId+actionType]',

      // V10: Activity Scheduling
      activitySchedules: '++id, userId, date, status, [userId+date], [userId+status]',
      scheduleTemplates: '++id, userId, templateType, [userId+templateType]',

      // V11: Thought Detective
      thoughtRecords: '++id, userId, timestamp, status, detectedPattern, [userId+timestamp], [userId+status], [userId+detectedPattern]',
      mentalGardenStats: 'userId, lastUpdated',
      effectiveSocraticQuestions: 'userId, lastUpdated',

      // V12: TCC Engine Central
      functionalAnalysis: '++id, userId, timestamp, [userId+timestamp]',
      exposureHierarchies: '++id, userId, status, [userId+status]',
      tccInterventionLogs: '++id, userId, timestamp, technique, [userId+timestamp], [userId+technique]',
      tccEffectivenessProfiles: 'userId, lastUpdated',

      // V13: Relaxation
      relaxationSessions: '++id, userId, timestamp, technique, completed, [userId+timestamp], [userId+technique], [userId+completed]',

      // V14: Problem Solving
      problemSolvingSessions: '++id, userId, timestamp, category, status, [userId+timestamp], [userId+category], [userId+status]',

      // ✅ V15: Deep Functional Analysis + Predicciones + Historial
      deepAnalysisInsights: '++id, userId, functionalAnalysisId, timestamp, behaviorFunction, [userId+timestamp], [userId+behaviorFunction], [functionalAnalysisId]',
      analysisPatternHistory: 'userId, lastUpdated, selfAwarenessStreak',
      behaviorPredictions: '++id, userId, createdAt, predictedDayOfWeek, wasAccurate, [userId+createdAt], [userId+predictedDayOfWeek]',
    });

    // ✅ Versión 16: Self-Compassion (Autocompasión TCC)
    this.version(16).stores({
      users: 'id, createdAt, lastActive, isActive',
      onboarding: 'userId, completedAt',
      rooms: 'id, userId, type, enabled, [userId+type]',
      tasks:
        'id, category, room, effortLevel, isMicroTask, ' +
        'createdByUser, isCustom, deleted, ' +
        '[category+deleted], [room+deleted], [effortLevel+deleted]',
      activityLogs:
        'id, userId, taskId, startTime, completed, ' +
        '[userId+completed], [userId+startTime], ' +
        '[userId+completed+startTime], [taskId+completed]',
      userProgress: 'userId, lastActivityDate',
      shoppingLists: 'userId, lastModified',
      frequentItems:
        '[userId+name], userId, category, lastPurchased, ' +
        '[userId+category]',
      userPatterns: 'userId, lastUpdated',
      userTCCProfiles: '++id, userId, createdAt, [userId+createdAt]',

      // V9: TCC básico
      exposureProgress: '++id, userId, space, [userId+space], lastAttempt',
      cognitiveRefameLogs: '++id, userId, timestamp, pattern, [userId+timestamp]',
      userCognitivePatterns: 'userId, lastUpdated',
      behavioralActivationLogs: '++id, userId, timestamp, actionType, completed, [userId+timestamp], [userId+actionType]',

      // V10: Activity Scheduling
      activitySchedules: '++id, userId, date, status, [userId+date], [userId+status]',
      scheduleTemplates: '++id, userId, templateType, [userId+templateType]',

      // V11: Thought Detective
      thoughtRecords: '++id, userId, timestamp, status, detectedPattern, [userId+timestamp], [userId+status], [userId+detectedPattern]',
      mentalGardenStats: 'userId, lastUpdated',
      effectiveSocraticQuestions: 'userId, lastUpdated',

      // V12: TCC Engine Central
      functionalAnalysis: '++id, userId, timestamp, [userId+timestamp]',
      exposureHierarchies: '++id, userId, status, [userId+status]',
      tccInterventionLogs: '++id, userId, timestamp, technique, [userId+timestamp], [userId+technique]',
      tccEffectivenessProfiles: 'userId, lastUpdated',

      // V13: Relaxation
      relaxationSessions: '++id, userId, timestamp, technique, completed, [userId+timestamp], [userId+technique], [userId+completed]',

      // V14: Problem Solving
      problemSolvingSessions: '++id, userId, timestamp, category, status, [userId+timestamp], [userId+category], [userId+status]',

      // V15: Deep Functional Analysis
      deepAnalysisInsights: '++id, userId, functionalAnalysisId, timestamp, behaviorFunction, [userId+timestamp], [userId+behaviorFunction], [functionalAnalysisId]',
      analysisPatternHistory: 'userId, lastUpdated, selfAwarenessStreak',
      behaviorPredictions: '++id, userId, createdAt, predictedDayOfWeek, wasAccurate, [userId+createdAt], [userId+predictedDayOfWeek]',

      // ✅ V16: Self-Compassion
      selfCompassionSessions: '++id, userId, timestamp, status, [userId+timestamp], [userId+status]',
      compassionPhrases: '++id, userId, component, isFavorite, [userId+component], [userId+isFavorite]',
      selfCompassionStats: 'userId, lastUpdated, compassionStreak',
      innerCriticProfiles: 'userId, lastUpdated',
    });

    // ✅ Versión 17: User Technique Effectiveness + FunctionalAnalysis Extended
    // Fase 1 Mejoras: Persistencia de BehaviorFunction y tracking personalizado
    this.version(17).stores({
      users: 'id, createdAt, lastActive, isActive',
      onboarding: 'userId, completedAt',
      rooms: 'id, userId, type, enabled, [userId+type]',
      tasks:
        'id, category, room, effortLevel, isMicroTask, ' +
        'createdByUser, isCustom, deleted, ' +
        '[category+deleted], [room+deleted], [effortLevel+deleted]',
      activityLogs:
        'id, userId, taskId, startTime, completed, ' +
        '[userId+completed], [userId+startTime], ' +
        '[userId+completed+startTime], [taskId+completed]',
      userProgress: 'userId, lastActivityDate',
      shoppingLists: 'userId, lastModified',
      frequentItems:
        '[userId+name], userId, category, lastPurchased, ' +
        '[userId+category]',
      userPatterns: 'userId, lastUpdated',
      userTCCProfiles: '++id, userId, createdAt, [userId+createdAt]',

      // V9: TCC básico
      exposureProgress: '++id, userId, space, [userId+space], lastAttempt',
      cognitiveRefameLogs: '++id, userId, timestamp, pattern, [userId+timestamp]',
      userCognitivePatterns: 'userId, lastUpdated',
      behavioralActivationLogs: '++id, userId, timestamp, actionType, completed, [userId+timestamp], [userId+actionType]',

      // V10: Activity Scheduling
      activitySchedules: '++id, userId, date, status, [userId+date], [userId+status]',
      scheduleTemplates: '++id, userId, templateType, [userId+templateType]',

      // V11: Thought Detective
      thoughtRecords: '++id, userId, timestamp, status, detectedPattern, [userId+timestamp], [userId+status], [userId+detectedPattern]',
      mentalGardenStats: 'userId, lastUpdated',
      effectiveSocraticQuestions: 'userId, lastUpdated',

      // V12: TCC Engine Central
      functionalAnalysis: '++id, userId, timestamp, [userId+timestamp]',
      exposureHierarchies: '++id, userId, status, [userId+status]',
      tccInterventionLogs: '++id, userId, timestamp, technique, [userId+timestamp], [userId+technique]',
      tccEffectivenessProfiles: 'userId, lastUpdated',

      // V13: Relaxation
      relaxationSessions: '++id, userId, timestamp, technique, completed, [userId+timestamp], [userId+technique], [userId+completed]',

      // V14: Problem Solving
      problemSolvingSessions: '++id, userId, timestamp, category, status, [userId+timestamp], [userId+category], [userId+status]',

      // V15: Deep Functional Analysis
      deepAnalysisInsights: '++id, userId, functionalAnalysisId, timestamp, behaviorFunction, [userId+timestamp], [userId+behaviorFunction], [functionalAnalysisId]',
      analysisPatternHistory: 'userId, lastUpdated, selfAwarenessStreak',
      behaviorPredictions: '++id, userId, createdAt, predictedDayOfWeek, wasAccurate, [userId+createdAt], [userId+predictedDayOfWeek]',

      // V16: Self-Compassion
      selfCompassionSessions: '++id, userId, timestamp, status, [userId+timestamp], [userId+status]',
      compassionPhrases: '++id, userId, component, isFavorite, [userId+component], [userId+isFavorite]',
      selfCompassionStats: 'userId, lastUpdated, compassionStreak',
      innerCriticProfiles: 'userId, lastUpdated',

      // ✅ V17: User Technique Effectiveness
      userTechniqueEffectiveness: '++id, userId, technique, recommendationScore, [userId+technique], [userId+recommendationScore]',
      techniqueUsageRecords: '++id, userId, technique, timestamp, completed, [userId+technique], [userId+timestamp], [userId+completed], [technique+completed]',
    });

    // ✅ Versión 18: Behavioral Experiments (Experimentos Conductuales)
    // Fase 2 Mejoras: Técnica TCC para probar creencias de forma estructurada
    this.version(18).stores({
      users: 'id, createdAt, lastActive, isActive',
      onboarding: 'userId, completedAt',
      rooms: 'id, userId, type, enabled, [userId+type]',
      tasks:
        'id, category, room, effortLevel, isMicroTask, ' +
        'createdByUser, isCustom, deleted, ' +
        '[category+deleted], [room+deleted], [effortLevel+deleted]',
      activityLogs:
        'id, userId, taskId, startTime, completed, ' +
        '[userId+completed], [userId+startTime], ' +
        '[userId+completed+startTime], [taskId+completed]',
      userProgress: 'userId, lastActivityDate',
      shoppingLists: 'userId, lastModified',
      frequentItems:
        '[userId+name], userId, category, lastPurchased, ' +
        '[userId+category]',
      userPatterns: 'userId, lastUpdated',
      userTCCProfiles: '++id, userId, createdAt, [userId+createdAt]',

      // V9: TCC básico
      exposureProgress: '++id, userId, space, [userId+space], lastAttempt',
      cognitiveRefameLogs: '++id, userId, timestamp, pattern, [userId+timestamp]',
      userCognitivePatterns: 'userId, lastUpdated',
      behavioralActivationLogs: '++id, userId, timestamp, actionType, completed, [userId+timestamp], [userId+actionType]',

      // V10: Activity Scheduling
      activitySchedules: '++id, userId, date, status, [userId+date], [userId+status]',
      scheduleTemplates: '++id, userId, templateType, [userId+templateType]',

      // V11: Thought Detective
      thoughtRecords: '++id, userId, timestamp, status, detectedPattern, [userId+timestamp], [userId+status], [userId+detectedPattern]',
      mentalGardenStats: 'userId, lastUpdated',
      effectiveSocraticQuestions: 'userId, lastUpdated',

      // V12: TCC Engine Central
      functionalAnalysis: '++id, userId, timestamp, [userId+timestamp]',
      exposureHierarchies: '++id, userId, status, [userId+status]',
      tccInterventionLogs: '++id, userId, timestamp, technique, [userId+timestamp], [userId+technique]',
      tccEffectivenessProfiles: 'userId, lastUpdated',

      // V13: Relaxation
      relaxationSessions: '++id, userId, timestamp, technique, completed, [userId+timestamp], [userId+technique], [userId+completed]',

      // V14: Problem Solving
      problemSolvingSessions: '++id, userId, timestamp, category, status, [userId+timestamp], [userId+category], [userId+status]',

      // V15: Deep Functional Analysis
      deepAnalysisInsights: '++id, userId, functionalAnalysisId, timestamp, behaviorFunction, [userId+timestamp], [userId+behaviorFunction], [functionalAnalysisId]',
      analysisPatternHistory: 'userId, lastUpdated, selfAwarenessStreak',
      behaviorPredictions: '++id, userId, createdAt, predictedDayOfWeek, wasAccurate, [userId+createdAt], [userId+predictedDayOfWeek]',

      // V16: Self-Compassion
      selfCompassionSessions: '++id, userId, timestamp, status, [userId+timestamp], [userId+status]',
      compassionPhrases: '++id, userId, component, isFavorite, [userId+component], [userId+isFavorite]',
      selfCompassionStats: 'userId, lastUpdated, compassionStreak',
      innerCriticProfiles: 'userId, lastUpdated',

      // V17: User Technique Effectiveness
      userTechniqueEffectiveness: '++id, userId, technique, recommendationScore, [userId+technique], [userId+recommendationScore]',
      techniqueUsageRecords: '++id, userId, technique, timestamp, completed, [userId+technique], [userId+timestamp], [userId+completed], [technique+completed]',

      // ✅ V18: Behavioral Experiments
      behavioralExperiments: '++id, userId, status, createdAt, completedAt, predictionType, [userId+status], [userId+createdAt], [userId+predictionType], [userId+completedAt]',
      beliefTrackingHistory: '++id, userId, beliefText, currentLevel, [userId+beliefText], [userId+currentLevel]',
    });
  }
}

export const db = new HomeFlowDatabase();

// ============================================================================
// FUNCIONES DE UTILIDAD
// ============================================================================

export async function getOrCreateUser(userId: string = 'default-user'): Promise<UserProgress> {
  let progress = await db.userProgress.get(userId);

  if (!progress) {
    progress = {
      userId,
      currentStreak: 0,
      longestStreak: 0,
      totalTasksCompleted: 0,
      weeklyPoints: 0,
      weeklyGoal: 10,
      highImpactTasks: [],
      achievements: [],
      totalRelaxationSessions: 0,
      relaxationAchievements: [],
      wellnessStreak: 0,
      longestWellnessStreak: 0,
      totalProblemSolvingSessions: 0,
      problemSolvingAchievements: [],
      totalFunctionalAnalyses: 0,
      functionalAnalysisAchievements: [],
    };
    await db.userProgress.add(progress);
  }

  return progress;
}

export async function saveOnboarding(data: OnboardingData): Promise<void> {
  await db.onboarding.put(data);
}

export async function getOnboarding(userId: string): Promise<OnboardingData | undefined> {
  return await db.onboarding.get(userId);
}

export async function hasCompletedOnboarding(userId: string): Promise<boolean> {
  const data = await db.onboarding.get(userId);
  return !!data;
}

export async function saveActivityLog(log: ActivityLog): Promise<string> {
  return await db.activityLogs.add(log);
}

export async function updateActivityLog(id: string, updates: Partial<ActivityLog>): Promise<void> {
  await db.activityLogs.update(id, updates);
}

export async function getRecentLogs(userId: string, limit: number = 20): Promise<ActivityLog[]> {
  return await db.activityLogs
    .where('userId')
    .equals(userId)
    .reverse()
    .sortBy('startTime')
    .then(logs => logs.slice(0, limit));
}

export function generateId(): string {
  return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}