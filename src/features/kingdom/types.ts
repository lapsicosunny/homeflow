/**
 * El Reino Interior - Tipos y Constantes
 *
 * Sistema narrativo que transforma las técnicas TCC en lugares mágicos
 * y actividades en aventuras significativas.
 */

// ============================================================================
// LUGARES DEL REINO
// ============================================================================

export type KingdomPlaceId =
  | 'detective_tower'      // Reestructuración cognitiva
  | 'alchemist_lab'        // Laboratorio de registros
  | 'calm_oasis'           // Relajación/Wellness
  | 'brave_mountain'       // Exposición gradual
  | 'inventor_workshop'    // Resolución de problemas
  | 'experiment_garden'    // Experimentos conductuales
  | 'heart_sanctuary'      // Autocompasión
  | 'pattern_hall'         // Análisis ABC/Funcional
  | 'task_village'         // Tareas del hogar
  | 'micro_portal';        // Micro-sesiones

export interface KingdomPlace {
  id: KingdomPlaceId;
  name: string;
  emoji: string;
  icon: string; // Para ilustraciones SVG
  description: string;
  lore: string; // Historia del lugar
  route: string;
  gradient: string;
  color: string;
  character?: KingdomCharacter;
  unlockEnergy?: number; // Energía necesaria para desbloquear
}

// ============================================================================
// PERSONAJES GUÍA
// ============================================================================

export type CharacterId =
  | 'detective'
  | 'alchemist'
  | 'oasis_guardian'
  | 'brave_lion'
  | 'inventor'
  | 'gardener'
  | 'healer'
  | 'sage';

export interface KingdomCharacter {
  id: CharacterId;
  name: string;
  emoji: string;
  title: string;
  personality: string;
  catchphrase: string;
  encouragements: string[];
}

// ============================================================================
// RANGOS DEL GUARDIÁN
// ============================================================================

export type GuardianRankId =
  | 'apprentice'
  | 'explorer'
  | 'guardian'
  | 'protector'
  | 'sage';

export interface GuardianRank {
  id: GuardianRankId;
  name: string;
  title: string;
  emoji: string;
  description: string;
  minEnergy: number;
  maxEnergy: number;
  gradient: string;
  color: string;
}

// ============================================================================
// CLIMA DEL REINO (Estado emocional)
// ============================================================================

export type KingdomWeather =
  | 'storm'      // very_bad
  | 'cloudy'     // bad
  | 'foggy'      // neutral
  | 'sunny'      // good
  | 'radiant';   // very_good

export interface WeatherState {
  weather: KingdomWeather;
  emoji: string;
  label: string;
  description: string;
  color: string;
  gradient: string;
}

// ============================================================================
// MISIONES (QUESTS)
// ============================================================================

export interface KingdomQuest {
  id: string;
  title: string;
  description: string;
  emoji: string;
  place: KingdomPlaceId;
  targetCount: number;
  currentCount: number;
  energyReward: number;
  isCompleted: boolean;
  narrative: string; // Descripción narrativa al completar
}

// ============================================================================
// CONSTANTES
// ============================================================================

