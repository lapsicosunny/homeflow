/**
 * Thought Detective Operations
 *
 * Operaciones de base de datos para el sistema de reestructuración cognitiva.
 * Implementa el flujo del "Detective de Pensamientos" y las métricas del "Jardín Mental".
 */

import {
  db,
  ThoughtRecord,
  MentalGardenStats,
  EffectiveSocraticQuestions,
  CognitivePattern,
  ThoughtEmotion,
  SituationCategory,
  ThoughtRecordStatus,
  generateId,
} from '../database';

// ============================================================================
// CONSTANTES Y HELPERS
// ============================================================================

/**
 * Información sobre cada patrón cognitivo para detección y educación
 */
export const COGNITIVE_PATTERNS: Record<CognitivePattern, {
  name: string;
  description: string;
  example: string;
  keywords: string[];
  emoji: string;
  socraticQuestions: string[];
  reframes: string[];
  relatedEmotions: ThoughtEmotion[];
}> = {
  // ============ PATRONES ORIGINALES ============
  all_or_nothing: {
    name: 'Todo o Nada',
    description: 'Ver las cosas en blanco y negro, sin matices',
    example: '"Si no lo hago perfecto, soy un fracaso"',
    keywords: ['nunca', 'siempre', 'todo', 'nada', 'perfecto', 'completamente', 'totalmente'],
    emoji: '⚫⚪',
    socraticQuestions: [
      '¿Hay algún punto medio entre "perfecto" y "fracaso"?',
      '¿Qué porcentaje de la tarea has logrado, aunque no sea el 100%?',
      '¿Un atleta que queda segundo es un fracaso?',
    ],
    reframes: [
      'El progreso parcial sigue siendo progreso.',
      'Entre el 0% y el 100% hay muchos logros válidos.',
      'La perfección no existe, pero el avance sí.',
    ],
    relatedEmotions: ['frustrated', 'guilty', 'sad'],
  },
  fortune_telling: {
    name: 'Adivinar el Futuro',
    description: 'Predecir que las cosas saldrán mal sin evidencia',
    example: '"Seguro que voy a fallar"',
    keywords: ['seguro que', 'va a salir mal', 'no va a funcionar', 'será un desastre', 'no podré'],
    emoji: '🔮',
    socraticQuestions: [
      '¿Cuántas veces has predicho algo malo que no pasó?',
      '¿Qué evidencia real tienes de que va a salir mal?',
      '¿Has tenido éxito alguna vez en algo similar?',
    ],
    reframes: [
      'No puedes predecir el futuro. Solo puedes intentarlo.',
      'La ansiedad no es una bola de cristal.',
      'El peor escenario rara vez ocurre.',
    ],
    relatedEmotions: ['anxious', 'hopeless', 'overwhelmed'],
  },
  magnification: {
    name: 'Magnificación',
    description: 'Exagerar la importancia de los problemas',
    example: '"Esto es terrible, es el fin del mundo"',
    keywords: ['terrible', 'horrible', 'catástrofe', 'desastre', 'imposible', 'insoportable', 'el fin'],
    emoji: '🔍',
    socraticQuestions: [
      '¿Qué tan importante será esto en una semana? ¿En un año?',
      '¿Es realmente "terrible" o solo es incómodo/difícil?',
      '¿Cómo vería esta situación alguien que te aprecia?',
    ],
    reframes: [
      'Incómodo no es igual a catastrófico.',
      'Esto pasará. Los momentos difíciles no son eternos.',
      'Puedes manejar cosas difíciles, ya lo has hecho antes.',
    ],
    relatedEmotions: ['anxious', 'overwhelmed', 'guilty'],
  },
  should_statements: {
    name: 'Debería',
    description: 'Reglas rígidas sobre cómo deberían ser las cosas',
    example: '"Debería poder hacer esto sin ayuda"',
    keywords: ['debería', 'tendría que', 'debo', 'tengo que', 'no debería', 'hay que'],
    emoji: '📏',
    socraticQuestions: [
      '¿De dónde viene esta regla de "debería"?',
      '¿Aplicarías esta misma regla a un amigo que quieres?',
      '¿Qué pasaría si cambiaras "debería" por "me gustaría"?',
    ],
    reframes: [
      '"Me gustaría" es más amable que "debería".',
      'Las reglas flexibles permiten ser humano.',
      'Puedes querer algo sin exigírtelo.',
    ],
    relatedEmotions: ['guilty', 'frustrated', 'angry'],
  },
  emotional_reasoning: {
    name: 'Razonamiento Emocional',
    description: 'Creer que algo es verdad porque lo sientes así',
    example: '"Me siento inútil, entonces debo serlo"',
    keywords: ['me siento', 'siento que', 'parece que', 'es como si', 'me hace sentir'],
    emoji: '💭',
    socraticQuestions: [
      '¿Sentirte de cierta manera lo convierte en verdad?',
      '¿Has sentido algo que luego resultó no ser cierto?',
      '¿Qué dirían las pruebas objetivas vs. cómo te sientes?',
    ],
    reframes: [
      'Los sentimientos son información, no hechos.',
      'Sentirte mal no significa que seas malo.',
      'Las emociones pasan, los hechos permanecen.',
    ],
    relatedEmotions: ['sad', 'ashamed', 'hopeless'],
  },
  mind_reading: {
    name: 'Leer la Mente',
    description: 'Asumir que sabes lo que otros piensan',
    example: '"Seguro piensan que soy un desastre"',
    keywords: ['piensan que', 'creen que', 'van a pensar', 'seguro que opinan', 'me juzgan'],
    emoji: '🧠',
    socraticQuestions: [
      '¿Le has preguntado directamente qué piensa?',
      '¿Cuántas veces has asumido algo y estabas equivocado/a?',
      '¿Qué pensarías tú si vieras a alguien en tu situación?',
    ],
    reframes: [
      'No puedes leer mentes. Solo puedes preguntar.',
      'La gente está más ocupada consigo misma que pensando en ti.',
      'Tus suposiciones no son sus pensamientos reales.',
    ],
    relatedEmotions: ['anxious', 'ashamed', 'angry'],
  },

  // ============ NUEVOS PATRONES (V13) ============
  mental_filter: {
    name: 'Filtrado Mental',
    description: 'Enfocarse solo en lo negativo, ignorando lo positivo',
    example: '"Solo veo el desorden, no las cosas que sí ordené"',
    keywords: [
      'solo veo', 'nada está bien', 'todo está mal', 'no hay nada bueno',
      'puro desastre', 'solo lo malo', 'no sirve de nada', 'da igual lo que haga',
    ],
    emoji: '🔍➖',
    socraticQuestions: [
      '¿Qué cosas SÍ has logrado hoy/esta semana, aunque sean pequeñas?',
      'Si un amigo te contara esto, ¿qué le dirías que está ignorando?',
      '¿Qué porcentaje de la habitación está desordenado vs ordenado?',
      'Si solo pudieras ver lo positivo, ¿qué verías?',
    ],
    reframes: [
      'Puedes notar lo que falta Y lo que ya está bien. Ambas cosas son reales.',
      'El progreso parcial sigue siendo progreso.',
      'Tu mente está filtrando. Mira de nuevo buscando algo positivo.',
    ],
    relatedEmotions: ['sad', 'hopeless', 'frustrated'],
  },
  disqualifying_positive: {
    name: 'Descalificar lo Positivo',
    description: 'Reconocer algo bueno pero invalidarlo con un "pero..."',
    example: '"Sí, ordené, pero fue solo una cosa pequeña"',
    keywords: [
      'pero', 'no cuenta', 'no es suficiente', 'cualquiera puede',
      'fue suerte', 'no es para tanto', 'solo fue', 'apenas',
      'eso no vale', 'sí pero', 'aunque',
    ],
    emoji: '✅❌',
    socraticQuestions: [
      '¿Le dirías a un amigo que su logro "no cuenta"?',
      '¿Por qué esa cosa pequeña no puede ser un logro válido?',
      '¿Quién decide qué "cuenta" y qué no?',
      'Si no contara, ¿por qué te tomaste el tiempo de hacerlo?',
    ],
    reframes: [
      'Cada paso cuenta, sin importar su tamaño.',
      'No necesitas permiso para sentirte bien por algo que hiciste.',
      'El "pero" es opcional. Prueba: "Ordené una cosa. Punto."',
    ],
    relatedEmotions: ['guilty', 'sad', 'hopeless'],
  },
  personalization: {
    name: 'Personalización',
    description: 'Asumir responsabilidad excesiva por eventos externos',
    example: '"La casa está desordenada porque yo no sirvo para esto"',
    keywords: [
      'es mi culpa', 'por mi culpa', 'yo hice que', 'soy responsable de',
      'si yo hubiera', 'por mi', 'me siento culpable', 'debí haber', 'yo provoqué',
    ],
    emoji: '👆😔',
    socraticQuestions: [
      '¿Qué porcentaje de esto realmente depende de ti?',
      '¿Hay otras personas o circunstancias involucradas?',
      '¿Qué factores externos influyeron?',
      '¿Aplicarías el mismo nivel de culpa a otra persona en tu situación?',
    ],
    reframes: [
      'Puedes ser parte de la solución sin ser la única causa del problema.',
      'Las situaciones tienen múltiples causas. No llevas todo el peso.',
      'La responsabilidad se puede compartir con las circunstancias.',
    ],
    relatedEmotions: ['guilty', 'ashamed', 'sad'],
  },
  labeling: {
    name: 'Etiquetado',
    description: 'Ponerse etiquetas negativas globales en lugar de describir acciones',
    example: '"Soy un desastre" en lugar de "Hoy no ordené"',
    keywords: [
      'soy un', 'soy una', 'siempre soy', 'nunca soy',
      'soy desastre', 'soy inútil', 'soy flojo', 'soy incapaz',
      'no sirvo', 'soy malo', 'soy peor', 'soy el peor',
    ],
    emoji: '🏷️',
    socraticQuestions: [
      '¿Eres así el 100% del tiempo?',
      '¿Hay momentos en que no eres así?',
      '¿Le pondrías esa etiqueta a alguien que amas?',
      '¿Cómo describirías la ACCIÓN en lugar de a ti mismo/a?',
    ],
    reframes: [
      'Tú no eres tus acciones. Las acciones cambian, las etiquetas limitan.',
      'Prueba: "Hoy no ordené" en lugar de "Soy un desastre".',
      'Las etiquetas son permanentes, las acciones son momentáneas.',
    ],
    relatedEmotions: ['ashamed', 'sad', 'hopeless', 'frustrated'],
  },
  overgeneralization: {
    name: 'Sobregeneralización',
    description: 'Sacar conclusiones amplias de un solo evento',
    example: '"Hoy no pude, nunca voy a poder"',
    keywords: [
      'siempre', 'nunca', 'todo', 'nada', 'jamás',
      'cada vez', 'todos los días', 'nadie', 'todos',
      'es imposible', 'no hay forma', 'siempre me pasa',
    ],
    emoji: '🔄♾️',
    socraticQuestions: [
      '¿Ha habido ALGUNA vez en que esto no fue así?',
      '¿"Siempre" significa literalmente cada vez?',
      '¿Qué evidencia tienes de que esto es SIEMPRE así?',
      '¿Cuántas excepciones necesitas para reconsiderar?',
    ],
    reframes: [
      'Un día difícil no predice todos los días.',
      '"A veces" es más preciso que "siempre".',
      'Un tropiezo no es un patrón permanente.',
    ],
    relatedEmotions: ['hopeless', 'frustrated', 'sad'],
  },
};

