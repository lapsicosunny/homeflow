# Implementación de Técnicas TCC Faltantes

## Resumen
Este documento detalla la implementación propuesta para tres técnicas TCC que faltan:
1. **Self-Compassion** (Auto-compasión)
2. **Problem Solving** (Resolución de Problemas)
3. **Relaxation** (Relajación)

Cada una incluye gamificación integrada con el sistema existente de puntos, racha y logros.

---

## 1. SELF-COMPASSION - "El Amigo Interior"

### Concepto
Convertir la auto-compasión en una conversación con tu "yo amigo" - la versión de ti que hablaría con compasión a alguien que quieres.

### Ruta: `/library/self-compassion`

### Fases del Flujo

```
Phase 1: "La Situación Difícil" (situation)
- Usuario describe brevemente qué le está pasando
- Opcional: Seleccionar emoción actual
- Validación inmediata: "Es normal sentirse así"

Phase 2: "El Crítico Interior" (critic)
- "¿Qué te estás diciendo a ti mismo/a sobre esto?"
- Detectar auto-crítica severa
- Mostrar: "Notamos que estás siendo muy duro/a contigo"

Phase 3: "El Amigo Interior" (friend)
- "Si un amigo que amas estuviera pasando por esto, ¿qué le dirías?"
- Usuario escribe el mensaje de apoyo
- Animación: El mensaje se "transforma" visualmente

Phase 4: "Recibe el Mensaje" (receive)
- "Ahora, recibe estas palabras para ti:"
- Mostrar el mensaje del usuario en formato especial (carta, burbuja de amor)
- Opción de escucharlo en audio (TTS opcional futuro)

Phase 5: "Humanidad Compartida" (shared)
- "No estás solo/a. Muchas personas sienten esto."
- Mostrar estadística anónima: "X personas también han sentido [emoción] esta semana"
- Frase de normalización

Phase 6: "Una Acción Amable" (action)
- Sugerir micro-acciones de autocuidado:
  - "Tomar un vaso de agua"
  - "Respirar 3 veces profundo"
  - "Poner una mano en el pecho"
  - "Escribir una cosa que hiciste bien hoy"
- Usuario selecciona una

Phase 7: "Cierre Compasivo" (complete)
- Resumen visual del ejercicio
- Flor plantada en jardín (si integra con Mental Garden)
- Puntos ganados
```

### Gamificación

| Elemento | Detalle |
|----------|---------|
| **Puntos base** | 15 puntos por completar |
| **Bonus emocional** | +5 por cada punto de mejora en ánimo |
| **Bonus de profundidad** | +10 si escribe >50 palabras de auto-compasión |
| **Racha especial** | "Racha de Amabilidad" - días consecutivos usando self-compassion |

### Logros Desbloqueables

```typescript
SELF_COMPASSION_ACHIEVEMENTS = {
  first_kindness: {
    name: 'Primera Amabilidad',
    description: 'Completaste tu primer ejercicio de auto-compasión',
    emoji: '💚',
    points: 20,
  },
  kind_words: {
    name: 'Palabras Amables',
    description: 'Escribiste 10 mensajes de auto-compasión',
    emoji: '💌',
    points: 50,
  },
  inner_friend: {
    name: 'Amigo Interior',
    description: '7 días de racha de auto-compasión',
    emoji: '🤗',
    points: 100,
  },
  compassion_master: {
    name: 'Maestro de la Compasión',
    description: 'Completaste 30 ejercicios de auto-compasión',
    emoji: '🌸',
    points: 200,
  },
};
```

### Integración con Mental Garden
- Cada ejercicio completo planta una **flor rosa** 🌸
- Las flores de auto-compasión tienen un brillo especial
- Representan "flores de amabilidad"

### Base de Datos Nueva