export const KINGDOM_CHARACTERS: Record<CharacterId, KingdomCharacter> = {
  detective: {
    id: 'detective',
    name: 'El Detective',
    emoji: '🔍',
    title: 'Investigador de Pensamientos',
    personality: 'Curioso, metódico, perspicaz',
    catchphrase: 'Ningún pensamiento escapa a mi investigación',
    encouragements: [
      '¿Qué pruebas tenemos realmente?',
      'Examinemos esto con calma...',
      'Interesante... pero ¿es un hecho o una suposición?',
      '¡Buen trabajo, detective! Has encontrado una pista importante.',
    ],
  },
  alchemist: {
    id: 'alchemist',
    name: 'El Alquimista',
    emoji: '🧪',
    title: 'Transformador de Emociones',
    personality: 'Sabio, paciente, observador',
    catchphrase: 'Cada emoción es un ingrediente valioso',
    encouragements: [
      'Registrar es el primer paso para entender...',
      'Este descubrimiento enriquece nuestro conocimiento.',
      'El Gran Libro agradece tu contribución.',
      '¡Excelente! Has capturado la esencia de este momento.',
    ],
  },
  oasis_guardian: {
    id: 'oasis_guardian',
    name: 'La Guardiana',
    emoji: '🧘',
    title: 'Protectora del Oasis',
    personality: 'Serena, acogedora, reconfortante',
    catchphrase: 'Respira... el agua siempre encuentra su calma',
    encouragements: [
      'Deja que la calma te envuelva...',
      'Aquí estás a salvo. Respira.',
      'El oasis siempre está aquí para ti.',
      'Siente cómo la paz restaura tu energía.',
    ],
  },
  brave_lion: {
    id: 'brave_lion',
    name: 'León Amable',
    emoji: '🦁',
    title: 'Guía de los Valientes',
    personality: 'Valiente, compasivo, paciente',
    catchphrase: 'El coraje no es ausencia de miedo, sino dar un paso más',
    encouragements: [
      'Un paso a la vez. No hay prisa.',
      'Cada peldaño que subes te hace más fuerte.',
      '¡Mira cuánto has avanzado!',
      'El miedo es solo un visitante. Tú eres el dueño del camino.',
    ],
  },
  inventor: {
    id: 'inventor',
    name: 'El Inventor',
    emoji: '🧩',
    title: 'Creador de Soluciones',
    personality: 'Ingenioso, optimista, creativo',
    catchphrase: 'Todo problema es un puzzle esperando ser resuelto',
    encouragements: [
      '¡Veamos qué podemos construir!',
      'Cada pieza tiene su lugar...',
      '¡Brillante! Esta solución tiene potencial.',
      'Los mejores inventos nacen de la perseverancia.',
    ],
  },
  gardener: {
    id: 'gardener',
    name: 'La Jardinera',
    emoji: '🌱',
    title: 'Cuidadora del Jardín',
    personality: 'Curiosa, científica, esperanzada',
    catchphrase: 'Planta hipótesis, riégalas con acción, observa qué florece',
    encouragements: [
      '¿Qué pasaría si probamos...?',
      'Cada experimento nos enseña algo nuevo.',
      '¡Mira! Algo está floreciendo.',
      'La realidad a veces nos sorprende gratamente.',
    ],
  },
  healer: {
    id: 'healer',
    name: 'La Sanadora',
    emoji: '💚',
    title: 'Guardiana del Corazón',
    personality: 'Compasiva, cálida, sabia',
    catchphrase: '¿Qué le dirías a alguien que amas en tu situación?',
    encouragements: [
      'Mereces la misma compasión que das a otros.',
      'Está bien no estar bien. Estoy aquí contigo.',
      'Tu corazón también necesita cuidados.',
      'Háblate con la ternura que mereces.',
    ],
  },
  sage: {
    id: 'sage',
    name: 'El Sabio',
    emoji: '📜',
    title: 'Guardián de los Patrones',
    personality: 'Antiguo, perceptivo, revelador',
    catchphrase: 'Los patrones ocultos revelan verdades profundas',
    encouragements: [
      'Observa... ¿ves el patrón que emerge?',
      'El pasado ilumina el presente.',
      '¡Ajá! Aquí está la conexión.',
      'Comprender es el primer paso para transformar.',
    ],
  },
};

