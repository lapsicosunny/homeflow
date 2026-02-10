/**
 * Operaciones de Base de Datos - Self-Compassion (Autocompasión)
 *
 * Basado en el modelo de Kristin Neff:
 * 1. Self-Kindness (Amabilidad hacia uno mismo)
 * 2. Common Humanity (Humanidad compartida)
 * 3. Mindfulness (Atención plena)
 *
 * Complementa al Detective de Pensamientos enfocándose en la relación
 * con uno mismo en lugar de solo en el contenido de los pensamientos.
 */

import {
  db,
  SelfCompassionSession,
  CompassionPhrase,
  SelfCompassionStats,
  InnerCriticProfile,
  SelfCriticismTrigger,
  SelfCompassionComponent,
  CognitivePattern,
  TimeSlot,
} from '../database';
import { validateUserId } from './validators';

// ============================================================================
// CONSTANTES
// ============================================================================

export const COMPASSION_POINTS = {
  startSession: 5,
  completeMindfulness: 10,
  completeHumanity: 10,
  completeSelfKindness: 15,
  completeFullSession: 20,
  createPersonalPhrase: 10,
  usePhrase: 5,
  completeKindAction: 15,
  streak3Days: 30,
  streak7Days: 75,
  streak14Days: 150,
  streak30Days: 300,
};

export const PREDEFINED_PHRASES: Record<SelfCompassionComponent, string[]> = {
  self_kindness: [
    'Está bien que me cueste. No tengo que ser perfecto/a.',
    'Me doy permiso para ir a mi ritmo.',
    'Merezco el mismo trato amable que le daría a un amigo.',
    'Puedo ser gentil conmigo mismo/a en este momento difícil.',
    'No tengo que tenerlo todo resuelto hoy.',
  ],
  common_humanity: [
    'Muchas personas sienten esto. No estoy solo/a.',
    'Esto es parte de ser humano.',
    'Otros también luchan con esto mismo.',
    'Todos cometemos errores. Es parte de aprender.',
    'La imperfección nos conecta como humanos.',
  ],
  mindfulness: [
    'Este es un momento de dificultad.',
    'Puedo observar esto sin juzgarme.',
    'Esta emoción pasará, como todas las emociones.',
    'Estoy sintiendo dolor. Eso es válido.',
    'Puedo sostener esto con suavidad.',
  ],
};

export const TRIGGER_INFO: Record<SelfCriticismTrigger, { name: string; emoji: string; commonThoughts: string[] }> = {
  task_failure: {
    name: 'No completar una tarea',
    emoji: '📋',
    commonThoughts: ['Soy un/a flojo/a', 'Nunca termino nada', 'No sirvo para esto'],
  },
  perceived_laziness: {
    name: 'Sentirse "perezoso/a"',
    emoji: '🦥',
    commonThoughts: ['Debería hacer más', 'No me esfuerzo lo suficiente', 'Otros hacen más que yo'],
  },
  comparison_others: {
    name: 'Compararse con otros',
    emoji: '👥',
    commonThoughts: ['Todos lo hacen mejor', 'Debería ser como ellos', 'Algo está mal conmigo'],
  },
  mess_accumulation: {
    name: 'Desorden acumulado',
    emoji: '🏠',
    commonThoughts: ['Mi casa es un desastre', 'Soy un/a desordenado/a', 'No puedo mantener nada'],
  },
  broken_promise: {
    name: 'Promesa incumplida',
    emoji: '🤞',
    commonThoughts: ['No puedo confiar en mí', 'Siempre fallo', 'Soy una decepción'],
  },
  time_wasted: {
    name: 'Tiempo "perdido"',
    emoji: '⏰',
    commonThoughts: ['Desperdicié el día', 'Debería haber hecho más', 'El tiempo se me escapa'],
  },
  repeated_pattern: {
    name: 'Patrón repetitivo',
    emoji: '🔄',
    commonThoughts: ['Otra vez lo mismo', 'Nunca cambio', 'Estoy atrapado/a'],
  },
  physical_state: {
    name: 'Estado físico',
    emoji: '😴',
    commonThoughts: ['No debería sentirme así', 'Soy débil', 'Otros pueden y yo no'],
  },
  emotional_reaction: {
    name: 'Reacción emocional',
    emoji: '😢',
    commonThoughts: ['Soy muy sensible', 'Exagero todo', 'Debería controlarme'],
  },
  other: {
    name: 'Otro',
    emoji: '❓',
    commonThoughts: [],
  },
};

// ============================================================================
// SESIONES DE AUTOCOMPASIÓN
// ============================================================================