/**
 * Información sobre cada emoción
 */
export const EMOTIONS_INFO: Record<ThoughtEmotion, {
  label: string;
  emoji: string;
  color: string;
  relatedPatterns: CognitivePattern[];
}> = {
  anxious: {
    label: 'Ansioso/a',
    emoji: '😰',
    color: 'yellow',
    relatedPatterns: ['fortune_telling', 'magnification', 'overgeneralization'],
  },
  sad: {
    label: 'Triste',
    emoji: '😢',
    color: 'blue',
    relatedPatterns: ['all_or_nothing', 'emotional_reasoning', 'mental_filter', 'labeling'],
  },
  frustrated: {
    label: 'Frustrado/a',
    emoji: '😤',
    color: 'orange',
    relatedPatterns: ['should_statements', 'all_or_nothing', 'mental_filter', 'overgeneralization'],
  },
  guilty: {
    label: 'Culpable',
    emoji: '😔',
    color: 'purple',
    relatedPatterns: ['should_statements', 'magnification', 'personalization', 'disqualifying_positive'],
  },
  overwhelmed: {
    label: 'Abrumado/a',
    emoji: '😵',
    color: 'red',
    relatedPatterns: ['magnification', 'fortune_telling', 'mental_filter', 'overgeneralization'],
  },
  angry: {
    label: 'Enojado/a',
    emoji: '😠',
    color: 'red',
    relatedPatterns: ['should_statements', 'mind_reading', 'personalization'],
  },
  hopeless: {
    label: 'Sin esperanza',
    emoji: '😞',
    color: 'gray',
    relatedPatterns: ['fortune_telling', 'all_or_nothing', 'overgeneralization', 'labeling', 'mental_filter'],
  },
  ashamed: {
    label: 'Avergonzado/a',
    emoji: '😳',
    color: 'pink',
    relatedPatterns: ['mind_reading', 'emotional_reasoning', 'labeling', 'personalization'],
  },
};

