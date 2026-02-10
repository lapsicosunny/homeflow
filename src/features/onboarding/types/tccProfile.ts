// ✅ V7: Importar el UserTCCProfile desde database.ts (versión autoritativa)
import type { UserTCCProfile } from '../../../db/database';

// ========================================
// OPCIONES PARA EL CUESTIONARIO
// ========================================

export interface TCCQuestionOption {
  value: string;
  icon: string;
  label: string;
  subtitle: string;
  tccNote: string;  // Explicación TCC que se muestra al seleccionar
}

export const MAIN_DIFFICULTY_OPTIONS: TCCQuestionOption[] = [
  {
    value: 'decisions',
    icon: '🧠',
    label: 'Tomar decisiones',
    subtitle: 'Qué tirar, dónde guardar, qué hacer primero',
    tccNote: 'La parálisis por análisis es común. Vamos a usar tareas predefinidas que eliminan las decisiones.'
  },
  {
    value: 'energy',
    icon: '⏰',
    label: 'Encontrar energía para empezar',
    subtitle: 'Sé que debo hacerlo pero no puedo',
    tccNote: 'La motivación no precede a la acción, la sigue. Micro-tareas serán tu aliado.'
  },
  {
    value: 'maintenance',
    icon: '🔄',
    label: 'Mantener el orden logrado',
    subtitle: 'Ordeno pero vuelve al caos rápido',
    tccNote: 'El mantenimiento preventivo es más fácil que la recuperación. Rutinas diarias pequeñas funcionan.'
  },
  {
    value: 'accumulation',
    icon: '📦',
    label: 'Desapegarme de objetos',
    subtitle: 'Me cuesta tirar o donar cosas',
    tccNote: 'La exposición gradual ayuda. Empezaremos con objetos de bajo valor emocional.'
  },
  {
    value: 'coordination',
    icon: '👥',
    label: 'Coordinar con otras personas',
    subtitle: 'Otros deshacen mi orden o no ayudan',
    tccNote: 'Enfocarnos en tu espacio controlable reduce frustración. Lo que tú controlas, tú lo mantienes.'
  }
];

export const ENERGY_PEAK_OPTIONS: TCCQuestionOption[] = [
  {
    value: 'morning',
    icon: '🌅',
    label: 'Mañanas',
    subtitle: '6am - 12pm',
    tccNote: 'Priorizaremos tareas físicas en tu ventana de energía matutina.'
  },
  {
    value: 'afternoon',
    icon: '☀️',
    label: 'Mediodía/Tarde',
    subtitle: '12pm - 6pm',
    tccNote: 'Las tardes son ideales para tareas de organización y planificación.'
  },
  {
    value: 'evening',
    icon: '🌙',
    label: 'Noches',
    subtitle: '6pm - 12am',
    tccNote: 'Tareas ligeras de cierre te ayudarán a preparar el día siguiente.'
  },
  {
    value: 'variable',
    icon: '🎲',
    label: 'Varía mucho',
    subtitle: 'Depende del día',
    tccNote: 'Vamos a detectar tu patrón real con el tiempo y adaptar las sugerencias.'
  }
];

export const WORK_STYLE_OPTIONS: TCCQuestionOption[] = [
  {
    value: 'blocks',
    icon: '🎯',
    label: 'Todo de una vez',
    subtitle: 'Prefiero bloques largos de trabajo',
    tccNote: 'Sugeriremos sesiones de 30-60 minutos con tareas relacionadas.'
  },
  {
    value: 'micro',
    icon: '🪜',
    label: 'Paso a paso',
    subtitle: 'Mejor en tareas muy pequeñas',
    tccNote: 'Micro-tareas de 1-5 minutos serán tu formato principal.'
  },
  {
    value: 'mood_dependent',
    icon: '🎭',
    label: 'Depende de mi ánimo',
    subtitle: 'Algunos días puedo más que otros',
    tccNote: 'Ajustaremos las sugerencias según tu estado emocional diario.'
  },
  {
    value: 'needs_structure',
    icon: '📋',
    label: 'Necesito estructura clara',
    subtitle: 'Me ayuda una lista definida',
    tccNote: 'Proporcionaremos rutinas con pasos específicos y orden claro.'
  }
];

export const EMOTIONAL_BARRIER_OPTIONS: TCCQuestionOption[] = [
  {
    value: 'anxiety',
    icon: '😰',
    label: 'Ansiedad/Abrumamiento',
    subtitle: 'Me paraliza pensar en todo lo que hay que hacer',
    tccNote: 'La acción reduce la ansiedad, no al revés. Empezaremos tan pequeño que tu cerebro no pueda resistirse.'
  },
  {
    value: 'guilt',
    icon: '😓',
    label: 'Culpa',
    subtitle: 'Debería poder hacerlo pero no puedo',
    tccNote: 'La autocompasión es más efectiva que la autocrítica. Vas a tu ritmo, y eso está bien.'
  },
  {
    value: 'frustration',
    icon: '😤',
    label: 'Frustración',
    subtitle: 'Hago el esfuerzo pero vuelve al desorden',
    tccNote: 'El cambio sostenible es gradual. Vamos a construir hábitos pequeños que se mantengan.'
  },
  {
    value: 'neutral',
    icon: '😐',
    label: 'Neutral',
    subtitle: 'Es solo una tarea más',
    tccNote: 'Perfecto. Sin carga emocional, podemos enfocarnos en eficiencia y resultados.'
  },
  {
    value: 'motivated',
    icon: '😊',
    label: 'Motivado/a',
    subtitle: 'Quiero mejorar y sé que puedo',
    tccNote: '¡Excelente! Aprovecharemos esa motivación para crear hábitos sostenibles desde el inicio.'
  }
];

// ========================================
// HELPER TYPES
// ========================================

export interface TCCQuestion {
  id: keyof Pick<UserTCCProfile, 'mainDifficulty' | 'reportedEnergyPeakTime' | 'workStyle' | 'emotionalBarrier'>;
  question: string;
  subtitle: string;
  options: TCCQuestionOption[];
}

export const TCC_QUESTIONS: TCCQuestion[] = [
  {
    id: 'mainDifficulty',
    question: '¿Qué te resulta más difícil del orden en casa?',
    subtitle: 'Esto nos ayuda a elegir el tipo correcto de tareas',
    options: MAIN_DIFFICULTY_OPTIONS
  },
  {
    id: 'reportedEnergyPeakTime', // ✅ V7: Renombrado de energyPeakTime
    question: '¿Cuándo sueles tener más energía?',
    subtitle: 'Vamos a sugerir tareas en tu mejor momento del día',
    options: ENERGY_PEAK_OPTIONS
  },
  {
    id: 'workStyle',
    question: '¿Cómo prefieres abordar tareas?',
    subtitle: 'Cada estilo tiene técnicas TCC específicas',
    options: WORK_STYLE_OPTIONS
  },
  {
    id: 'emotionalBarrier',
    question: '¿Qué sientes cuando piensas en ordenar tu casa?',
    subtitle: 'Tu estado emocional determina la estrategia más efectiva',
    options: EMOTIONAL_BARRIER_OPTIONS
  }
];
