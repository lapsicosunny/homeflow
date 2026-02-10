/**
 * Sistema de Gamificación Unificado - Tipos
 *
 * Principios:
 * 1. SIEMPRE VISIBLE - El usuario ve su estado de un vistazo
 * 2. FEEDBACK INMEDIATO - Cada acción tiene respuesta visual
 * 3. METAS CLARAS - Progreso visible hacia objetivos
 * 4. PROGRESIÓN TANGIBLE - Niveles y logros significativos
 * 5. RECOMPENSAS EMOCIONALES - Mensajes motivacionales
 */

// ============================================================================
// ENERGÍA (Sistema de puntos unificado)
// ============================================================================

export type ActivityType =
  | 'task_home'           // Tarea del hogar
  | 'task_micro'          // Micro-tarea
  | 'tcc_detective'       // Thought Detective
  | 'tcc_abc'             // Análisis ABC
  | 'tcc_experiment'      // Experimento conductual
  | 'tcc_exposure'        // Exposición gradual
  | 'wellness_breathing'  // Respiración
  | 'wellness_grounding'  // Anclaje
  | 'wellness_bodyscan'   // Body scan
  | 'wellness_compassion' // Autocompasión
  | 'lab_emotion'         // Registro emoción
  | 'lab_thought'         // Registro pensamiento
  | 'lab_abc'             // Registro ABC
  | 'lab_situation'       // Registro situación
  | 'lab_gratitude'       // Diario gratitud
  | 'lab_achievement'     // Registro logro
  | 'micro_session';      // Micro-sesión TCC

export interface EnergyGain {
  activity: ActivityType;
  baseEnergy: number;
  bonusEnergy?: number;
  bonusReason?: string;
  timestamp: Date;
}

// ============================================================================
// NIVELES
// ============================================================================

export type LevelId = 'seed' | 'sprout' | 'tree' | 'forest' | 'mountain';

export interface Level {
  id: LevelId;
  name: string;
  emoji: string;
  description: string;
  minEnergy: number;
  maxEnergy: number;
  color: string;
  gradient: string;
}

export const LEVELS: Level[] = [
  {
    id: 'seed',
    name: 'Semilla',
    emoji: '🌱',
    description: 'Primeros pasos en tu viaje',
    minEnergy: 0,
    maxEnergy: 99,
    color: '#84cc16',
    gradient: 'from-lime-400 to-green-500',
  },
  {
    id: 'sprout',
    name: 'Brote',
    emoji: '🌿',
    description: 'Creciendo con fuerza',
    minEnergy: 100,
    maxEnergy: 299,
    color: '#22c55e',
    gradient: 'from-green-400 to-emerald-500',
  },
  {
    id: 'tree',
    name: 'Árbol',
    emoji: '🌳',
    description: 'Raíces firmes y estables',
    minEnergy: 300,
    maxEnergy: 599,
    color: '#10b981',
    gradient: 'from-emerald-400 to-teal-500',
  },
  {
    id: 'forest',
    name: 'Bosque',
    emoji: '🌲',
    description: 'Fuerza imparable',
    minEnergy: 600,
    maxEnergy: 999,
    color: '#14b8a6',
    gradient: 'from-teal-400 to-cyan-500',
  },
  {
    id: 'mountain',
    name: 'Montaña',
    emoji: '🏔️',
    description: 'Maestría del bienestar',
    minEnergy: 1000,
    maxEnergy: Infinity,
    color: '#0ea5e9',
    gradient: 'from-cyan-400 to-blue-500',
  },
];

// ============================================================================
// RACHA UNIFICADA
// ============================================================================

export interface StreakData {
  currentStreak: number;
  longestStreak: number;
  lastActivityDate: string; // YYYY-MM-DD
  todayCompleted: boolean;
  activitiesToday: ActivityType[];
}

// ============================================================================
// LOGROS UNIFICADOS
// ============================================================================

export type AchievementCategory =
  | 'home'        // Hogar
  | 'mind'        // Mente (TCC)
  | 'wellness'    // Bienestar
  | 'journal'     // Registro/Lab
  | 'consistency' // Constancia
  | 'special';    // Especiales

