// ============================================================================
// TIPOS DE ESTADOS EMOCIONALES
// ============================================================================

/**
 * Estado emocional principal del usuario (4 opciones)
 * Usado en onboarding y daily check-in
 */
export type EmotionalState = 'overwhelmed' | 'hardtostart' | 'tengoalgodeenergia' | 'good';

/**
 * Escala numérica de mood para tracking de tareas (5 niveles)
 */
export type MoodLevel = 1 | 2 | 3 | 4 | 5;

/**
 * Estado de mood en formato string (5 opciones)
 * Usado en ActivityLog para tracking before/after
 */
export type MoodState = 'very_bad' | 'bad' | 'neutral' | 'good' | 'very_good';

export type validationmessages = 'overwhelmed' | 'hardtostart' | 'tengoalgodeenergia' | 'good';

// ============================================================================
// FUNCIONES DE CONVERSIÓN
// ============================================================================

/**
 * Convierte un nivel numérico de mood (1-5) a estado string
 */
export const moodLevelToState = (level: MoodLevel): MoodState => {
  const mapping: Record<MoodLevel, MoodState> = {
    1: 'very_bad',
    2: 'bad',
    3: 'neutral',
    4: 'good',
    5: 'very_good',
  };
  return mapping[level];
};

/**
 * Convierte un estado de mood string a nivel numérico (1-5)
 */
export const moodStateToLevel = (state: MoodState): MoodLevel => {
  const mapping: Record<MoodState, MoodLevel> = {
    very_bad: 1,
    bad: 2,
    neutral: 3,
    good: 4,
    very_good: 5,
  };
  return mapping[state];
};

// ============================================================================
// CONFIGURACIÓN DE OPCIONES EMOCIONALES
// ============================================================================

/**
 * Interfaz para una opción emocional
 */
export interface EmotionalOption {
  state: EmotionalState;
  icon: string;
  title: string;
  subtitle: string;
  color?: string;
}

/**
 * Configuración predeterminada de las 4 opciones emocionales principales
 */
export const EMOTIONAL_OPTIONS: EmotionalOption[] = [
  {
    state: 'overwhelmed',
    icon: '😰',
    title: 'Abrumado/a',
    subtitle: 'No sé ni por dónde empezar',
  },
  {
    state: 'hardtostart',
    icon: '😓',
    title: 'Me cuesta empezar',
    subtitle: 'Sé que debo hacer cosas pero no puedo',
  },
  {
    state: 'tengoalgodeenergia',
    icon: '⚡',
    title: 'Tengo algo de energía',
    subtitle: 'Estoy listo para hacer algo',
  },
  {
    state: 'good',
    icon: '😊',
    title: 'Bien',
    subtitle: 'Quiero mantener buenos hábitos',
  },
];

/**
 * Interfaz para una opción de mood
 */
export interface MoodOption {
  value: MoodLevel;
  emoji: string;
  label: string;
}

/**
 * Configuración predeterminada de las 5 opciones de mood (escala 1-5)
 */
export const MOOD_OPTIONS: MoodOption[] = [
  { value: 1, emoji: '😣', label: 'Muy mal' },
  { value: 2, emoji: '😔', label: 'Mal' },
  { value: 3, emoji: '😐', label: 'Normal' },
  { value: 4, emoji: '😊', label: 'Bien' },
  { value: 5, emoji: '😄', label: 'Muy bien' },
];
