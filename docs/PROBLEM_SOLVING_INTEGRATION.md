# Integración de Problem Solving con Sistema TCC

## Visión General

Problem Solving no es solo una técnica aislada - es un **puente** entre:
- El análisis funcional (ABC) → Identificar el problema real
- Los registros de pensamiento → Conectar pensamientos con acciones
- El jardín mental → Visualizar soluciones como "frutos"
- La gamificación → Recompensar el proceso completo

---

## 1. CONEXIÓN CON ANÁLISIS FUNCIONAL (ABC)

### El Puente ABC → Problem Solving

```
┌─────────────────────────────────────────────────────────────┐
│                    ANÁLISIS FUNCIONAL                        │
├─────────────────────────────────────────────────────────────┤
│  A (Antecedente)     │  B (Comportamiento)  │  C (Consecuencia)
│  ─────────────────   │  ───────────────────  │  ───────────────
│  • Situación         │  • Evitación          │  • Alivio temporal
│  • Trigger interno   │  • Procrastinación    │  • Problema crece
│  • Trigger externo   │  • Escape             │  • Nuevos problemas
│  • Patrón cognitivo  │  • Compulsión         │  • Ciclo reforzado
└──────────┬──────────────────────┬───────────────────┬───────┘
           │                      │                   │
           ▼                      ▼                   ▼
┌─────────────────────────────────────────────────────────────┐
│                    PROBLEM SOLVING                           │
├─────────────────────────────────────────────────────────────┤
│  1. DEFINIR           │  2. GENERAR          │  3. IMPLEMENTAR
│  ─────────────────    │  ───────────────     │  ────────────────
│  • ¿Cuál es el        │  • Lluvia de ideas   │  • Plan de acción
│    problema REAL?     │  • Sin juzgar        │  • Primer paso
│  • Separar hechos     │  • Alternativas al   │  • Seguimiento
│    de interpretación  │    comportamiento B  │  • Ajustar si falla
│  • Meta específica    │  • Evaluar cada una  │  • Celebrar éxito
└─────────────────────────────────────────────────────────────┘
```

### Datos que Fluyen del ABC al Problem Solving

```typescript
interface ProblemFromABC {
  // Del Antecedente
  situation: string;           // La situación problemática
  cognitivePattern: CognitivePattern;  // Distorsión detectada

  // Del Comportamiento
  currentBehavior: string;     // Qué hace ahora (evitar, etc.)
  behaviorFunction: BehaviorFunction; // ¿Qué necesidad satisface?

  // De la Consecuencia
  shortTermRelief: boolean;    // ¿Hay alivio inmediato?
  longTermCost: string[];      // Costos a largo plazo

  // Insight clave
  realProblem: string;         // El problema subyacente REAL
  needToMeet: string;          // Necesidad legítima a satisfacer
}
```

---

## 2. FLUJO DE PROBLEM SOLVING INTEGRADO

### Las 6 Fases del Taller de Soluciones