export type AchievementTier = 'bronze' | 'silver' | 'gold' | 'platinum';

export interface Achievement {
  id: string;
  name: string;
  description: string;
  emoji: string;
  category: AchievementCategory;
  tier: AchievementTier;
  requirement: number;
  currentProgress: number;
  isUnlocked: boolean;
  unlockedAt?: Date;
  energyReward: number;
}

// ============================================================================
// MISIONES DIARIAS
// ============================================================================

export interface DailyMission {
  id: string;
  title: string;
  description: string;
  emoji: string;
  targetActivity: ActivityType | ActivityType[];
  targetCount: number;
  currentCount: number;
  energyReward: number;
  isCompleted: boolean;
}

// ============================================================================
// ESTADO GLOBAL DE GAMIFICACIÓN
// ============================================================================

export interface GamificationState {
  // Energía
  totalEnergy: number;
  weeklyEnergy: number;
  todayEnergy: number;

  // Nivel
  currentLevel: Level;
  progressToNextLevel: number; // 0-100
  energyToNextLevel: number;

  // Racha
  streak: StreakData;

  // Misiones
  dailyMissions: DailyMission[];
  missionsCompletedToday: number;

  // Logros
  recentAchievements: Achievement[];
  totalAchievements: number;
  unlockedAchievements: number;

  // Metadata
  lastUpdated: Date;
}

// ============================================================================
// EVENTOS DE GAMIFICACIÓN
// ============================================================================

export type GamificationEventType =
  | 'energy_gained'
  | 'level_up'
  | 'streak_maintained'
  | 'streak_broken'
  | 'streak_milestone'
  | 'achievement_unlocked'
  | 'mission_completed'
  | 'all_missions_completed';

export interface GamificationEvent {
  type: GamificationEventType;
  data: any;
  timestamp: Date;
}

// ============================================================================
// CONSTANTES DE ENERGÍA POR ACTIVIDAD
// ============================================================================

export const ENERGY_VALUES: Record<ActivityType, number> = {
  // Tareas del hogar
  task_home: 15,
  task_micro: 8,

  // TCC
  tcc_detective: 25,
  tcc_abc: 30,
  tcc_experiment: 40,
  tcc_exposure: 20,

  // Wellness
  wellness_breathing: 10,
  wellness_grounding: 12,
  wellness_bodyscan: 15,
  wellness_compassion: 20,

  // Laboratorio
  lab_emotion: 12,
  lab_thought: 15,
  lab_abc: 18,
  lab_situation: 15,
  lab_gratitude: 10,
  lab_achievement: 8,

  // Micro-sesiones
  micro_session: 8,
};

// ============================================================================
// BONUSES
// ============================================================================

export const STREAK_BONUSES: Record<number, number> = {
  3: 10,    // 3 días → +10 bonus
  7: 25,    // 7 días → +25 bonus
  14: 50,   // 14 días → +50 bonus
  30: 100,  // 30 días → +100 bonus
  60: 200,  // 60 días → +200 bonus
  100: 500, // 100 días → +500 bonus
};

export const ALL_MISSIONS_BONUS = 15; // Bonus por completar todas las misiones diarias

// ============================================================================
// MENSAJES MOTIVACIONALES
// ============================================================================

export const MOTIVATIONAL_MESSAGES = {
  streak: [
    '¡{days} días seguidos cuidando tu mente! 💚',
    '¡Increíble constancia! {days} días de racha 🔥',
    '¡{days} días! Estás creando un hábito poderoso 🌱',
  ],
  levelUp: [
    '¡Felicidades! Ahora eres {level} {emoji}',
    '¡Subiste de nivel! Bienvenido a {level} {emoji}',
    '¡Evolución completada! Eres {level} {emoji}',
  ],
  achievement: [
    '¡Logro desbloqueado! {name} {emoji}',
    '¡Lo lograste! {name} {emoji}',
    '¡Nuevo logro! {name} {emoji}',
  ],
  encouragement: [
    'Cada pequeño paso cuenta 🌱',
    'Tu bienestar es una prioridad 💚',
    'Estás haciendo un gran trabajo 🌟',
    'La constancia es la clave 🔑',
  ],
};