/**
 * Información sobre categorías de situación
 */
export const SITUATION_CATEGORIES: Record<SituationCategory, {
  label: string;
  emoji: string;
  examples: string[];
}> = {
  task_avoidance: {
    label: 'Evitar una tarea',
    emoji: '🙈',
    examples: ['No quiero empezar a limpiar', 'Llevo días posponiendo esto'],
  },
  mess_overwhelm: {
    label: 'Abrumado por el desorden',
    emoji: '🌪️',
    examples: ['Mi cuarto es un caos', 'No sé por dónde empezar'],
  },
  comparison: {
    label: 'Compararse con otros',
    emoji: '👥',
    examples: ['La casa de X siempre está impecable', 'Todos parecen tenerlo resuelto'],
  },
  time_pressure: {
    label: 'Presión de tiempo',
    emoji: '⏰',
    examples: ['No tengo tiempo para nada', 'Siempre voy con prisa'],
  },
  perfectionism: {
    label: 'Perfeccionismo',
    emoji: '✨',
    examples: ['Si no lo hago bien, mejor no hacerlo', 'Tiene que quedar perfecto'],
  },
  failure: {
    label: 'Sentir que fallé',
    emoji: '💔',
    examples: ['Otra vez no cumplí', 'Nunca logro mantenerlo'],
  },
  social: {
    label: 'Relacionado con otros',
    emoji: '👋',
    examples: ['Qué pensarán si ven mi casa así', 'Me da pena invitar a alguien'],
  },
  self_criticism: {
    label: 'Autocrítica',
    emoji: '🪞',
    examples: ['Soy un desastre', 'No sirvo para esto'],
  },
  other: {
    label: 'Otra situación',
    emoji: '📝',
    examples: [],
  },
};