```typescript
interface SelfCompassionRecord {
  id?: number;
  userId: string;
  timestamp: Date;

  // Contenido
  situation: string;
  emotion: ThoughtEmotion;
  emotionIntensityBefore: number;
  emotionIntensityAfter: number;

  // El ejercicio
  selfCriticism: string;          // Lo que se decía
  compassionateMessage: string;   // Lo que le diría a un amigo
  actionChosen: string;           // Acción de autocuidado elegida
  actionCompleted: boolean;

  // Métricas
  messageLength: number;
  completedAllPhases: boolean;
}
```

---

## 2. PROBLEM SOLVING - "El Taller de Soluciones"

### Concepto
Un "taller" visual donde el problema grande se divide en piezas pequeñas y manejables, como un rompecabezas.

### Ruta: `/workshop/problem-solving`

### Fases del Flujo

```
Phase 1: "Define el Problema" (define)
- "¿Qué problema te está bloqueando?"
- Espacio para escribir libremente
- Categorizar: Casa / Personal / Trabajo / Relaciones / Otro

Phase 2: "Zoom Out" (perspective)
- "En una escala del 1-10, ¿qué tan grave es realmente?"
- Mostrar escala visual
- "¿Qué pasaría si no hicieras nada?" (para perspectiva)
- Pregunta: "¿Es solucionable?" (Sí/Parcialmente/No)

Phase 3: "Lluvia de Ideas" (brainstorm)
- "Escribe TODAS las posibles soluciones, sin juzgar"
- Interface: Añadir ideas como "post-its" virtuales
- Mínimo 3 ideas para continuar
- Incluir ideas locas/creativas (reduce presión)

Phase 4: "Evaluar Opciones" (evaluate)
- Mostrar cada idea con:
  - "¿Qué tan fácil?" (1-5 estrellas)
  - "¿Qué tan efectivo?" (1-5 estrellas)
- Calcular automáticamente: Facilidad × Efectividad = Score
- Mostrar ranking visual

Phase 5: "Elegir y Planificar" (plan)
- Mostrar top 3 opciones
- Usuario elige una
- "¿Cuál es el PRIMER paso pequeño?"
- Escribir un micro-paso (máx 1 minuto)

Phase 6: "Compromiso" (commit)
- "¿Cuándo vas a hacer este primer paso?"
- Opciones: Ahora / En 5 minutos / Hoy más tarde / Mañana
- Si elige "Ahora": Transición a ejecución
- Si elige después: Agendar recordatorio

Phase 7: "Cierre" (complete)
- Resumen visual del plan
- Guardar para referencia futura
- Puntos ganados
- Opción: "Resolver otro problema" o "Volver"
```

### Gamificación

| Elemento | Detalle |
|----------|---------|
| **Puntos base** | 20 puntos por completar el proceso |
| **Bonus ideas** | +2 puntos por cada idea extra (más de 3) |
| **Bonus acción inmediata** | +15 si elige "Ahora" y completa |
| **Bonus seguimiento** | +10 si completa el paso programado |

### Logros Desbloqueables

```typescript
PROBLEM_SOLVING_ACHIEVEMENTS = {
  first_solution: {
    name: 'Primera Solución',
    description: 'Resolviste tu primer problema con el taller',
    emoji: '🧩',
    points: 25,
  },
  idea_machine: {
    name: 'Máquina de Ideas',
    description: 'Generaste 20+ ideas en total',
    emoji: '💡',
    points: 50,
  },
  action_taker: {
    name: 'Persona de Acción',
    description: 'Elegiste "Ahora" 5 veces y completaste',
    emoji: '⚡',
    points: 75,
  },
  problem_crusher: {
    name: 'Aplasta-Problemas',
    description: 'Completaste 10 sesiones del taller',
    emoji: '🔨',
    points: 150,
  },
  systematic_solver: {
    name: 'Solucionador Sistemático',
    description: 'Resolviste problemas en 5 categorías diferentes',
    emoji: '🎯',
    points: 100,
  },
};
```