```
┌─────────────────────────────────────────────────────────────┐
│  FASE 1: DEFINIR EL PROBLEMA (2-3 min)                      │
│  ═══════════════════════════════════════                    │
│                                                              │
│  Input: Puede venir de:                                     │
│    • ABC completado → problema pre-detectado                │
│    • Thought Record → pensamiento que genera problema       │
│    • Usuario directo → escribe su problema                  │
│                                                              │
│  Preguntas guía:                                            │
│    • "¿Qué está pasando realmente?" (hechos, no juicios)   │
│    • "¿Cuál es el problema específico?" (no general)       │
│    • "¿Por qué esto es un problema para ti?"               │
│                                                              │
│  Output:                                                     │
│    • Declaración clara del problema                         │
│    • Categoría (casa/personal/trabajo/relaciones)          │
│    • Severidad percibida (1-10)                             │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│  FASE 2: ZOOM OUT - PERSPECTIVA (1-2 min)                   │
│  ═══════════════════════════════════════                    │
│                                                              │
│  Objetivo: Reducir catastrofización, dar perspectiva        │
│                                                              │
│  Preguntas TCC:                                             │
│    • "En 1 año, ¿qué tan importante será esto?"            │
│    • "¿Qué pasaría si no hicieras nada?"                   │
│    • "¿Es este problema solucionable?"                      │
│       ○ Sí → continuar                                      │
│       ○ Parcialmente → enfocar en lo controlable           │
│       ○ No → redirigir a aceptación/self-compassion        │
│                                                              │
│  Conexión con patrones cognitivos:                          │
│    • Si detecta catastrophizing → mostrar reestructuración │
│    • Si detecta all_or_nothing → sugerir matices           │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│  FASE 3: META ESPECÍFICA (1 min)                            │
│  ═══════════════════════════════                            │
│                                                              │
│  Principio: "Un problema bien definido está medio resuelto" │
│                                                              │
│  Formato SMART:                                             │
│    • "¿Qué ESPECÍFICAMENTE quieres lograr?"                │
│    • "¿Cómo sabrás que lo lograste?" (Medible)             │
│    • "¿Es realista ahora?" (Alcanzable)                    │
│                                                              │
│  Ejemplo de transformación:                                 │
│    Vago: "Quiero que mi casa esté limpia"                  │
│    SMART: "Quiero ordenar mi escritorio hoy en 30 min"     │
│                                                              │
│  Si viene de ABC:                                           │
│    → Sugerir meta que satisfaga la necesidad identificada  │
│    → Sin el comportamiento disfuncional                     │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│  FASE 4: LLUVIA DE IDEAS (2-3 min)                          │
│  ═══════════════════════════════                            │
│                                                              │
│  Reglas de brainstorming TCC:                               │
│    1. Cantidad sobre calidad                                │
│    2. Sin juzgar (evitar all_or_nothing)                   │
│    3. Ideas "locas" bienvenidas (reduce perfeccionismo)    │
│    4. Construir sobre ideas anteriores                      │
│                                                              │
│  UI: Post-its virtuales animados                            │
│  Mínimo: 3 ideas para continuar                             │
│  Bonus: +2 puntos por cada idea extra (máx 10 extras)      │
│                                                              │
│  Ayudas si se bloquea:                                      │
│    • "¿Qué haría alguien que admiras?"                     │
│    • "¿Qué harías si tuvieras tiempo/dinero ilimitado?"    │
│    • "¿Cuál sería la solución más pequeña posible?"        │
│    • "¿Qué consejo le darías a un amigo?"                  │
│                                                              │
│  Si viene de ABC:                                           │
│    → Mostrar alternativeWaysToMeetNeed como sugerencias    │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│  FASE 5: EVALUAR Y ELEGIR (2 min)                           │
│  ═══════════════════════════════                            │
│                                                              │
│  Matriz de decisión visual:                                 │
│                                                              │
│    Para cada idea:                                          │
│    ┌─────────────────────────────────────────┐              │
│    │ Idea: "Hacer 10 min cada día"          │              │
│    ├─────────────────────────────────────────┤              │
│    │ ¿Qué tan FÁCIL? ★★★★☆ (4/5)            │              │
│    │ ¿Qué tan EFECTIVO? ★★★☆☆ (3/5)         │              │
│    │ Score: 4 × 3 = 12                       │              │
│    └─────────────────────────────────────────┘              │
│                                                              │
│  Ordenar por score y mostrar TOP 3                          │
│  Usuario elige UNA para implementar                         │
│                                                              │
│  Pregunta de validación:                                    │
│    "¿Qué podría salir mal con esta opción?"                │
│    → Si identifica obstáculo → plan B automático           │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│  FASE 6: PLAN DE ACCIÓN (2 min)                             │
│  ═══════════════════════════════                            │
│                                                              │
│  Pregunta clave:                                            │
│    "¿Cuál es el PRIMER paso más pequeño?"                  │
│                                                              │
│  Principio TCC: Micro-tareas para vencer la parálisis      │
│    → El paso debe ser de máximo 5 minutos                   │
│    → Debe ser tan pequeño que sea "imposible fallar"       │
│                                                              │
│  Compromiso temporal:                                       │
│    ○ Ahora mismo (+15 puntos bonus)                        │
│    ○ En 5 minutos (+10 puntos)                             │
│    ○ Hoy más tarde (+5 puntos)                             │
│    ○ Mañana (sin bonus)                                    │
│                                                              │
│  Si elige "Ahora":                                          │
│    → Transición directa a ejecución                         │
│    → Timer de 5 minutos                                     │
│    → Check-in al terminar                                   │
│                                                              │
│  Output guardado:                                           │
│    • Solución elegida                                       │
│    • Primer paso                                            │
│    • Fecha/hora programada                                  │
│    • Plan B (si se identificó obstáculo)                   │
└─────────────────────────────────────────────────────────────┘
```