/**
 * Preguntas socráticas base por patrón
 * NOTA: Estas preguntas también están en COGNITIVE_PATTERNS.socraticQuestions
 * Esta constante se mantiene por compatibilidad
 */
export const SOCRATIC_QUESTIONS: Record<CognitivePattern, string[]> = {
  // Patrones originales
  all_or_nothing: [
    '¿Hay algún punto medio entre "perfecto" y "fracaso"?',
    '¿Qué porcentaje de la tarea has logrado, aunque no sea el 100%?',
    '¿Un atleta que queda segundo es un fracaso?',
  ],
  fortune_telling: [
    '¿Cuántas veces has predicho algo malo que no pasó?',
    '¿Qué evidencia real tienes de que va a salir mal?',
    '¿Has tenido éxito alguna vez en algo similar?',
  ],
  magnification: [
    '¿Qué tan importante será esto en una semana? ¿En un año?',
    '¿Es realmente "terrible" o solo es incómodo/difícil?',
    '¿Cómo vería esta situación alguien que te aprecia?',
  ],
  should_statements: [
    '¿De dónde viene esta regla de "debería"?',
    '¿Aplicarías esta misma regla a un amigo que quieres?',
    '¿Qué pasaría si cambiaras "debería" por "me gustaría"?',
  ],
  emotional_reasoning: [
    '¿Sentirte de cierta manera lo convierte en verdad?',
    '¿Has sentido algo que luego resultó no ser cierto?',
    '¿Qué dirían las pruebas objetivas vs. cómo te sientes?',
  ],
  mind_reading: [
    '¿Le has preguntado directamente qué piensa?',
    '¿Cuántas veces has asumido algo y estabas equivocado/a?',
    '¿Qué pensarías tú si vieras a alguien en tu situación?',
  ],
  // Nuevos patrones (V13)
  mental_filter: [
    '¿Qué cosas SÍ has logrado hoy/esta semana, aunque sean pequeñas?',
    'Si un amigo te contara esto, ¿qué le dirías que está ignorando?',
    '¿Qué porcentaje de la situación es negativo vs positivo?',
    'Si solo pudieras ver lo positivo, ¿qué verías?',
  ],
  disqualifying_positive: [
    '¿Le dirías a un amigo que su logro "no cuenta"?',
    '¿Por qué esa cosa pequeña no puede ser un logro válido?',
    '¿Quién decide qué "cuenta" y qué no?',
    'Si no contara, ¿por qué te tomaste el tiempo de hacerlo?',
  ],
  personalization: [
    '¿Qué porcentaje de esto realmente depende de ti?',
    '¿Hay otras personas o circunstancias involucradas?',
    '¿Qué factores externos influyeron?',
    '¿Aplicarías el mismo nivel de culpa a otra persona en tu situación?',
  ],
  labeling: [
    '¿Eres así el 100% del tiempo?',
    '¿Hay momentos en que no eres así?',
    '¿Le pondrías esa etiqueta a alguien que amas?',
    '¿Cómo describirías la ACCIÓN en lugar de a ti mismo/a?',
  ],
  overgeneralization: [
    '¿Ha habido ALGUNA vez en que esto no fue así?',
    '¿"Siempre" significa literalmente cada vez?',
    '¿Qué evidencia tienes de que esto es SIEMPRE así?',
    '¿Cuántas excepciones necesitas para reconsiderar?',
  ],
};