/**
 * Crea una nueva sesión de autocompasión
 */
export async function createCompassionSession(
  session: Omit<SelfCompassionSession, 'id' | 'metrics' | 'completedAt'>
): Promise<number> {
  await validateUserId(session.userId);

  const fullSession: Omit<SelfCompassionSession, 'id'> = {
    ...session,
    metrics: {
      criticismChange: 0,
      isolationChange: 0,
      overIdentificationChange: 0,
      overallImprovement: 0,
      timeSpentSeconds: 0,
    },
  };

  const id = await db.selfCompassionSessions.add(fullSession as SelfCompassionSession);

  // Actualizar stats
  await updateCompassionStats(session.userId);

  return id as number;
}

/**
 * Actualiza una sesión existente
 */
export async function updateCompassionSession(
  id: number,
  updates: Partial<SelfCompassionSession>
): Promise<void> {
  const session = await db.selfCompassionSessions.get(id);
  if (!session) return;

  // Si se está completando, calcular métricas
  if (updates.status === 'completed' && updates.selfKindness?.selfCriticismAfter) {
    const criticismChange =
      (updates.selfKindness.selfCriticismAfter || session.suffering.criticismIntensity) -
      session.suffering.criticismIntensity;

    const isolationChange =
      (updates.commonHumanity?.isolationAfter || session.commonHumanity?.isolationBefore || 5) -
      (session.commonHumanity?.isolationBefore || 5);

    const overIdChange =
      (updates.mindfulness?.overIdentificationAfter || session.mindfulness?.overIdentificationBefore || 5) -
      (session.mindfulness?.overIdentificationBefore || 5);

    const overallImprovement = Math.abs(criticismChange) + Math.abs(isolationChange) + Math.abs(overIdChange);

    updates.metrics = {
      criticismChange,
      isolationChange,
      overIdentificationChange: overIdChange,
      overallImprovement,
      timeSpentSeconds: updates.metrics?.timeSpentSeconds || 0,
    };

    updates.completedAt = new Date();
  }

  await db.selfCompassionSessions.update(id, updates);

  // Si se completó, actualizar stats y perfil
  if (updates.status === 'completed' && session.userId) {
    await updateCompassionStats(session.userId);
    await updateInnerCriticProfile(session.userId);
  }
}

/**
 * Obtiene sesiones del usuario
 */
export async function getUserCompassionSessions(
  userId: string,
  options?: {
    limit?: number;
    status?: 'completed' | 'in_progress';
  }
): Promise<SelfCompassionSession[]> {
  await validateUserId(userId);

  let results = await db.selfCompassionSessions
    .where('userId')
    .equals(userId)
    .reverse()
    .toArray();

  if (options?.status) {
    results = results.filter(s => s.status === options.status);
  }

  if (options?.limit) {
    results = results.slice(0, options.limit);
  }

  return results;
}

// ============================================================================
// FRASES DE COMPASIÓN
// ============================================================================

/**
 * Obtiene frases disponibles para un componente
 */
export async function getCompassionPhrases(
  userId: string,
  component?: SelfCompassionComponent
): Promise<CompassionPhrase[]> {
  await validateUserId(userId);

  let query = db.compassionPhrases.where('userId').equals(userId);
  let results = await query.toArray();

  if (component) {
    results = results.filter(p => p.component === component);
  }

  // Agregar frases predefinidas si el usuario no tiene suficientes
  const predefinedToAdd: CompassionPhrase[] = [];

  if (component) {
    const existing = results.filter(p => p.source === 'predefined').length;
    if (existing < 3) {
      PREDEFINED_PHRASES[component].slice(0, 3 - existing).forEach(text => {
        predefinedToAdd.push({
          userId,
          text,
          component,
          source: 'predefined',
          timesUsed: 0,
          avgEffectiveness: 0,
          isFavorite: false,
          createdAt: new Date(),
        });
      });
    }
  }

  // Guardar predefinidas si no existen
  for (const phrase of predefinedToAdd) {
    const exists = results.some(r => r.text === phrase.text);
    if (!exists) {
      await db.compassionPhrases.add(phrase as CompassionPhrase);
      results.push(phrase as CompassionPhrase);
    }
  }

  // Ordenar: favoritas primero, luego por efectividad
  return results.sort((a, b) => {
    if (a.isFavorite && !b.isFavorite) return -1;
    if (!a.isFavorite && b.isFavorite) return 1;
    return b.avgEffectiveness - a.avgEffectiveness;
  });
}