---

## 3. INTEGRACIÓN CON JARDÍN MENTAL

### Nueva Visualización: "Frutos del Pensamiento"

El jardín mental actualmente tiene:
- 🌿 Mala hierba (weed) - Pensamiento sin procesar
- 🌱 Semilla (seed) - Bajo investigación
- 🌷 Brote (sprout) - Reencuadrado
- 🌸 Flor (flower) - Acción completada

**Nueva extensión con Problem Solving:**

```
            Flujo Normal           Flujo con Problem Solving
            ────────────           ───────────────────────────

🌿 Weed                           🌿 Weed
    │                                 │
    ▼                                 ▼
🌱 Seed ────────────────────────► 🌱 Seed
    │                                 │
    ▼                                 │
🌷 Sprout ◄─────────────────────────┤
    │                                 │
    │                                 ▼
    │                             🌳 Árbol (tree)
    │                             "Pensamiento que generó
    │                              un plan de solución"
    │                                 │
    ▼                                 ▼
🌸 Flower ◄────────────────────── 🍎 Fruto (fruit)
   "Acción                        "Solución implementada
    completada"                    con éxito"
```

### Estadísticas Extendidas del Jardín

```typescript
interface ExtendedGardenStats {
  // Existentes
  totalWeeds: number;
  totalSeeds: number;
  totalSprouts: number;
  totalFlowers: number;

  // Nuevas para Problem Solving
  totalTrees: number;        // Pensamientos que generaron planes
  totalFruits: number;       // Soluciones implementadas con éxito

  // Métricas de efectividad
  problemsSolved: {
    total: number;
    byCategory: Record<ProblemCategory, number>;
    avgStepsToSolution: number;
    successRate: number;     // % de planes completados
  };

  // Patrones de resolución
  mostEffectiveSolutions: Array<{
    problemType: string;
    solutionUsed: string;
    timesWorked: number;
  }>;
}
```

---

## 4. SISTEMA DE PUNTOS Y GAMIFICACIÓN

### Puntos por Problem Solving

```typescript
const PROBLEM_SOLVING_POINTS = {
  // Por completar el proceso
  definesProblem: 5,           // Fase 1 completa
  gainsPerspectiVE: 3,         // Fase 2 completa
  setsSMARTGoal: 5,            // Fase 3 completa
  brainstormBase: 5,           // Fase 4 con mínimo 3 ideas
  brainstormBonus: 2,          // Por cada idea extra (máx 10)
  evaluatesOptions: 5,         // Fase 5 completa
  createsActionPlan: 5,        // Fase 6 completa

  // Por implementación
  immediateAction: 15,         // Elige "Ahora" y completa
  soonAction: 10,              // Elige "En 5 min" y completa
  sameDayAction: 5,            // Elige "Hoy" y completa

  // Bonuses especiales
  fromABCAnalysis: 10,         // Vino de un análisis funcional
  connectedToThought: 5,       // Vinculado a un thought record
  usedPlanB: 8,                // Tuvo que usar plan alternativo

  // Total máximo posible: ~80 puntos por sesión completa
};
```

### Logros de Problem Solving

