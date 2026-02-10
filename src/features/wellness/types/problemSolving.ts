/**
 * Tipos para el sistema de Problem Solving
 * Integrado con TCC Engine y Gamificación
 */

import type { CognitivePattern, ThoughtEmotion } from '../../../db/database';

// ============================================================================
// CATEGORÍAS DE PROBLEMAS
// ============================================================================

export type ProblemCategory =
  | 'home'          // Casa/hogar
  | 'personal'      // Personal/autocuidado
  | 'work'          // Trabajo/estudios
  | 'relationships' // Relaciones
  | 'health'        // Salud
  | 'finances'      // Finanzas
  | 'other';        // Otro

export const PROBLEM_CATEGORIES: Record<ProblemCategory, {
  name: string;
  emoji: string;
  examples: string[];
}> = {
  home: {
    name: 'Casa/Hogar',
    emoji: '🏠',
    examples: ['Desorden', 'Limpieza', 'Organización', 'Reparaciones'],
  },
  personal: {
    name: 'Personal',
    emoji: '🧘',
    examples: ['Hábitos', 'Autocuidado', 'Tiempo para mí', 'Hobbies'],
  },
  work: {
    name: 'Trabajo/Estudios',
    emoji: '💼',
    examples: ['Proyectos', 'Deadlines', 'Compañeros', 'Productividad'],
  },
  relationships: {
    name: 'Relaciones',
    emoji: '❤️',
    examples: ['Familia', 'Pareja', 'Amigos', 'Comunicación'],
  },
  health: {
    name: 'Salud',
    emoji: '🏥',
    examples: ['Citas médicas', 'Ejercicio', 'Alimentación', 'Sueño'],
  },
  finances: {
    name: 'Finanzas',
    emoji: '💰',
    examples: ['Presupuesto', 'Ahorro', 'Deudas', 'Compras'],
  },
  other: {
    name: 'Otro',
    emoji: '📋',
    examples: ['Cualquier otro tema'],
  },
};

// ============================================================================
// FASES DEL FLUJO
// ============================================================================

export type ProblemSolvingPhase =
  | 'intro'           // Introducción
  | 'define'          // Fase 1: Definir problema
  | 'perspective'     // Fase 2: Ganar perspectiva
  | 'goal'            // Fase 3: Meta SMART
  | 'brainstorm'      // Fase 4: Lluvia de ideas
  | 'evaluate'        // Fase 5: Evaluar opciones
  | 'plan'            // Fase 6: Plan de acción
  | 'execute'         // Ejecución inmediata (opcional)
  | 'complete';       // Completado

// ============================================================================
// IDEA DE SOLUCIÓN
// ============================================================================

export interface SolutionIdea {
  id: string;
  text: string;
  feasibility: number;      // 1-5 ¿Qué tan fácil?
  effectiveness: number;    // 1-5 ¿Qué tan efectivo?
  score: number;            // feasibility × effectiveness
  isFromABC?: boolean;      // ¿Vino del análisis funcional?
}

// ============================================================================
// COMPROMISO DE TIEMPO
// ============================================================================

export type ActionTiming = 'now' | '5min' | 'today' | 'tomorrow';

export const ACTION_TIMING_INFO: Record<ActionTiming, {
  label: string;
  description: string;
  bonusPoints: number;
  emoji: string;
}> = {
  now: {
    label: 'Ahora mismo',
    description: 'Empiezo en este momento',
    bonusPoints: 15,
    emoji: '⚡',
  },
  '5min': {
    label: 'En 5 minutos',
    description: 'Solo necesito un momento',
    bonusPoints: 10,
    emoji: '⏰',
  },
  today: {
    label: 'Hoy más tarde',
    description: 'Lo haré hoy',
    bonusPoints: 5,
    emoji: '📅',
  },
  tomorrow: {
    label: 'Mañana',
    description: 'Lo programo para mañana',
    bonusPoints: 0,
    emoji: '🌅',
  },
};

// ============================================================================
// SESIÓN DE PROBLEM SOLVING
// ============================================================================

export interface ProblemSolvingSession {
  id?: number;
  userId: string;
  timestamp: Date;

  // Origen (si viene de otro flujo TCC)
  linkedThoughtRecordId?: number;
  linkedFunctionalAnalysisId?: number;

  // FASE 1: Definición
  problemDescription: string;
  category: ProblemCategory;
  severityBefore: number;  // 1-10

  // FASE 2: Perspectiva
  perspectiveGained: boolean;
  oneYearImportance?: number;  // 1-10
  isSolvable: 'yes' | 'partially' | 'no';
  whatIfNothing?: string;
  redirectedTo?: 'acceptance' | 'self_compassion';

  // FASE 3: Meta SMART
  smartGoal: string;

