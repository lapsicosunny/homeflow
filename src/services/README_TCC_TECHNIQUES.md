# Implementación de Técnicas TCC en HomeFlow

Este documento explica cómo se implementan las tres técnicas TCC adicionales y cómo integrarlas en la aplicación.

---

## 1. Exposición Gradual

### Concepto
Ayuda a usuarios con ansiedad ante ciertos espacios a enfrentarlos progresivamente.

### Niveles de Exposición
```
observe  → Solo mirar el espacio
approach → Acercarse sin actuar
touch    → Tocar/mover un objeto
act      → Hacer una micro-tarea (2 min)
complete → Completar una tarea pequeña
```

### Uso en Componentes

```tsx
import { GradualExposure } from '../features/home/components/GradualExposure';

// En RouteOverwhelmed o RouteHardToStart cuando barrera === 'anxiety'
<GradualExposure
  space="kitchen"
  spaceName="la cocina"
  initialLevel="observe"  // O el nivel guardado del usuario
  onComplete={(finalLevel, feeling) => {
    // Guardar progreso
    UserPatternsLearningService.logExposureAttempt(
      userId,
      'kitchen',
      finalLevel,
      feeling !== 'worse',
      feeling
    );
  }}
  onSkip={() => navigate('/route/overwhelmed')}
/>
```

### Cuándo Mostrar
- Cuando `barrier === 'anxiety'` y el usuario tiene espacios difíciles
- Cuando el perfil TCC tiene `emotionalBarrier === 'anxiety'`
- Como alternativa a tareas directas cuando el usuario reporta ansiedad alta

---

## 2. Reestructuración Cognitiva

### Concepto
Identifica pensamientos que bloquean al usuario y ofrece perspectivas alternativas.

### Patrones Cognitivos Detectados
```
all_or_nothing      → "Tiene que estar perfecto o no vale la pena"
fortune_telling     → "No voy a poder"
magnification       → "Es demasiado"
should_statements   → "Debería poder hacerlo"
emotional_reasoning → "No me siento motivado, así que no puedo"
mind_reading        → "Los demás piensan que soy un desastre"
```

### Uso en Componentes

**Versión Completa (Modal/Pantalla)**
```tsx
import { CognitiveReframe } from '../features/home/components/CognitiveReframe';

<CognitiveReframe
  barrier={currentBarrier}
  onAccept={(thoughtId) => {
    // El usuario aceptó el reframe y quiere actuar
    UserPatternsLearningService.logCognitiveReframe(
      userId,
      thoughtId,
      pattern,
      originalThought,
      reframeShown,
      actionSuggested,
      'accepted',
      currentBarrier
    );
    // Navegar a tarea
  }}
  onDismiss={() => {
    // Registrar que lo vio pero no actuó
  }}
  onTryAnother={() => {
    // Mostrar otro pensamiento
  }}
/>
```

**Versión Inline (En otras pantallas)**
```tsx
import { CognitiveReframeInline } from '../features/home/components/CognitiveReframe';

// Mostrar debajo de la barrera seleccionada
<CognitiveReframeInline
  barrier={selectedBarrier}
  onExpand={() => setShowFullReframe(true)}
/>
```

### Cuándo Mostrar
- Después de que el usuario selecciona una barrera
- Antes de mostrar tareas recomendadas
- Como "ayuda" opcional en pantallas de bloqueo

---

## 3. Activación Conductual General

### Concepto
Trackear el ciclo completo: Estado inicial → Acción → Estado final, para demostrar que la acción mejora el estado.

### Datos Capturados
```typescript
interface BehavioralActivationLog {
  preActionMood: MoodLevel;      // Cómo se siente ANTES
  preActionEnergy: string;       // Nivel de energía ANTES
  preActionThought?: string;     // Pensamiento opcional

  actionType: string;            // Tipo de acción
  actionDescription: string;     // Qué hizo

  postActionMood?: MoodLevel;    // Cómo se siente DESPUÉS
  postActionEnergy?: string;     // Nivel de energía DESPUÉS

  moodChange: number;            // Diferencia calculada
  completed: boolean;
}
```

### Uso