/**
 * Crea una frase personalizada
 */
export async function createPersonalPhrase(
  userId: string,
  text: string,
  component: SelfCompassionComponent
): Promise<number> {
  await validateUserId(userId);

  const phrase: Omit<CompassionPhrase, 'id'> = {
    userId,
    text,
    component,
    source: 'user_created',
    timesUsed: 0,
    avgEffectiveness: 0,
    isFavorite: false,
    createdAt: new Date(),
  };

  return await db.compassionPhrases.add(phrase as CompassionPhrase) as number;
}

/**
 * Registra el uso de una frase y su efectividad
 */
export async function recordPhraseUse(
  phraseId: number,
  effectivenessScore: number  // 1-10, qué tanto ayudó
): Promise<void> {
  const phrase = await db.compassionPhrases.get(phraseId);
  if (!phrase) return;

  const newTimesUsed = phrase.timesUsed + 1;
  const newAvg = (phrase.avgEffectiveness * phrase.timesUsed + effectivenessScore) / newTimesUsed;

  await db.compassionPhrases.update(phraseId, {
    timesUsed: newTimesUsed,
    avgEffectiveness: newAvg,
  });
}

/**
 * Marca/desmarca frase como favorita
 */
export async function toggleFavoritePhrase(phraseId: number): Promise<void> {
  const phrase = await db.compassionPhrases.get(phraseId);
  if (!phrase) return;

  await db.compassionPhrases.update(phraseId, {
    isFavorite: !phrase.isFavorite,
  });
}

// ============================================================================
// ESTADÍSTICAS Y PERFIL
// ============================================================================

/**
 * Obtiene o crea stats de autocompasión
 */
export async function getOrCreateCompassionStats(
  userId: string
): Promise<SelfCompassionStats> {
  await validateUserId(userId);

  let stats = await db.selfCompassionStats.get(userId);

  if (!stats) {
    stats = {
      userId,
      totalSessions: 0,
      completedSessions: 0,
      topTriggers: [],
      avgCriticismReduction: 0,
      avgIsolationReduction: 0,
      avgOverIdentificationReduction: 0,
      mostEffectiveComponent: 'self_kindness',
      favoritePhrasesCount: 0,
      compassionStreak: 0,
      longestCompassionStreak: 0,
      compassionPoints: 0,
      achievements: [],
      lastUpdated: new Date(),
    };
    await db.selfCompassionStats.add(stats);
  }

  return stats;
}

/**
 * Actualiza estadísticas basadas en sesiones
 */