  // FASE 4: Ideas
  ideas: SolutionIdea[];

  // FASE 5: Evaluación
  chosenSolution: string;
  chosenSolutionIndex: number;
  potentialObstacle?: string;
  planB?: string;

  // FASE 6: Plan de Acción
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
  severityAfter?: number;  // 1-10
  satisfactionRating?: 1 | 2 | 3 | 4 | 5;
  lessonsLearned?: string;
  wouldUseAgain?: boolean;

  // Métricas
  totalIdeasGenerated: number;
  timeSpentSeconds: number;
  status: 'in_progress' | 'planned' | 'executing' | 'completed' | 'abandoned';
}

// ============================================================================
// ESTADÍSTICAS
// ============================================================================

export interface ProblemSolvingStats {
  totalSessions: number;
  completedSessions: number;
  abandonedSessions: number;

  // Por categoría
  problemsByCategory: Record<ProblemCategory, number>;

  // Ideas
  totalIdeasGenerated: number;
  avgIdeasPerSession: number;

  // Implementación
  immediateActionsCompleted: number;
  solutionsFullyImplemented: number;
  planBsUsed: number;

  // Efectividad
  avgSeverityReduction: number;
  avgSatisfactionRating: number;

  // Conexiones TCC
  fromThoughtRecords: number;
  fromFunctionalAnalysis: number;

  // Racha
  currentStreak: number;
  longestStreak: number;
}

// ============================================================================
// PUNTOS
// ============================================================================

export const PROBLEM_SOLVING_POINTS = {
  // Por completar fases
  definesProblem: 5,
  gainsPerspective: 3,
  setsSMARTGoal: 5,
  brainstormBase: 5,          // Con mínimo 3 ideas
  brainstormBonus: 2,         // Por cada idea extra (máx 10 = 20 pts)
  evaluatesOptions: 5,
  createsActionPlan: 5,

  // Por implementación
  immediateAction: 15,        // Elige "Ahora" y completa
  soonAction: 10,             // Elige "5 min" y completa
  sameDayAction: 5,           // Elige "Hoy" y completa

  // Bonuses especiales
  fromABCAnalysis: 10,        // Vino de análisis funcional
  connectedToThought: 5,      // Vinculado a thought record
  usedPlanB: 8,               // Tuvo que usar plan alternativo
  fullyImplemented: 15,       // Solución completamente implementada
};

// ============================================================================
// LOGROS
// ============================================================================

export interface ProblemSolvingAchievement {
  id: string;
  name: string;
  description: string;
  emoji: string;
  points: number;
  condition: (stats: ProblemSolvingStats) => boolean;
}

export const PROBLEM_SOLVING_ACHIEVEMENTS: ProblemSolvingAchievement[] = [
  {
    id: 'first_solution',
    name: 'Primera Solución',
    description: 'Completaste tu primer taller de soluciones',
    emoji: '🧩',
    points: 25,
    condition: (stats) => stats.completedSessions >= 1,
  },
  {
    id: 'idea_machine',
    name: 'Máquina de Ideas',
    description: 'Generaste 20+ ideas en total',
    emoji: '💡',
    points: 40,
    condition: (stats) => stats.totalIdeasGenerated >= 20,
  },
  {
    id: 'action_taker',
    name: 'Persona de Acción',
    description: 'Elegiste "Ahora" 5 veces y completaste',
    emoji: '⚡',
    points: 75,
    condition: (stats) => stats.immediateActionsCompleted >= 5,
  },
  {
    id: 'problem_crusher',
    name: 'Aplasta-Problemas',
    description: 'Completaste 10 sesiones del taller',
    emoji: '🔨',
    points: 100,
    condition: (stats) => stats.completedSessions >= 10,
  },
  {
    id: 'systematic_solver',
    name: 'Solucionador Sistemático',
    description: 'Resolviste problemas en 5 categorías diferentes',
    emoji: '🎯',
    points: 80,
    condition: (stats) => {
      const categories = Object.values(stats.problemsByCategory).filter(c => c > 0);
      return categories.length >= 5;
    },
  },
  {
    id: 'follow_through',
    name: 'Palabra Cumplida',
    description: 'Implementaste 10 soluciones completamente',
    emoji: '✅',
    points: 120,
    condition: (stats) => stats.solutionsFullyImplemented >= 10,
  },
  {
    id: 'abc_to_solution',
    name: 'Del Análisis a la Acción',
    description: 'Convertiste 3 análisis ABC en soluciones',
    emoji: '🔄',
    points: 60,
    condition: (stats) => stats.fromFunctionalAnalysis >= 3,
  },
  {
    id: 'plan_b_master',
    name: 'Maestro del Plan B',
    description: 'Usaste con éxito 3 planes alternativos',
    emoji: '🔀',
    points: 50,
    condition: (stats) => stats.planBsUsed >= 3,
  },
  {
    id: 'creative_mind',
    name: 'Mente Creativa',
    description: 'Generaste 8+ ideas en una sola sesión',
    emoji: '🎨',
    points: 35,
    condition: (stats) => stats.avgIdeasPerSession >= 8,
  },
  {
    id: 'effective_solver',
    name: 'Solucionador Efectivo',
    description: 'Promedio de reducción de severidad > 4 puntos',
    emoji: '📉',
    points: 90,
    condition: (stats) => stats.avgSeverityReduction >= 4,
  },
];