/**
 * Detecta patrones cognitivos en un texto
 */
export function detectCognitivePattern(text: string): {
  pattern: CognitivePattern;
  confidence: number;
  matchedKeywords: string[];
} | null {
  const normalizedText = text.toLowerCase();
  let bestMatch: { pattern: CognitivePattern; matches: string[]; score: number } | null = null;

  for (const [pattern, info] of Object.entries(COGNITIVE_PATTERNS)) {
    const matchedKeywords = info.keywords.filter(keyword =>
      normalizedText.includes(keyword.toLowerCase())
    );

    const score = matchedKeywords.length;

    if (score > 0 && (!bestMatch || score > bestMatch.score)) {
      bestMatch = {
        pattern: pattern as CognitivePattern,
        matches: matchedKeywords,
        score,
      };
    }
  }

  if (bestMatch) {
    return {
      pattern: bestMatch.pattern,
      confidence: Math.min(bestMatch.score / 3, 1), // Max 1.0
      matchedKeywords: bestMatch.matches,
    };
  }

  return null;
}

// ============================================================================
// CRUD OPERATIONS
// ============================================================================

/**
 * Crea un nuevo registro de pensamiento (inicio del flujo detective)
 */
export async function createThoughtRecord(
  userId: string,
  data: {
    situation: string;
    situationCategory: SituationCategory;
    emotion: ThoughtEmotion;
    emotionIntensityBefore: number;
    automaticThought: string;
  }
): Promise<ThoughtRecord> {
  // Detectar patrón cognitivo
  const detection = detectCognitivePattern(data.automaticThought);

  const record: ThoughtRecord = {
    userId,
    timestamp: new Date(),
    situation: data.situation,
    situationCategory: data.situationCategory,
    emotion: data.emotion,
    emotionIntensityBefore: data.emotionIntensityBefore,
    automaticThought: data.automaticThought,
    detectedPattern: detection?.pattern || 'emotional_reasoning', // Default
    investigation: {},
    adaptiveThought: '',
    emotionIntensityAfter: data.emotionIntensityBefore, // Igual por ahora
    gardenStatus: 'weed',
    status: 'draft',
  };

  const id = await db.thoughtRecords.add(record);
  return { ...record, id };
}

/**
 * Obtiene un registro por ID
 */
export async function getThoughtRecord(id: number): Promise<ThoughtRecord | undefined> {
  return db.thoughtRecords.get(id);
}

/**
 * Obtiene todos los registros de un usuario
 */
export async function getUserThoughtRecords(
  userId: string,
  options?: {
    status?: ThoughtRecordStatus;
    gardenStatus?: ThoughtRecord['gardenStatus'];
    limit?: number;
  }
): Promise<ThoughtRecord[]> {
  let query = db.thoughtRecords.where('userId').equals(userId);

  let records = await query.reverse().sortBy('timestamp');

  if (options?.status) {
    records = records.filter(r => r.status === options.status);
  }

  if (options?.gardenStatus) {
    records = records.filter(r => r.gardenStatus === options.gardenStatus);
  }

  if (options?.limit) {
    records = records.slice(0, options.limit);
  }

  return records;
}

/**
 * Actualiza la fase de investigación de un registro
 */