export const KINGDOM_PLACES: KingdomPlace[] = [
  {
    id: 'detective_tower',
    name: 'Torre del Detective',
    emoji: '🔍',
    icon: 'tower',
    description: 'Investiga tus pensamientos',
    lore: 'En lo alto de la torre, el Detective examina cada pensamiento sospechoso con su lupa mágica. Aquí, las ideas se analizan como pistas en un misterio fascinante.',
    route: '/kingdom/detective',
    gradient: 'from-indigo-500 to-purple-600',
    color: '#667eea',
    character: KINGDOM_CHARACTERS.detective,
  },
  {
    id: 'alchemist_lab',
    name: 'Laboratorio del Alquimista',
    emoji: '🧪',
    icon: 'lab',
    description: 'Registra tus descubrimientos',
    lore: 'Entre probetas y pergaminos antiguos, el Alquimista transforma emociones en conocimiento. Cada registro es un ingrediente valioso para la poción de la sabiduría.',
    route: '/lab',
    gradient: 'from-violet-500 to-purple-600',
    color: '#8b5cf6',
    character: KINGDOM_CHARACTERS.alchemist,
  },
  {
    id: 'calm_oasis',
    name: 'Oasis de Calma',
    emoji: '🌊',
    icon: 'oasis',
    description: 'Encuentra tu paz interior',
    lore: 'Un refugio secreto donde aguas cristalinas reflejan cielos serenos. La Guardiana te guía hacia la calma que siempre habita en tu interior.',
    route: '/relax',
    gradient: 'from-cyan-500 to-teal-500',
    color: '#06b6d4',
    character: KINGDOM_CHARACTERS.oasis_guardian,
  },
  {
    id: 'brave_mountain',
    name: 'Montaña de los Valientes',
    emoji: '🏔️',
    icon: 'mountain',
    description: 'Supera tus miedos paso a paso',
    lore: 'Una montaña majestuosa donde cada peldaño representa un acto de coraje. El León Amable acompaña a quienes se atreven a subir.',
    route: '/workshop/exposure',
    gradient: 'from-orange-500 to-red-500',
    color: '#f97316',
    character: KINGDOM_CHARACTERS.brave_lion,
    unlockEnergy: 50,
  },
  {
    id: 'inventor_workshop',
    name: 'Taller del Inventor',
    emoji: '🧩',
    icon: 'workshop',
    description: 'Construye soluciones creativas',
    lore: 'Un taller lleno de engranajes y posibilidades. Aquí los problemas se desarman pieza a pieza hasta encontrar la solución perfecta.',
    route: '/workshop/problem-solving',
    gradient: 'from-amber-500 to-orange-500',
    color: '#f59e0b',
    character: KINGDOM_CHARACTERS.inventor,
    unlockEnergy: 100,
  },
  {
    id: 'experiment_garden',
    name: 'Jardín de Experimentos',
    emoji: '🌱',
    icon: 'garden',
    description: 'Prueba nuevas posibilidades',
    lore: 'Un jardín mágico donde las hipótesis se plantan como semillas. Riégalas con acción y observa qué realidades florecen.',
    route: '/workshop/experiment',
    gradient: 'from-lime-500 to-green-500',
    color: '#84cc16',
    character: KINGDOM_CHARACTERS.gardener,
    unlockEnergy: 150,
  },
  {
    id: 'heart_sanctuary',
    name: 'Santuario del Corazón',
    emoji: '💚',
    icon: 'sanctuary',
    description: 'Cultiva la autocompasión',
    lore: 'Un templo sagrado donde aprendes a hablarte con la misma ternura que a un ser querido. La Sanadora guarda la llama de la compasión.',
    route: '/library/compassion',
    gradient: 'from-pink-500 to-rose-500',
    color: '#ec4899',
    character: KINGDOM_CHARACTERS.healer,
  },
  {
    id: 'pattern_hall',
    name: 'Sala de los Patrones',
    emoji: '📜',
    icon: 'hall',
    description: 'Descubre conexiones ocultas',
    lore: 'Antiguos pergaminos cubren las paredes de esta sala misteriosa. El Sabio te ayuda a leer los patrones que dan forma a tus acciones.',
    route: '/library/analysis',
    gradient: 'from-slate-600 to-slate-800',
    color: '#475569',
    character: KINGDOM_CHARACTERS.sage,
  },
  {
    id: 'task_village',
    name: 'Aldea de las Tareas',
    emoji: '🏠',
    icon: 'village',
    description: 'Haz crecer tu hogar',
    lore: 'Una acogedora aldea que prospera con cada pequeña tarea completada. Los habitantes celebran cada contribución, por pequeña que sea.',
    route: '/my-tasks',
    gradient: 'from-emerald-500 to-green-600',
    color: '#10b981',
  },
  {
    id: 'micro_portal',
    name: 'Portal de Momentos',
    emoji: '⚡',
    icon: 'portal',
    description: 'Viajes rápidos a la calma',
    lore: 'Portales mágicos que en segundos te transportan a estados de mayor paz. Perfectos para cuando el tiempo es escaso pero la necesidad es grande.',
    route: '/micro-session',
    gradient: 'from-yellow-400 to-amber-500',
    color: '#fbbf24',
  },
];