### Visualización
- **Rompecabezas**: El problema grande se divide en piezas
- **Post-its animados**: Las ideas aparecen como notas adhesivas
- **Barra de progreso**: Muestra el avance en las fases
- **Confeti**: Al completar

### Base de Datos Nueva

```typescript
interface ProblemSolvingSession {
  id?: number;
  userId: string;
  timestamp: Date;

  // El problema
  problemDescription: string;
  category: 'home' | 'personal' | 'work' | 'relationships' | 'other';
  severityRating: number;        // 1-10
  isSolvable: 'yes' | 'partially' | 'no';

  // Soluciones
  ideas: Array<{
    text: string;
    feasibility: number;      // 1-5
    effectiveness: number;    // 1-5
    score: number;            // calculado
  }>;

  // Plan
  chosenSolution: string;
  firstStep: string;
  scheduledFor: 'now' | 'soon' | 'today' | 'tomorrow';
  scheduledTime?: Date;

  // Seguimiento
  firstStepCompleted: boolean;
  completedAt?: Date;

  // Métricas
  ideasCount: number;
  timeSpent: number;          // segundos
}
```

---

## 3. RELAXATION - "El Refugio de Calma"

### Concepto
Un espacio visual de calma con múltiples técnicas de relajación cortas y guiadas. Interfaz tipo "menú de spa" con opciones rápidas.

### Ruta: `/relax` (con subrutas)

### Estructura de Subrutas

```
/relax                    → Menú principal (El Refugio)
/relax/breathing         → Ejercicios de respiración
/relax/grounding         → Técnicas de anclaje (5-4-3-2-1)
/relax/body-scan         → Escaneo corporal rápido
/relax/visualization     → Visualización guiada
/relax/sounds            → Sonidos relajantes (lluvia, naturaleza)
```

### Menú Principal (El Refugio)

```tsx
// Tarjetas visuales con:
const RELAX_TECHNIQUES = [
  {
    id: 'breathing',
    name: 'Respiración',
    emoji: '🌬️',
    duration: '2-5 min',
    description: 'Calma tu sistema nervioso',
    color: 'sky',
    exercises: ['4-7-8', 'box_breathing', 'deep_breaths'],
  },
  {
    id: 'grounding',
    name: 'Anclaje 5-4-3-2-1',
    emoji: '🌳',
    duration: '3 min',
    description: 'Vuelve al presente',
    color: 'green',
  },
  {
    id: 'body_scan',
    name: 'Escaneo Corporal',
    emoji: '🧘',
    duration: '5 min',
    description: 'Suelta la tensión',
    color: 'purple',
  },
  {
    id: 'visualization',
    name: 'Lugar Seguro',
    emoji: '🏝️',
    duration: '3-5 min',
    description: 'Imagina tu refugio',
    color: 'amber',
  },
];
```

### Técnica: Respiración

```
Ejercicio: "Respiración 4-7-8"

Phase 1: Intro (5 seg)
- "Vamos a calmar tu sistema nervioso con respiración lenta"
- Animación de bienvenida suave

Phase 2: Postura (10 seg)
- "Siéntate cómodo/a o recuéstate"
- "Relaja los hombros"
- Ilustración de postura

Phase 3: Ciclos de Respiración (3-5 repeticiones)
- Inhala: Círculo se expande (4 seg)
- Sostén: Círculo quieto (7 seg)
- Exhala: Círculo se contrae (8 seg)
- Contador visual: "Ciclo 1 de 3"
- Sonido suave opcional (campana, ola)

Phase 4: Transición (5 seg)
- "Vuelve gradualmente"
- "Nota cómo te sientes ahora"

Phase 5: Check-in
- "¿Cómo te sientes ahora?" (mejor/igual/peor)
- Registro del cambio
```

### Técnica: Grounding 5-4-3-2-1