export async function updateInvestigation(
  id: number,
  investigation: Partial<ThoughtRecord['investigation']>
): Promise<void> {
  const record = await db.thoughtRecords.get(id);
  if (!record) throw new Error('Registro no encontrado');

  await db.thoughtRecords.update(id, {
    investigation: { ...record.investigation, ...investigation },
    status: 'investigating',
    gardenStatus: 'seed',
  });
}

/**
 * Completa el reencuadre de un pensamiento
 */
export async function completeReframe(
  id: number,
  data: {
    adaptiveThought: string;
    emotionIntensityAfter: number;
  }
): Promise<ThoughtRecord> {
  const record = await db.thoughtRecords.get(id);
  if (!record) throw new Error('Registro no encontrado');

  const moodImprovement = record.emotionIntensityBefore - data.emotionIntensityAfter;

  await db.thoughtRecords.update(id, {
    adaptiveThought: data.adaptiveThought,
    emotionIntensityAfter: data.emotionIntensityAfter,
    moodImprovementScore: moodImprovement,
    status: 'reframed',
    gardenStatus: 'sprout',
  });

  // Actualizar estadísticas del jardín
  await updateGardenStats(record.userId);

  return (await db.thoughtRecords.get(id))!;
}

/**
 * Registra una acción tomada después del reencuadre
 */
export async function recordAction(
  id: number,
  action: string,
  completed: boolean
): Promise<void> {
  await db.thoughtRecords.update(id, {
    actionTaken: action,
    actionCompleted: completed,
    gardenStatus: completed ? 'flower' : 'sprout',
    status: completed ? 'bloomed' : 'reframed',
    completedAt: completed ? new Date() : undefined,
  });

  const record = await db.thoughtRecords.get(id);
  if (record) {
    await updateGardenStats(record.userId);
  }
}

/**
 * Marca un pensamiento como "florecido" (proceso completo)
 */
export async function bloomThought(id: number): Promise<void> {
  const record = await db.thoughtRecords.get(id);
  if (!record) throw new Error('Registro no encontrado');

  await db.thoughtRecords.update(id, {
    gardenStatus: 'flower',
    status: 'bloomed',
    completedAt: new Date(),
  });

  await updateGardenStats(record.userId);
}

// ============================================================================
// GARDEN STATS
// ============================================================================

/**
 * Obtiene o crea las estadísticas del jardín mental
 */
export async function getOrCreateGardenStats(userId: string): Promise<MentalGardenStats> {
  let stats = await db.mentalGardenStats.get(userId);

  if (!stats) {
    stats = {
      userId,
      totalWeeds: 0,
      totalSeeds: 0,
      totalSprouts: 0,
      totalFlowers: 0,
      topPatterns: [],
      topEmotions: [],
      topSituations: [],
      avgMoodImprovement: 0,
      totalInvestigations: 0,
      streakDays: 0,
      achievements: [],
      lastUpdated: new Date(),
    };
    await db.mentalGardenStats.add(stats);
  }

  return stats;
}

/**
 * Actualiza las estadísticas del jardín basándose en los registros
 */