export const GUARDIAN_RANKS: GuardianRank[] = [
  {
    id: 'apprentice',
    name: 'Aprendiz',
    title: 'Aprendiz del Reino',
    emoji: '🌱',
    description: 'Tus primeros pasos en el Reino Interior',
    minEnergy: 0,
    maxEnergy: 99,
    gradient: 'from-lime-400 to-green-500',
    color: '#84cc16',
  },
  {
    id: 'explorer',
    name: 'Explorador',
    title: 'Explorador de Senderos',
    emoji: '🌿',
    description: 'Descubriendo los caminos del reino',
    minEnergy: 100,
    maxEnergy: 299,
    gradient: 'from-green-400 to-emerald-500',
    color: '#22c55e',
  },
  {
    id: 'guardian',
    name: 'Guardián',
    title: 'Guardián del Valle',
    emoji: '🌳',
    description: 'Protector de la paz interior',
    minEnergy: 300,
    maxEnergy: 599,
    gradient: 'from-emerald-400 to-teal-500',
    color: '#10b981',
  },
  {
    id: 'protector',
    name: 'Protector',
    title: 'Protector del Bosque',
    emoji: '🌲',
    description: 'Fuerza y sabiduría combinadas',
    minEnergy: 600,
    maxEnergy: 999,
    gradient: 'from-teal-400 to-cyan-500',
    color: '#14b8a6',
  },
  {
    id: 'sage',
    name: 'Sabio',
    title: 'Sabio de la Montaña',
    emoji: '🏔️',
    description: 'Maestría del bienestar interior',
    minEnergy: 1000,
    maxEnergy: Infinity,
    gradient: 'from-cyan-400 to-blue-500',
    color: '#0ea5e9',
  },
];

export const KINGDOM_WEATHER: Record<KingdomWeather, WeatherState> = {
  storm: {
    weather: 'storm',
    emoji: '⛈️',
    label: 'Tormenta',
    description: 'Nubes oscuras cubren el cielo',
    color: '#6b7280',
    gradient: 'from-slate-600 to-slate-800',
  },
  cloudy: {
    weather: 'cloudy',
    emoji: '☁️',
    label: 'Nublado',
    description: 'Las nubes ocultan el sol',
    color: '#9ca3af',
    gradient: 'from-slate-400 to-slate-600',
  },
  foggy: {
    weather: 'foggy',
    emoji: '🌫️',
    label: 'Brumoso',
    description: 'Una suave niebla envuelve el reino',
    color: '#d1d5db',
    gradient: 'from-gray-300 to-gray-500',
  },
  sunny: {
    weather: 'sunny',
    emoji: '☀️',
    label: 'Soleado',
    description: 'El sol ilumina el reino',
    color: '#fbbf24',
    gradient: 'from-amber-400 to-yellow-500',
  },
  radiant: {
    weather: 'radiant',
    emoji: '✨',
    label: 'Radiante',
    description: 'El reino brilla con luz propia',
    color: '#fcd34d',
    gradient: 'from-yellow-300 to-amber-400',
  },
};