```typescript
import {
  getPostActionReinforcement,
  generateActivationInsights
} from '../services/tccTechniques';

// Antes de la tarea
const preLog = {
  userId,
  timestamp: new Date(),
  preActionMood: currentMood,
  preActionEnergy: currentEnergy,
  actionType: 'micro_task',
  actionDescription: task.title,
  plannedDuration: task.estimatedMinutes,
  completed: false
};

// Después de la tarea
preLog.postActionMood = newMood;
preLog.postActionEnergy = newEnergy;
preLog.moodChange = calculateMoodChange(preLog.preActionMood, newMood);
preLog.completed = true;

await db.behavioralActivationLogs.add(preLog);

// Mostrar refuerzo
const reinforcement = getPostActionReinforcement(
  preLog.preActionMood,
  newMood,
  'micro_task'
);
// → "¡Gran mejora! Tu cerebro acaba de aprender que actuar ayuda."

// Generar insights para el usuario
const logs = await db.behavioralActivationLogs.where('userId').equals(userId).toArray();
const insights = generateActivationInsights(logs);
// → [{ type: 'pattern', message: 'El 75% de las veces que actúas, tu ánimo mejora.' }]
```

---

## Integración con el Motor de Recomendación

### Detectar Técnicas Efectivas

El sistema detecta automáticamente qué técnicas funcionan:

```typescript
// En UserPatternsLearningService.updateAfterTaskCompletion()

// Activación conductual: Si 3+ de 5 tareas mejoraron el mood
if (improvementCount >= 3) {
  tccProfile.effectiveTechniques.push('behavioral_activation');
}

// Exposición gradual: Si completó 2+ espacios hasta nivel 'act'
if (successfulExposures.length >= 2) {
  tccProfile.effectiveTechniques.push('gradual_exposure');
}

// Reestructuración: Si 3+ reframes fueron útiles
if (helpfulReframes.length >= 3) {
  tccProfile.effectiveTechniques.push('cognitive_restructuring');
}
```

### Usar en Recomendaciones

```typescript
// En TaskRecommendationService.calculateScore()

if (tccProfile.effectiveTechniques.includes('gradual_exposure')) {
  // Ofrecer exposición gradual como opción para espacios difíciles
}

if (tccProfile.effectiveTechniques.includes('cognitive_restructuring')) {
  // Mostrar reframe antes de tareas cuando hay bloqueo
}

if (tccProfile.effectiveTechniques.includes('behavioral_activation')) {
  reasoning.push('La acción ha mejorado tu ánimo consistentemente');
}
```

---

## Flujo de Usuario Sugerido

### Cuando barrera === 'anxiety'

```
1. Usuario selecciona: "Me da ansiedad empezar"
                ↓
2. Mostrar CognitiveReframeInline
   "💭 Quizás estás pensando: 'Es demasiado'"
   "↳ Tu cerebro está magnificando..."
                ↓
3. Ofrecer opciones:
   a) "Hacer una micro-tarea" → Tarea normal
   b) "Ir paso a paso" → GradualExposure
   c) "Explorar este pensamiento" → CognitiveReframe completo
                ↓
4. Después de la acción:
   - Capturar mood post-acción
   - Mostrar refuerzo de activación conductual
   - Guardar logs
```

### Cuando barrera === 'too_much'

```
1. Usuario selecciona: "Me parece demasiado"
                ↓
2. Detectar patrón: magnification
   Mostrar reframe inline
                ↓
3. Sugerir micro-fragmentación:
   "Solo 1 cosa. Solo 2 minutos."
                ↓
4. Post-tarea: Reforzar que "lo pequeño cuenta"
```

---

## Base de Datos (V9)

### Nuevas Tablas

```typescript
// Progreso de exposición por espacio
exposureProgress: {
  id, userId, space,
  currentLevel, successCountAtLevel,
  completedLevels[], totalAttempts, totalSuccesses,
  initialAnxietyLevel?, currentAnxietyLevel?,
  startedAt, lastAttempt?, lastSuccess?
}

// Logs de reestructuración cognitiva
cognitiveRefameLogs: {
  id, userId, timestamp,
  thoughtId, pattern, originalThought,
  reframeShown, actionSuggested,
  userResponse, helpedAfterAction?,
  barrier?
}

// Patrones cognitivos aprendidos
userCognitivePatterns: {
  userId,
  frequentPatterns[],
  recurringThoughts[],
  effectiveReframes[],
  lastUpdated
}

// Logs de activación conductual
behavioralActivationLogs: {
  id, userId, timestamp,
  preActionMood, preActionEnergy, preActionThought?,
  actionType, actionId?, actionDescription,
  plannedDuration, actualDuration?,
  postActionMood?, postActionEnergy?, postActionReflection?,
  moodChange?, energyChange?,
  completed
}
```

---

## Principios de Diseño

1. **No medicalizar**: Usar lenguaje accesible, no clínico
2. **No forzar**: Siempre dar opción de saltar
3. **Validar**: Cualquier sentimiento es válido
4. **Reforzar**: Celebrar pequeños logros
5. **Aprender**: El sistema se adapta a lo que funciona para cada usuario