```typescript
const PROBLEM_SOLVING_ACHIEVEMENTS = [
  {
    id: 'first_solution',
    name: 'Primera Solución',
    description: 'Completaste tu primer taller de soluciones',
    emoji: '🧩',
    points: 25,
    condition: stats => stats.totalProblemsAddressed >= 1,
  },
  {
    id: 'idea_machine',
    name: 'Máquina de Ideas',
    description: 'Generaste 20+ ideas en total',
    emoji: '💡',
    points: 40,
    condition: stats => stats.totalIdeasGenerated >= 20,
  },
  {
    id: 'action_taker',
    name: 'Persona de Acción',
    description: 'Elegiste "Ahora" 5 veces y completaste',
    emoji: '⚡',
    points: 75,
    condition: stats => stats.immediateActionsCompleted >= 5,
  },
  {
    id: 'problem_crusher',
    name: 'Aplasta-Problemas',
    description: 'Completaste 10 sesiones del taller',
    emoji: '🔨',
    points: 100,
    condition: stats => stats.totalSessionsCompleted >= 10,
  },
  {
    id: 'systematic_solver',
    name: 'Solucionador Sistemático',
    description: 'Resolviste problemas en 5 categorías diferentes',
    emoji: '🎯',
    points: 80,
    condition: stats => stats.categoriesCovered >= 5,
  },
  {
    id: 'follow_through',
    name: 'Palabra Cumplida',
    description: 'Implementaste 10 soluciones completamente',
    emoji: '✅',
    points: 120,
    condition: stats => stats.solutionsFullyImplemented >= 10,
  },
  {
    id: 'abc_to_solution',
    name: 'Del Análisis a la Acción',
    description: 'Convertiste 3 análisis ABC en soluciones',
    emoji: '🔄',
    points: 60,
    condition: stats => stats.abcConvertedToSolutions >= 3,
  },
  {
    id: 'plan_b_master',
    name: 'Maestro del Plan B',
    description: 'Usaste con éxito 3 planes alternativos',
    emoji: '🔀',
    points: 50,
    condition: stats => stats.planBsUsedSuccessfully >= 3,
  },
];
```

---

## 5. CONEXIONES CON OTROS COMPONENTES TCC

### Desde ThoughtDetective → Problem Solving

```typescript
// En ThoughtDetectiveFlow, después de reframe
if (actionNeeded && problemIdentified) {
  showOption({
    title: "¿Necesitas un plan?",
    description: "Este pensamiento parece estar relacionado con un problema que requiere acción.",
    action: () => navigate('/workshop/problem-solving', {
      state: {
        fromThoughtRecord: thoughtRecordId,
        prefilledProblem: extractedProblem,
        cognitivePattern: detectedPattern,
      }
    })
  });
}
```

### Desde FunctionalAnalysis → Problem Solving

```typescript
// En FunctionalAnalysisFlow, después de completar ABC
const suggestProblemSolving = () => {
  const { behaviorFunction, alternativeWays } = analysis;

  navigate('/workshop/problem-solving', {
    state: {
      fromABC: analysisId,
      realProblem: behaviorFunction.underlyingNeed,
      suggestedAlternatives: alternativeWays,
      avoidBehavior: analysis.behavior.description,
    }
  });
};
```

### Hacia ActivityScheduling

```typescript
// Al finalizar Problem Solving, si eligió "Hoy más tarde" o "Mañana"
const scheduleAction = async () => {
  await createScheduledActivity({
    userId,
    title: `🧩 ${firstStep}`,
    scheduledFor: selectedTime,
    linkedProblemId: problemSessionId,
    type: 'problem_solving_action',
    reminder: true,
  });

  navigate('/workshop/schedule');
};
```

---

## 6. BASE DE DATOS

### Nueva Tabla: ProblemSolvingSessions

```typescript
interface ProblemSolvingSession {
  id?: number;
  userId: string;
  timestamp: Date;

  // Origen (opcional)
  linkedThoughtRecordId?: number;
  linkedFunctionalAnalysisId?: number;

  // FASE 1: Definición
  problemDescription: string;
  category: 'home' | 'personal' | 'work' | 'relationships' | 'health' | 'other';
  severityBefore: number;  // 1-10

  // FASE 2: Perspectiva
  perspectiveGained: boolean;
  isSolvable: 'yes' | 'partially' | 'no';
  redirectedTo?: 'acceptance' | 'self_compassion';  // Si no es solucionable

  // FASE 3: Meta
  smartGoal: string;

  // FASE 4: Ideas
  ideas: Array<{
    text: string;
    feasibility: number;    // 1-5
    effectiveness: number;  // 1-5
    score: number;          // calculado
  }>;

  // FASE 5: Evaluación
  chosenSolution: string;
  chosenSolutionIndex: number;
  potentialObstacle?: string;
  planB?: string;

  // FASE 6: Plan de Acción
  firstStep: string;
  scheduledFor: 'now' | '5min' | 'today' | 'tomorrow';
  scheduledTime?: Date;

  // Seguimiento
  firstStepCompleted: boolean;
  firstStepCompletedAt?: Date;
  solutionFullyImplemented: boolean;
  implementedAt?: Date;

  // Post-implementación
  severityAfter?: number;  // 1-10
  satisfactionRating?: 1 | 2 | 3 | 4 | 5;
  lessonsLearned?: string;
  wouldUseAgain: boolean;

  // Métricas
  totalIdeasGenerated: number;
  timeSpentMinutes: number;
  status: 'in_progress' | 'planned' | 'completed' | 'abandoned';
}
```