// Mapeo de MoodLevel a Weather
export const MOOD_TO_WEATHER: Record<string, KingdomWeather> = {
  very_bad: 'storm',
  bad: 'cloudy',
  neutral: 'foggy',
  good: 'sunny',
  very_good: 'radiant',
};

// ============================================================================
// INTRO STORY
// ============================================================================

export interface StoryPage {
  id: number;
  text: string;
  emphasis?: string;
  background: string;
  animation: 'fade' | 'float' | 'zoom' | 'slide';
  duration: number; // segundos
}

export const INTRO_STORY: StoryPage[] = [
  {
    id: 1,
    text: 'Dentro de cada persona existe un lugar especial...',
    emphasis: 'un Reino Interior',
    background: 'from-indigo-900 via-purple-900 to-slate-900',
    animation: 'fade',
    duration: 4,
  },
  {
    id: 2,
    text: 'Un mundo mágico donde habitan pensamientos, emociones y recuerdos.',
    background: 'from-purple-900 via-indigo-800 to-blue-900',
    animation: 'float',
    duration: 4,
  },
  {
    id: 3,
    text: 'A veces, tormentas oscurecen el cielo...',
    emphasis: 'monstruos de preocupación rondan los caminos',
    background: 'from-slate-800 via-gray-900 to-slate-900',
    animation: 'zoom',
    duration: 4,
  },
  {
    id: 4,
    text: 'Y la niebla de la confusión cubre los valles.',
    background: 'from-gray-700 via-slate-800 to-gray-900',
    animation: 'fade',
    duration: 3,
  },
  {
    id: 5,
    text: 'Pero hay buenas noticias...',
    emphasis: 'Tú eres el Guardián de este reino',
    background: 'from-amber-900 via-orange-900 to-red-900',
    animation: 'slide',
    duration: 4,
  },
  {
    id: 6,
    text: 'Y con las herramientas adecuadas...',
    background: 'from-emerald-900 via-teal-800 to-cyan-900',
    animation: 'float',
    duration: 3,
  },
  {
    id: 7,
    text: 'Puedes restaurar la paz y hacer florecer tu tierra interior.',
    emphasis: '¿Estás listo para comenzar tu aventura?',
    background: 'from-cyan-800 via-blue-700 to-indigo-800',
    animation: 'zoom',
    duration: 5,
  },
];

// ============================================================================
// MENSAJES NARRATIVOS
// ============================================================================

export const NARRATIVE_MESSAGES = {
  energy_gained: [
    '¡Luz nueva brilla en el reino! +{amount}⚡',
    'Tu energía fortalece el reino. +{amount}⚡',
    'El reino prospera con tu esfuerzo. +{amount}⚡',
  ],
  level_up: [
    '🎉 ¡El Reino celebra! Ahora eres {title}',
    '✨ Una nueva era comienza. Bienvenido, {title}',
    '🌟 Tu dedicación ha dado frutos. ¡Eres {title}!',
  ],
  streak: [
    '🔥 {days} días cuidando tu reino',
    '✨ {days} amaneceres de dedicación',
    '💪 {days} días de viaje continuo',
  ],
  quest_completed: [
    '📜 Misión cumplida: {quest}',
    '⚔️ ¡Victoria! Has completado: {quest}',
    '🏆 El reino agradece tu hazaña: {quest}',
  ],
  place_visited: [
    'Bienvenido de vuelta a {place}',
    '{character} te saluda en {place}',
    'Las puertas de {place} se abren ante ti',
  ],
  encouragement: [
    'El reino confía en ti, Guardián.',
    'Cada paso cuenta en este viaje.',
    'Tu luz interior ilumina el camino.',
    'Los habitantes del reino te animan.',
  ],
};