// ============================================================================
// PREGUNTAS DE PERSPECTIVA (REESTRUCTURACIÓN COGNITIVA)
// ============================================================================

export const PERSPECTIVE_QUESTIONS = [
  {
    id: 'one_year',
    question: '¿Qué tan importante será esto en 1 año?',
    type: 'scale' as const,
    cognitiveTarget: 'catastrophizing' as CognitivePattern,
  },
  {
    id: 'what_if_nothing',
    question: '¿Qué pasaría si no hicieras nada al respecto?',
    type: 'text' as const,
    cognitiveTarget: 'fortune_telling' as CognitivePattern,
  },
  {
    id: 'friend_advice',
    question: '¿Qué le dirías a un amigo con este problema?',
    type: 'text' as const,
    cognitiveTarget: 'should_statements' as CognitivePattern,
  },
  {
    id: 'is_solvable',
    question: '¿Es este problema solucionable?',
    type: 'choice' as const,
    options: ['Sí', 'Parcialmente', 'No'],
    cognitiveTarget: 'all_or_nothing' as CognitivePattern,
  },
];

// ============================================================================
// AYUDAS PARA BRAINSTORMING
// ============================================================================

export const BRAINSTORM_PROMPTS = [
  {
    emoji: '👤',
    text: '¿Qué haría alguien que admiras?',
  },
  {
    emoji: '💰',
    text: '¿Qué harías si tuvieras tiempo/dinero ilimitado?',
  },
  {
    emoji: '🔬',
    text: '¿Cuál sería la solución más pequeña posible?',
  },
  {
    emoji: '🤝',
    text: '¿Qué consejo le darías a un amigo?',
  },
  {
    emoji: '🔄',
    text: '¿Qué es lo opuesto a lo que normalmente harías?',
  },
  {
    emoji: '🧩',
    text: '¿Puedes dividir esto en partes más pequeñas?',
  },
];

// ============================================================================
// VALIDACIÓN DE META SMART
// ============================================================================

export interface SMARTValidation {
  isSpecific: boolean;
  isMeasurable: boolean;
  isAchievable: boolean;
  isRelevant: boolean;
  isTimeBound: boolean;
  score: number;  // 0-5
  suggestions: string[];
}

export function validateSMARTGoal(goal: string): SMARTValidation {
  const suggestions: string[] = [];

  // Específico: Contiene detalles concretos
  const isSpecific = goal.length > 20 &&
    (goal.includes('mi') || goal.includes('el') || goal.includes('la'));
  if (!isSpecific) {
    suggestions.push('Añade más detalles específicos (¿qué exactamente?)');
  }

  // Medible: Contiene números o palabras cuantificables
  const measureWords = ['min', 'hora', 'día', 'vez', 'todo', 'cada', 'uno', 'una', '%'];
  const isMeasurable = measureWords.some(w => goal.toLowerCase().includes(w)) ||
    /\d/.test(goal);
  if (!isMeasurable) {
    suggestions.push('¿Cómo sabrás que lo lograste? Añade una medida');
  }

  // Alcanzable: No contiene palabras absolutas
  const absoluteWords = ['siempre', 'nunca', 'todo', 'perfecto', 'completamente'];
  const isAchievable = !absoluteWords.some(w => goal.toLowerCase().includes(w));
  if (!isAchievable) {
    suggestions.push('Evita palabras como "siempre" o "perfecto"');
  }

  // Relevante: Asumimos que sí si llegó hasta aquí
  const isRelevant = true;

  // Con tiempo: Contiene referencia temporal
  const timeWords = ['hoy', 'mañana', 'semana', 'mes', 'antes', 'después', 'hora', 'minuto'];
  const isTimeBound = timeWords.some(w => goal.toLowerCase().includes(w));
  if (!isTimeBound) {
    suggestions.push('Añade cuándo lo harás');
  }

  const score = [isSpecific, isMeasurable, isAchievable, isRelevant, isTimeBound]
    .filter(Boolean).length;

  return {
    isSpecific,
    isMeasurable,
    isAchievable,
    isRelevant,
    isTimeBound,
    score,
    suggestions,
  };
}