```
Guía paso a paso con animaciones:

Step 1: "5 cosas que puedes VER" 👀
- Campo de texto o lista
- Animación: Ojos

Step 2: "4 cosas que puedes TOCAR" ✋
- Campo de texto
- Animación: Mano

Step 3: "3 cosas que puedes OÍR" 👂
- Campo de texto
- Animación: Oreja

Step 4: "2 cosas que puedes OLER" 👃
- Campo de texto
- Animación: Nariz

Step 5: "1 cosa que puedes SABOREAR" 👅
- Campo de texto
- Animación: Boca

Cierre:
- "Estás aquí. Estás presente. Estás a salvo."
- Animación de calma
```

### Técnica: Escaneo Corporal

```
Guía de 5 minutos:

Zonas (30-45 seg cada una):
1. Pies y piernas → "Siente el peso, suelta"
2. Caderas y abdomen → "Respira hacia aquí"
3. Pecho y espalda → "Deja caer los hombros"
4. Brazos y manos → "Suelta la tensión"
5. Cuello y cara → "Relaja la mandíbula"
6. Integración → "Siente todo el cuerpo relajado"

Interface:
- Silueta del cuerpo que se ilumina por zonas
- Texto guía + opción de audio
- Fondo con gradiente suave
```

### Gamificación del Sistema Relax

| Elemento | Detalle |
|----------|---------|
| **Puntos base** | 10 puntos por técnica completada |
| **Bonus consistencia** | +5 si usas relax 3+ días seguidos |
| **Bonus exploración** | +15 por probar las 4 técnicas diferentes |
| **Bonus mejora de ánimo** | +5 por cada punto de mejora |

### Logros Desbloqueables

```typescript
RELAXATION_ACHIEVEMENTS = {
  first_breath: {
    name: 'Primera Respiración',
    description: 'Completaste tu primer ejercicio de respiración',
    emoji: '🌬️',
    points: 15,
  },
  grounded: {
    name: 'Anclado/a',
    description: 'Usaste la técnica 5-4-3-2-1',
    emoji: '🌳',
    points: 15,
  },
  body_aware: {
    name: 'Consciente del Cuerpo',
    description: 'Completaste un escaneo corporal',
    emoji: '🧘',
    points: 15,
  },
  calm_explorer: {
    name: 'Explorador de la Calma',
    description: 'Probaste las 4 técnicas de relajación',
    emoji: '🗺️',
    points: 50,
  },
  zen_master: {
    name: 'Maestro Zen',
    description: '7 días consecutivos usando técnicas de relajación',
    emoji: '☯️',
    points: 100,
  },
  breath_expert: {
    name: 'Experto en Respiración',
    description: 'Completaste 50 ejercicios de respiración',
    emoji: '💨',
    points: 150,
  },
};
```

### Base de Datos Nueva

```typescript
interface RelaxationSession {
  id?: number;
  userId: string;
  timestamp: Date;

  // Técnica usada
  technique: 'breathing' | 'grounding' | 'body_scan' | 'visualization';
  exerciseVariant?: string;    // ej: '4-7-8', 'box_breathing'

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
}
```

---

## GAMIFICACIÓN TRANSVERSAL

### Sistema de "Wellness Points" (Puntos de Bienestar)

Además de los puntos normales por tareas, crear una categoría especial:

```typescript
interface WellnessPoints {
  selfCompassion: number;
  problemSolving: number;
  relaxation: number;
  total: number;
}
```

### Racha de Autocuidado

Una racha separada que cuenta días donde el usuario usó AL MENOS una técnica de bienestar (no solo tareas):

```typescript
wellnessStreak: number;    // Días consecutivos con técnica TCC
```

### Logros Combinados

```typescript
COMBINED_WELLNESS_ACHIEVEMENTS = {
  balanced_self: {
    name: 'Yo Equilibrado',
    description: 'Usaste las 3 técnicas de bienestar en una semana',
    emoji: '⚖️',
    points: 75,
  },
  wellness_week: {
    name: 'Semana de Bienestar',
    description: '7 días de racha de autocuidado',
    emoji: '🌈',
    points: 100,
  },
  wellness_month: {
    name: 'Mes de Bienestar',
    description: '30 días de racha de autocuidado',
    emoji: '🏆',
    points: 500,
  },
  toolkit_master: {
    name: 'Maestro del Kit',
    description: 'Completaste 10 sesiones de cada técnica',
    emoji: '🧰',
    points: 300,
  },
};
```