---

## 7. FLUJO DE USUARIO COMPLETO

### Escenario 1: Usuario Abrumado

```
1. Usuario en /route/overwhelmed
2. TCCEngine detecta barrera "overwhelm"
3. Sugiere: "¿Te gustaría dividir esto en pasos?"
4. Usuario acepta → /workshop/problem-solving
5. Define: "No sé por dónde empezar con el desorden"
6. Perspectiva: "En 1 año no importará, pero hoy me agobia"
7. Meta: "Limpiar una superficie de mi escritorio en 10 min"
8. Ideas: "Empezar por papeles", "Mover todo a una caja", "Solo tirar basura"
9. Evalúa: "Solo tirar basura" gana (fácil 5, efectivo 3 = 15)
10. Plan: "Agarrar una bolsa de basura" → AHORA
11. Ejecuta con timer de 5 min
12. Completa → +55 puntos, logro "Primera Solución"
13. Jardín: Nuevo árbol 🌳 aparece
```

### Escenario 2: Desde Análisis Funcional

```
1. Usuario completa ABC en /library/analysis
2. Detecta: evita llamar al médico (escape de ansiedad)
3. Insight: "La ansiedad da alivio temporal pero el problema de salud crece"
4. Opción: "Crear un plan para esto" → /workshop/problem-solving
5. Problema pre-llenado: "Necesito hacer una cita médica"
6. Alternativas sugeridas del ABC ya aparecen
7. Elige: "Pedir a alguien que llame conmigo"
8. Plan: "Preguntarle a mi hermana" → Hoy a las 6pm
9. Se agenda en Activity Scheduling con recordatorio
10. Al completar: ABC se marca como "resuelto con plan"
11. +70 puntos (bonus por venir de ABC)
```

---

## 8. ARQUITECTURA DE ARCHIVOS

```
src/features/wellness/
├── components/
│   ├── ProblemSolvingFlow.tsx     # Flujo principal (6 fases)
│   ├── ProblemDefinition.tsx      # Fase 1
│   ├── PerspectiveGain.tsx        # Fase 2
│   ├── GoalSetting.tsx            # Fase 3
│   ├── IdeaBrainstorm.tsx         # Fase 4 (post-its)
│   ├── SolutionEvaluator.tsx      # Fase 5 (matriz)
│   ├── ActionPlanner.tsx          # Fase 6
│   └── ProblemSolvingComplete.tsx # Cierre
├── hooks/
│   └── useProblemSolving.ts       # Estado y lógica
└── types/
    └── problemSolving.ts          # Tipos específicos

src/db/operations/
└── problemSolving.ts              # Operaciones DB

// Actualizar existentes:
src/services/TCCEngine.ts          # Agregar ruta real
src/db/database.ts                 # Nueva tabla V14
src/shared/utils/points.ts         # Nuevos bonuses
```

---

## 9. PRIORIDAD DE IMPLEMENTACIÓN

1. **Tipos y Base de Datos** - Crear estructura
2. **ProblemSolvingFlow.tsx** - Componente principal con 6 fases
3. **Operaciones DB** - CRUD y estadísticas
4. **Integración TCCEngine** - Actualizar ruta
5. **Conexión con ABC** - Pre-llenar desde análisis
6. **Conexión con ThoughtRecords** - Vincular
7. **Gamificación** - Puntos y logros
8. **Extensión Jardín Mental** - Visualización árboles/frutos

---

## 10. ESTIMACIÓN

| Componente | Líneas Aprox |
|------------|--------------|
| ProblemSolvingFlow.tsx | ~600 |
| Subfases (6 componentes) | ~150 cada uno = ~900 |
| problemSolving.ts (DB ops) | ~300 |
| Tipos | ~150 |
| Actualizaciones existentes | ~200 |
| **TOTAL** | ~2,150 líneas |

Tiempo estimado: 2-3 horas de implementación.