export async function updateGardenStats(userId: string): Promise<MentalGardenStats> {
  const records = await getUserThoughtRecords(userId);

  // Contar por estado del jardín
  const counts = {
    weed: 0,
    seed: 0,
    sprout: 0,
    flower: 0,
  };

  const patternCounts: Record<CognitivePattern, { count: number; improvements: number[] }> = {
    // Patrones originales
    all_or_nothing: { count: 0, improvements: [] },
    fortune_telling: { count: 0, improvements: [] },
    magnification: { count: 0, improvements: [] },
    should_statements: { count: 0, improvements: [] },
    emotional_reasoning: { count: 0, improvements: [] },
    mind_reading: { count: 0, improvements: [] },
    // Nuevos patrones (V13)
    mental_filter: { count: 0, improvements: [] },
    disqualifying_positive: { count: 0, improvements: [] },
    personalization: { count: 0, improvements: [] },
    labeling: { count: 0, improvements: [] },
    overgeneralization: { count: 0, improvements: [] },
  };

  const emotionCounts: Record<ThoughtEmotion, { count: number; improvements: number[] }> = {
    anxious: { count: 0, improvements: [] },
    sad: { count: 0, improvements: [] },
    frustrated: { count: 0, improvements: [] },
    guilty: { count: 0, improvements: [] },
    overwhelmed: { count: 0, improvements: [] },
    angry: { count: 0, improvements: [] },
    hopeless: { count: 0, improvements: [] },
    ashamed: { count: 0, improvements: [] },
  };

  const situationCounts: Record<string, number> = {};

  let totalMoodImprovement = 0;
  let recordsWithImprovement = 0;

  for (const record of records) {
    // Contar estados del jardín
    counts[record.gardenStatus]++;

    // Contar patrones
    if (record.detectedPattern) {
      patternCounts[record.detectedPattern].count++;
      if (record.moodImprovementScore !== undefined) {
        patternCounts[record.detectedPattern].improvements.push(record.moodImprovementScore);
      }
    }

    // Contar emociones
    emotionCounts[record.emotion].count++;
    if (record.moodImprovementScore !== undefined) {
      emotionCounts[record.emotion].improvements.push(record.moodImprovementScore);
    }

    // Contar situaciones
    situationCounts[record.situationCategory] = (situationCounts[record.situationCategory] || 0) + 1;

    // Sumar mejoras de ánimo
    if (record.moodImprovementScore !== undefined && record.moodImprovementScore > 0) {
      totalMoodImprovement += record.moodImprovementScore;
      recordsWithImprovement++;
    }
  }

  // Calcular top patterns
  const topPatterns = Object.entries(patternCounts)
    .map(([pattern, data]) => ({
      pattern: pattern as CognitivePattern,
      count: data.count,
      successfulReframes: data.improvements.filter(i => i > 0).length,
    }))
    .filter(p => p.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // Calcular top emotions
  const topEmotions = Object.entries(emotionCounts)
    .map(([emotion, data]) => ({
      emotion: emotion as ThoughtEmotion,
      count: data.count,
      avgImprovement: data.improvements.length > 0
        ? data.improvements.reduce((a, b) => a + b, 0) / data.improvements.length
        : 0,
    }))
    .filter(e => e.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // Calcular top situations
  const topSituations = Object.entries(situationCounts)
    .map(([category, count]) => ({
      category: category as SituationCategory,
      count,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // Calcular streak (días consecutivos con actividad)
  const streakDays = calculateStreak(records);

  // Determinar logros
  const achievements = determineAchievements(counts, records.length, streakDays);

  const stats: MentalGardenStats = {
    userId,
    totalWeeds: counts.weed,
    totalSeeds: counts.seed,
    totalSprouts: counts.sprout,
    totalFlowers: counts.flower,
    topPatterns,
    topEmotions,
    topSituations,
    avgMoodImprovement: recordsWithImprovement > 0
      ? Math.round((totalMoodImprovement / recordsWithImprovement) * 10) / 10
      : 0,
    totalInvestigations: records.filter(r => r.status !== 'draft').length,
    streakDays,
    achievements,
    lastActivityDate: records[0]?.timestamp,
    lastUpdated: new Date(),
  };

  await db.mentalGardenStats.put(stats);
  return stats;
}

/**
 * Calcula días consecutivos de actividad
 */
function calculateStreak(records: ThoughtRecord[]): number {
  if (records.length === 0) return 0;

  const dates = records.map(r => {
    const d = new Date(r.timestamp);
    return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  });

  const uniqueDates = Array.from(new Set(dates)).sort().reverse();

  let streak = 0;
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${today.getMonth()}-${today.getDate()}`;

  for (let i = 0; i < uniqueDates.length; i++) {
    const expectedDate = new Date(today);
    expectedDate.setDate(expectedDate.getDate() - i);
    const expectedStr = `${expectedDate.getFullYear()}-${expectedDate.getMonth()}-${expectedDate.getDate()}`;

    if (uniqueDates.includes(expectedStr)) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}

/**
 * Determina logros desbloqueados
 */
function determineAchievements(
  counts: { weed: number; seed: number; sprout: number; flower: number },
  totalRecords: number,
  streak: number
): string[] {
  const achievements: string[] = [];

  // Logros basados en flores
  if (counts.flower >= 1) achievements.push('first_flower');
  if (counts.flower >= 5) achievements.push('gardener');
  if (counts.flower >= 10) achievements.push('florist');
  if (counts.flower >= 25) achievements.push('master_gardener');

  // Logros basados en total de registros
  if (totalRecords >= 1) achievements.push('first_case');
  if (totalRecords >= 10) achievements.push('detective');
  if (totalRecords >= 25) achievements.push('investigator');
  if (totalRecords >= 50) achievements.push('sherlock');

  // Logros basados en streak
  if (streak >= 3) achievements.push('consistent');
  if (streak >= 7) achievements.push('weekly_warrior');
  if (streak >= 30) achievements.push('monthly_master');

  return achievements;
}

// ============================================================================
// SOCRATIC QUESTIONS LEARNING
// ============================================================================

/**
 * Registra efectividad de una pregunta socrática
 */
export async function recordQuestionEffectiveness(
  userId: string,
  question: string,
  pattern: CognitivePattern,
  moodImprovement: number
): Promise<void> {
  let questions = await db.effectiveSocraticQuestions.get(userId);

  if (!questions) {
    questions = {
      userId,
      effectiveQuestions: [],
      lastUpdated: new Date(),
    };
  }

  const existingIndex = questions.effectiveQuestions.findIndex(
    q => q.question === question && q.pattern === pattern
  );

  if (existingIndex >= 0) {
    const existing = questions.effectiveQuestions[existingIndex];
    existing.timesUsed++;
    existing.avgMoodImprovement = (
      (existing.avgMoodImprovement * (existing.timesUsed - 1) + moodImprovement) /
      existing.timesUsed
    );
  } else {
    questions.effectiveQuestions.push({
      question,
      pattern,
      timesUsed: 1,
      avgMoodImprovement: moodImprovement,
    });
  }

  // Ordenar por efectividad
  questions.effectiveQuestions.sort((a, b) => b.avgMoodImprovement - a.avgMoodImprovement);

  // Mantener solo las top 20
  questions.effectiveQuestions = questions.effectiveQuestions.slice(0, 20);

  questions.lastUpdated = new Date();
  await db.effectiveSocraticQuestions.put(questions);
}

/**
 * Obtiene las mejores preguntas para un patrón específico
 */
export async function getBestQuestionsForPattern(
  userId: string,
  pattern: CognitivePattern
): Promise<string[]> {
  const userQuestions = await db.effectiveSocraticQuestions.get(userId);

  // Preguntas personalizadas efectivas
  const personalizedQuestions = userQuestions?.effectiveQuestions
    .filter(q => q.pattern === pattern && q.avgMoodImprovement > 2)
    .map(q => q.question) || [];

  // Combinar con las preguntas base
  const baseQuestions = SOCRATIC_QUESTIONS[pattern];

  // Priorizar las personalizadas
  return [...personalizedQuestions, ...baseQuestions].slice(0, 5);
}

// ============================================================================
// ACHIEVEMENTS INFO
// ============================================================================

export const ACHIEVEMENTS: Record<string, {
  name: string;
  description: string;
  emoji: string;
  tier: 'bronze' | 'silver' | 'gold' | 'platinum';
}> = {
  first_case: {
    name: 'Primer Caso',
    description: 'Registraste tu primer pensamiento',
    emoji: '🔍',
    tier: 'bronze',
  },
  first_flower: {
    name: 'Primera Flor',
    description: 'Transformaste tu primer pensamiento negativo',
    emoji: '🌸',
    tier: 'bronze',
  },
  detective: {
    name: 'Detective',
    description: 'Has investigado 10 pensamientos',
    emoji: '🕵️',
    tier: 'silver',
  },
  gardener: {
    name: 'Jardinero',
    description: '5 flores en tu jardín mental',
    emoji: '🌷',
    tier: 'silver',
  },
  investigator: {
    name: 'Investigador',
    description: '25 casos investigados',
    emoji: '🔬',
    tier: 'gold',
  },
  florist: {
    name: 'Florista',
    description: '10 flores floreciendo',
    emoji: '💐',
    tier: 'gold',
  },
  consistent: {
    name: 'Constante',
    description: '3 días seguidos reflexionando',
    emoji: '📆',
    tier: 'bronze',
  },
  weekly_warrior: {
    name: 'Guerrero Semanal',
    description: '7 días de racha',
    emoji: '⚔️',
    tier: 'silver',
  },
  sherlock: {
    name: 'Sherlock',
    description: '50 casos resueltos',
    emoji: '🎩',
    tier: 'platinum',
  },
  master_gardener: {
    name: 'Maestro Jardinero',
    description: '25 flores en tu jardín',
    emoji: '🏆',
    tier: 'platinum',
  },
  monthly_master: {
    name: 'Maestro Mensual',
    description: '30 días de racha',
    emoji: '👑',
    tier: 'platinum',
  },
};