---

## INTEGRACIÓN CON EL SISTEMA EXISTENTE

### 1. Actualizar TCCEngine

```typescript
// Añadir nuevas rutas a TCC_TECHNIQUES_INFO
self_compassion: {
  name: 'Auto-Compasión',
  route: '/library/self-compassion',  // Actualizar de placeholder
  durationMinutes: 5,
  bestFor: ['emotional', 'cognitive'],
  requiresHighEnergy: false,
},
problem_solving: {
  name: 'Resolución de Problemas',
  route: '/workshop/problem-solving',  // Actualizar de placeholder
  durationMinutes: 10,
  bestFor: ['environmental', 'behavioral'],
  requiresHighEnergy: true,
},
relaxation: {
  name: 'Relajación',
  route: '/relax',  // Actualizar de placeholder
  durationMinutes: 5,
  bestFor: ['emotional', 'physical'],
  requiresHighEnergy: false,
},
```

### 2. Actualizar database.ts

Añadir nuevas tablas:
- `selfCompassionRecords`
- `problemSolvingSessions`
- `relaxationSessions`

### 3. Actualizar UserProgress

```typescript
interface UserProgress {
  // ... existente

  // Nuevo: Wellness
  wellnessStreak: number;
  longestWellnessStreak: number;
  totalSelfCompassionSessions: number;
  totalProblemSolvingSessions: number;
  totalRelaxationSessions: number;
  wellnessAchievements: string[];
}
```

### 4. Nuevas Rutas en App.tsx

```tsx
// TCC Library
<Route path="/library/self-compassion" element={<SelfCompassionFlow />} />

// TCC Workshop
<Route path="/workshop/problem-solving" element={<ProblemSolvingFlow />} />

// Relax
<Route path="/relax" element={<RelaxHub />} />
<Route path="/relax/breathing" element={<BreathingExercise />} />
<Route path="/relax/grounding" element={<GroundingExercise />} />
<Route path="/relax/body-scan" element={<BodyScanExercise />} />
<Route path="/relax/visualization" element={<VisualizationExercise />} />
```

---

## PRIORIDAD DE IMPLEMENTACIÓN

### Fase 1: Relaxation (Más Urgente)
- Ya tiene ruta placeholder que usuarios podrían encontrar
- Técnicas más simples de implementar
- Alto impacto inmediato para ansiedad

### Fase 2: Self-Compassion
- Complementa al Detective de Pensamientos
- Importante para usuarios con auto-crítica severa
- Integración natural con emociones detectadas

### Fase 3: Problem Solving
- Más compleja de implementar
- Requiere más energía del usuario
- Ideal para cuando otras técnicas están funcionando

---

## ESTIMACIÓN DE ARCHIVOS

```
src/features/wellness/          # Nueva feature
├── components/
│   ├── SelfCompassionFlow.tsx  (~400 líneas)
│   ├── ProblemSolvingFlow.tsx  (~500 líneas)
│   ├── RelaxHub.tsx            (~200 líneas)
│   ├── BreathingExercise.tsx   (~350 líneas)
│   ├── GroundingExercise.tsx   (~300 líneas)
│   ├── BodyScanExercise.tsx    (~300 líneas)
│   └── VisualizationExercise.tsx (~250 líneas)
├── hooks/
│   └── useWellnessProgress.ts  (~150 líneas)
└── types/
    └── index.ts                (~100 líneas)

src/db/operations/
├── selfCompassion.ts           (~200 líneas)
├── problemSolving.ts           (~200 líneas)
└── relaxation.ts               (~200 líneas)
```

**Total estimado: ~2,650 líneas de código nuevo**