async function updateCompassionStats(userId: string): Promise<void> {
  const sessions = await getUserCompassionSessions(userId);
  const completedSessions = sessions.filter(s => s.status === 'completed');
  const stats = await getOrCreateCompassionStats(userId);

  // Contar triggers
  const triggerCounts: Record<SelfCriticismTrigger, { count: number; totalImprovement: number }> = {} as any;

  completedSessions.forEach(s => {
    const trigger = s.suffering.trigger;
    if (!triggerCounts[trigger]) {
      triggerCounts[trigger] = { count: 0, totalImprovement: 0 };
    }
    triggerCounts[trigger].count++;
    triggerCounts[trigger].totalImprovement += s.metrics.overallImprovement;
  });

  const topTriggers = Object.entries(triggerCounts)
    .map(([trigger, data]) => ({
      trigger: trigger as SelfCriticismTrigger,
      count: data.count,
      avgImprovement: data.totalImprovement / data.count,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // Calcular promedios de mejora
  const avgCriticismReduction = completedSessions.length > 0
    ? completedSessions.reduce((sum, s) => sum + Math.abs(s.metrics.criticismChange), 0) / completedSessions.length
    : 0;

  const avgIsolationReduction = completedSessions.length > 0
    ? completedSessions.reduce((sum, s) => sum + Math.abs(s.metrics.isolationChange), 0) / completedSessions.length
    : 0;

  const avgOverIdReduction = completedSessions.length > 0
    ? completedSessions.reduce((sum, s) => sum + Math.abs(s.metrics.overIdentificationChange), 0) / completedSessions.length
    : 0;

  // Actualizar racha
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let newStreak = stats.compassionStreak;

  if (stats.lastSessionDate) {
    const lastDate = new Date(stats.lastSessionDate);
    lastDate.setHours(0, 0, 0, 0);
    const diffDays = Math.floor((today.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      newStreak++;
    } else if (diffDays > 1) {
      newStreak = 1;
    }
  } else {
    newStreak = 1;
  }

  // Puntos por racha
  let bonusPoints = 0;
  if (newStreak === 3) bonusPoints = COMPASSION_POINTS.streak3Days;
  else if (newStreak === 7) bonusPoints = COMPASSION_POINTS.streak7Days;
  else if (newStreak === 14) bonusPoints = COMPASSION_POINTS.streak14Days;
  else if (newStreak === 30) bonusPoints = COMPASSION_POINTS.streak30Days;

  // Contar frases favoritas
  const favoritePhrases = await db.compassionPhrases
    .where('[userId+isFavorite]')
    .equals([userId, 1])
    .count();

  await db.selfCompassionStats.put({
    ...stats,
    totalSessions: sessions.length,
    completedSessions: completedSessions.length,
    topTriggers,
    avgCriticismReduction,
    avgIsolationReduction,
    avgOverIdentificationReduction: avgOverIdReduction,
    favoritePhrasesCount: favoritePhrases,
    compassionStreak: newStreak,
    longestCompassionStreak: Math.max(stats.longestCompassionStreak, newStreak),
    compassionPoints: stats.compassionPoints + COMPASSION_POINTS.completeFullSession + bonusPoints,
    lastSessionDate: new Date(),
    lastUpdated: new Date(),
  });
}

/**
 * Actualiza el perfil de la voz crítica interna
 */
async function updateInnerCriticProfile(userId: string): Promise<void> {
  const sessions = await getUserCompassionSessions(userId, { status: 'completed' });

  if (sessions.length < 3) return; // Necesitamos al menos 3 sesiones para perfil

  let profile = await db.innerCriticProfiles.get(userId);

  // Extraer temas recurrentes de pensamientos críticos
  const criticalThoughts = sessions.map(s => s.suffering.selfCriticalThought);
  const wordCounts: Record<string, number> = {};

  criticalThoughts.forEach(thought => {
    const words = thought.toLowerCase().split(/\s+/).filter(w => w.length > 3);
    words.forEach(word => {
      wordCounts[word] = (wordCounts[word] || 0) + 1;
    });
  });

  const recurringThemes = Object.entries(wordCounts)
    .filter(([_, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([word]) => word);

  // Triggers más frecuentes
  const triggerCounts: Record<SelfCriticismTrigger, number> = {} as any;
  sessions.forEach(s => {
    triggerCounts[s.suffering.trigger] = (triggerCounts[s.suffering.trigger] || 0) + 1;
  });

  const primaryTriggers = Object.entries(triggerCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([trigger]) => trigger as SelfCriticismTrigger);

  // Frases críticas más comunes
  const commonCriticalPhrases = criticalThoughts
    .reduce((acc: Record<string, number>, thought) => {
      acc[thought] = (acc[thought] || 0) + 1;
      return acc;
    }, {});

  const topCriticalPhrases = Object.entries(commonCriticalPhrases)
    .filter(([_, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([phrase]) => phrase);

  // Patrones temporales
  const hourCounts: Record<number, number> = {};
  const dayCounts: Record<number, number> = {};

  sessions.forEach(s => {
    const date = new Date(s.timestamp);
    hourCounts[date.getHours()] = (hourCounts[date.getHours()] || 0) + 1;
    dayCounts[date.getDay()] = (dayCounts[date.getDay()] || 0) + 1;
  });

  const peakHours = Object.entries(hourCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([hour]) => hourToTimeSlot(parseInt(hour)));

  const peakDays = Object.entries(dayCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([day]) => parseInt(day));

  // Nivel base de autocrítica
  const avgCriticism = sessions.reduce((sum, s) => sum + s.suffering.criticismIntensity, 0) / sessions.length;

  // Actualizar perfil
  const newProfile: InnerCriticProfile = {
    userId,
    recurringThemes,
    commonCriticalPhrases: topCriticalPhrases,
    primaryTriggers,
    peakTimes: peakHours,
    peakDays,
    linkedCognitivePatterns: profile?.linkedCognitivePatterns || [],
    baselineSelfCriticism: avgCriticism,
    weeklyBaselineTrend: profile?.weeklyBaselineTrend || [],
    lastUpdated: new Date(),
  };

  await db.innerCriticProfiles.put(newProfile);
}

// ============================================================================
// INTEGRACIÓN CON OTROS MÓDULOS
// ============================================================================

/**
 * Crea sesión de autocompasión desde un Thought Record
 */
export async function createFromThoughtRecord(
  userId: string,
  thoughtRecordId: number,
  situation: string,
  automaticThought: string,
  detectedPattern: CognitivePattern
): Promise<number> {
  // Detectar trigger basado en patrón cognitivo
  const triggerMap: Record<CognitivePattern, SelfCriticismTrigger> = {
    'all_or_nothing': 'task_failure',
    'fortune_telling': 'repeated_pattern',
    'magnification': 'mess_accumulation',
    'should_statements': 'broken_promise',
    'emotional_reasoning': 'emotional_reaction',
    'mind_reading': 'comparison_others',
    'mental_filter': 'time_wasted',
    'disqualifying_positive': 'perceived_laziness',
    'personalization': 'broken_promise',
    'labeling': 'perceived_laziness',
    'overgeneralization': 'repeated_pattern',
  };

  const session: Omit<SelfCompassionSession, 'id' | 'metrics' | 'completedAt'> = {
    userId,
    timestamp: new Date(),
    suffering: {
      situation,
      trigger: triggerMap[detectedPattern] || 'other',
      selfCriticalThought: automaticThought,
      criticismIntensity: 6, // Por defecto medio-alto
      emotionsFelt: [],
    },
    mindfulness: {
      acknowledgment: '',
      namedEmotions: [],
      overIdentificationBefore: 5,
    },
    commonHumanity: {
      sharedExperience: '',
      isolationBefore: 5,
    },
    selfKindness: {
      friendAdvice: '',
      selfMessage: '',
      compassionPhrase: '',
    },
    connections: {
      linkedThoughtRecordId: thoughtRecordId,
      relatedCognitivePatterns: [detectedPattern],
    },
    status: 'started',
  };

  return createCompassionSession(session);
}

/**
 * Crea sesión desde un Análisis Funcional
 */
export async function createFromFunctionalAnalysis(
  userId: string,
  analysisId: number,
  situation: string,
  behaviorType: 'avoidance' | 'procrastination' | 'escape' | 'compulsion'
): Promise<number> {
  const behaviorToTrigger: Record<string, SelfCriticismTrigger> = {
    avoidance: 'task_failure',
    procrastination: 'time_wasted',
    escape: 'emotional_reaction',
    compulsion: 'repeated_pattern',
  };

  const session: Omit<SelfCompassionSession, 'id' | 'metrics' | 'completedAt'> = {
    userId,
    timestamp: new Date(),
    suffering: {
      situation,
      trigger: behaviorToTrigger[behaviorType],
      selfCriticalThought: '', // Lo completará el usuario
      criticismIntensity: 5,
      emotionsFelt: [],
    },
    mindfulness: {
      acknowledgment: '',
      namedEmotions: [],
      overIdentificationBefore: 5,
    },
    commonHumanity: {
      sharedExperience: '',
      isolationBefore: 5,
    },
    selfKindness: {
      friendAdvice: '',
      selfMessage: '',
      compassionPhrase: '',
    },
    connections: {
      linkedFunctionalAnalysisId: analysisId,
      relatedBehaviorType: behaviorType,
    },
    status: 'started',
  };

  return createCompassionSession(session);
}

// ============================================================================
// UTILIDADES
// ============================================================================

function hourToTimeSlot(hour: number): TimeSlot {
  if (hour >= 5 && hour < 8) return 'early_morning';
  if (hour >= 8 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 14) return 'midday';
  if (hour >= 14 && hour < 18) return 'afternoon';
  if (hour >= 18 && hour < 21) return 'evening';
  return 'night';
}

/**
 * Sugiere frases basadas en el trigger y el historial
 */
export async function suggestPhrases(
  userId: string,
  trigger: SelfCriticismTrigger
): Promise<{ component: SelfCompassionComponent; phrase: string }[]> {
  const suggestions: { component: SelfCompassionComponent; phrase: string }[] = [];

  // Obtener frases más efectivas del usuario
  const userPhrases = await db.compassionPhrases
    .where('userId')
    .equals(userId)
    .toArray();

  const effectivePhrases = userPhrases
    .filter(p => p.avgEffectiveness >= 6)
    .sort((a, b) => b.avgEffectiveness - a.avgEffectiveness);

  // Agregar frases del usuario primero
  effectivePhrases.slice(0, 3).forEach(p => {
    suggestions.push({ component: p.component, phrase: p.text });
  });

  // Completar con predefinidas basadas en el trigger
  const components: SelfCompassionComponent[] = ['mindfulness', 'common_humanity', 'self_kindness'];

  components.forEach(comp => {
    if (!suggestions.some(s => s.component === comp)) {
      const phrase = PREDEFINED_PHRASES[comp][0];
      suggestions.push({ component: comp, phrase });
    }
  });

  return suggestions;
}
