# Plan de Mejoras TCC - Patrones Cognitivos y Mapeo Emociones-Técnicas

## 1. Nuevos Patrones Cognitivos a Agregar

### 1.1 Filtrado Mental (mental_filter)
**Concepto TCC:** Enfocarse exclusivamente en los aspectos negativos ignorando lo positivo.

```typescript
mental_filter: {
  id: 'mental_filter',
  name: 'Filtrado Mental',
  description: 'Te enfocas solo en lo negativo, ignorando lo positivo',
  example: '"Solo veo el desorden, no las cosas que sí ordené"',
  keywords: [
    'solo veo', 'nada está bien', 'todo está mal',
    'no hay nada bueno', 'puro desastre', 'solo lo malo',
    'no sirve de nada', 'da igual lo que haga'
  ],
  emoji: '🔍➖',
  relatedEmotions: ['sad', 'hopeless', 'frustrated'],
  recommendedTechniques: ['cognitive_restructuring', 'gratitude_reframe', 'behavioral_activation'],
  detectionQuestions: [
    '¿Estás viendo solo lo que falta y no lo que ya lograste?',
    '¿Hay algo positivo que estés pasando por alto?'
  ],
  socraticQuestions: [
    '¿Qué cosas SÍ has logrado hoy/esta semana, aunque sean pequeñas?',
    'Si un amigo te contara esto, ¿qué le dirías que está ignorando?',
    '¿Qué porcentaje de la habitación está desordenado vs ordenado?',
    'Si solo pudieras ver lo positivo, ¿qué verías?'
  ],
  reframes: [
    'Puedes notar lo que falta Y lo que ya está bien. Ambas cosas son reales.',
    'El progreso parcial sigue siendo progreso.',
    'Tu mente está filtrando. Mira de nuevo buscando algo positivo.'
  ],
  validationMessage: 'Es fácil ver solo lo que falta. Pero también hay cosas que sí están bien.'
}
```

### 1.2 Descalificación de lo Positivo (disqualifying_positive)
**Concepto TCC:** Reconocer algo positivo pero quitarle valor o invalidarlo.

```typescript
disqualifying_positive: {
  id: 'disqualifying_positive',
  name: 'Descalificar lo Positivo',
  description: 'Reconoces algo bueno pero lo invalidas con un "pero..."',
  example: '"Sí, ordené, pero fue solo una cosa pequeña"',
  keywords: [
    'pero', 'no cuenta', 'no es suficiente', 'cualquiera puede',
    'fue suerte', 'no es para tanto', 'solo fue', 'apenas',
    'eso no vale', 'da igual', 'sí pero', 'aunque'
  ],
  emoji: '✅❌',
  relatedEmotions: ['guilty', 'sad', 'hopeless'],
  recommendedTechniques: ['cognitive_restructuring', 'self_compassion', 'gratitude_reframe'],
  detectionQuestions: [
    '¿Acabas de lograr algo y le quitaste mérito?',
    '¿Usaste un "pero" para invalidar algo positivo?'
  ],
  socraticQuestions: [
    '¿Le dirías a un amigo que su logro "no cuenta"?',
    '¿Por qué esa cosa pequeña no puede ser un logro válido?',
    '¿Quién decide qué "cuenta" y qué no?',
    'Si no contara, ¿por qué te tomaste el tiempo de hacerlo?'
  ],
  reframes: [
    'Cada paso cuenta, sin importar su tamaño.',
    'No necesitas permiso para sentirte bien por algo que hiciste.',
    'El "pero" es opcional. Prueba: "Ordené una cosa. Punto."'
  ],
  validationMessage: 'Está bien celebrar las cosas pequeñas. No hay un mínimo para sentirse orgulloso.'
}
```

### 1.3 Personalización (personalization)
**Concepto TCC:** Asumir responsabilidad excesiva por eventos externos.

```typescript
personalization: {
  id: 'personalization',
  name: 'Personalización',
  description: 'Te culpas por cosas que no son tu responsabilidad',
  example: '"La casa está desordenada porque yo no sirvo para esto"',
  keywords: [
    'es mi culpa', 'por mi culpa', 'yo hice que',
    'soy responsable de', 'si yo hubiera', 'por mi',
    'me siento culpable', 'debí haber', 'yo provoqué'
  ],
  emoji: '👆😔',
  relatedEmotions: ['guilty', 'ashamed', 'sad'],
  recommendedTechniques: ['cognitive_restructuring', 'self_compassion', 'functional_analysis'],
  detectionQuestions: [
    '¿Estás asumiendo toda la responsabilidad de algo?',
    '¿Hay otros factores que no estás considerando?'
  ],
  socraticQuestions: [
    '¿Qué porcentaje de esto realmente depende de ti?',
    '¿Hay otras personas o circunstancias involucradas?',
    '¿Qué factores externos influyeron?',
    '¿Aplicarías el mismo nivel de culpa a otra persona en tu situación?'
  ],
  reframes: [
    'Puedes ser parte de la solución sin ser la única causa del problema.',
    'Las situaciones tienen múltiples causas. No llevas todo el peso.',
    'La responsabilidad se puede compartir con las circunstancias.'
  ],
  validationMessage: 'No todo es tu culpa. Las situaciones son complejas.'
}
```

### 1.4 Etiquetado (labeling)
**Concepto TCC:** Ponerse etiquetas globales negativas en lugar de describir comportamientos específicos.

```typescript
labeling: {
  id: 'labeling',
  name: 'Etiquetado',
  description: 'Te pones etiquetas negativas globales en lugar de ver acciones específicas',
  example: '"Soy un desastre" en lugar de "Hoy no ordené"',
  keywords: [
    'soy un', 'soy una', 'siempre soy', 'nunca soy',
    'soy desastre', 'soy inútil', 'soy flojo', 'soy incapaz',
    'no sirvo', 'soy malo', 'soy peor', 'soy el peor'
  ],
  emoji: '🏷️',
  relatedEmotions: ['ashamed', 'sad', 'hopeless', 'frustrated'],
  recommendedTechniques: ['cognitive_restructuring', 'self_compassion', 'behavioral_activation'],
  detectionQuestions: [
    '¿Te estás definiendo a ti mismo/a o describiendo una acción?',
    '¿Esa etiqueta te describe TODO el tiempo?'
  ],
  socraticQuestions: [
    '¿Eres así el 100% del tiempo?',
    '¿Hay momentos en que no eres así?',
    '¿Le pondrías esa etiqueta a alguien que amas?',
    '¿Cómo describirías la ACCIÓN en lugar de a ti mismo/a?'
  ],
  reframes: [
    'Tú no eres tus acciones. Las acciones cambian, las etiquetas limitan.',
    'Prueba: "Hoy no ordené" en lugar de "Soy un desastre".',
    'Las etiquetas son permanentes, las acciones son momentáneas.'
  ],
  validationMessage: 'Una acción no te define. Eres mucho más que un momento difícil.'
}
```

### 1.5 Sobregeneralización (overgeneralization)
**Concepto TCC:** Sacar conclusiones amplias de un solo evento.

```typescript
overgeneralization: {
  id: 'overgeneralization',
  name: 'Sobregeneralización',
  description: 'Un evento negativo se convierte en un patrón permanente',
  example: '"Hoy no pude, nunca voy a poder"',
  keywords: [
    'siempre', 'nunca', 'todo', 'nada', 'jamás',
    'cada vez', 'todos los días', 'nadie', 'todos',
    'es imposible', 'no hay forma', 'siempre me pasa'
  ],
  emoji: '🔄♾️',
  relatedEmotions: ['hopeless', 'frustrated', 'sad'],
  recommendedTechniques: ['cognitive_restructuring', 'functional_analysis', 'behavioral_activation'],
  detectionQuestions: [
    '¿Estás usando "siempre" o "nunca"?',
    '¿Un evento se convirtió en una regla general?'
  ],
  socraticQuestions: [
    '¿Ha habido ALGUNA vez en que esto no fue así?',
    '¿"Siempre" significa literalmente cada vez?',
    '¿Qué evidencia tienes de que esto es SIEMPRE así?',
    '¿Cuántas excepciones necesitas para reconsiderar?'
  ],
  reframes: [
    'Un día difícil no predice todos los días.',
    '"A veces" es más preciso que "siempre".',
    'Un tropiezo no es un patrón permanente.'
  ],
  validationMessage: 'Un mal momento no define el futuro. Cada día es una oportunidad nueva.'
}
```

---

## 2. Sistema de Mapeo Emociones → Técnicas

### 2.1 Nueva Estructura de Datos

```typescript
// Interfaz para el mapeo completo emoción-técnica
interface EmotionTechniqueMapping {
  emotion: ThoughtEmotion;

  // Técnicas primarias (más efectivas para esta emoción)
  primaryTechniques: TCCTechnique[];

  // Técnicas secundarias (útiles pero no las más indicadas)
  secondaryTechniques: TCCTechnique[];

  // Técnicas a evitar cuando esta emoción está presente
  avoidTechniques: TCCTechnique[];

  // Patrones cognitivos comúnmente asociados
  relatedPatterns: CognitivePattern[];

  // Nivel de urgencia (afecta priorización)
  urgencyLevel: 'low' | 'medium' | 'high';

  // Mensaje de validación específico
  validationMessage: string;

  // Enfoque recomendado
  approachStyle: 'gentle' | 'action' | 'cognitive' | 'somatic';
}
```

### 2.2 Mapeo Completo

```typescript
export const EMOTION_TECHNIQUE_MAP: Record<ThoughtEmotion, EmotionTechniqueMapping> = {

  anxious: {
    emotion: 'anxious',
    primaryTechniques: ['gradual_exposure', 'relaxation', 'micro_tasks'],
    secondaryTechniques: ['cognitive_restructuring', 'activity_scheduling', 'self_compassion'],
    avoidTechniques: ['problem_solving'], // Puede aumentar rumiación
    relatedPatterns: ['fortune_telling', 'magnification', 'catastrophizing'],
    urgencyLevel: 'high',
    validationMessage: 'La ansiedad es incómoda pero no peligrosa. Podemos ir paso a paso.',
    approachStyle: 'somatic', // Primero calmar el cuerpo
  },

  overwhelmed: {
    emotion: 'overwhelmed',
    primaryTechniques: ['micro_tasks', 'activity_scheduling', 'relaxation'],
    secondaryTechniques: ['gradual_exposure', 'momentum_building', 'self_compassion'],
    avoidTechniques: ['problem_solving', 'functional_analysis'], // Demasiado cognitivo
    relatedPatterns: ['magnification', 'all_or_nothing', 'mental_filter'],
    urgencyLevel: 'high',
    validationMessage: 'Cuando todo parece demasiado, una sola cosa pequeña es suficiente.',
    approachStyle: 'gentle',
  },

  sad: {
    emotion: 'sad',
    primaryTechniques: ['behavioral_activation', 'activity_scheduling', 'self_compassion'],
    secondaryTechniques: ['micro_tasks', 'momentum_building', 'cognitive_restructuring'],
    avoidTechniques: [], // La tristeza generalmente puede tolerar cualquier técnica
    relatedPatterns: ['all_or_nothing', 'emotional_reasoning', 'labeling', 'mental_filter'],
    urgencyLevel: 'medium',
    validationMessage: 'La tristeza es válida. A veces moverse un poco ayuda.',
    approachStyle: 'action', // La acción puede mejorar el ánimo
  },

  frustrated: {
    emotion: 'frustrated',
    primaryTechniques: ['behavioral_activation', 'problem_solving', 'micro_tasks'],
    secondaryTechniques: ['relaxation', 'cognitive_restructuring', 'momentum_building'],
    avoidTechniques: ['self_compassion'], // Puede sentirse condescendiente
    relatedPatterns: ['should_statements', 'all_or_nothing', 'labeling'],
    urgencyLevel: 'medium',
    validationMessage: 'La frustración tiene energía. Vamos a usarla a tu favor.',
    approachStyle: 'action',
  },

  guilty: {
    emotion: 'guilty',
    primaryTechniques: ['self_compassion', 'cognitive_restructuring', 'behavioral_activation'],
    secondaryTechniques: ['functional_analysis', 'micro_tasks', 'activity_scheduling'],
    avoidTechniques: [],
    relatedPatterns: ['should_statements', 'personalization', 'magnification'],
    urgencyLevel: 'medium',
    validationMessage: 'La culpa te dice que algo te importa. No te define.',
    approachStyle: 'cognitive',
  },

  hopeless: {
    emotion: 'hopeless',
    primaryTechniques: ['micro_tasks', 'behavioral_activation', 'self_compassion'],
    secondaryTechniques: ['momentum_building', 'gradual_exposure', 'activity_scheduling'],
    avoidTechniques: ['problem_solving', 'cognitive_restructuring'], // Muy demandantes
    relatedPatterns: ['fortune_telling', 'overgeneralization', 'labeling', 'mental_filter'],
    urgencyLevel: 'high',
    validationMessage: 'La desesperanza miente. Un pequeño paso puede cambiar la perspectiva.',
    approachStyle: 'gentle',
  },

  angry: {
    emotion: 'angry',
    primaryTechniques: ['relaxation', 'behavioral_activation', 'problem_solving'],
    secondaryTechniques: ['cognitive_restructuring', 'micro_tasks', 'activity_scheduling'],
    avoidTechniques: ['self_compassion'], // Puede ser contraproducente en el momento
    relatedPatterns: ['should_statements', 'mind_reading', 'personalization'],
    urgencyLevel: 'medium',
    validationMessage: 'El enojo tiene un mensaje. Escuchémoslo y luego decidamos.',
    approachStyle: 'somatic', // Primero regular el cuerpo
  },

  ashamed: {
    emotion: 'ashamed',
    primaryTechniques: ['self_compassion', 'cognitive_restructuring', 'behavioral_activation'],
    secondaryTechniques: ['micro_tasks', 'gradual_exposure', 'momentum_building'],
    avoidTechniques: ['functional_analysis'], // Puede intensificar el escrutinio
    relatedPatterns: ['labeling', 'mind_reading', 'personalization', 'magnification'],
    urgencyLevel: 'high',
    validationMessage: 'La vergüenza es dolorosa pero no te define. Mereces compasión.',
    approachStyle: 'gentle',
  },
};
```

---

## 3. Validador de Completitud de Mapeos

### 3.1 Función de Validación

```typescript
/**
 * Valida que todas las emociones tengan mapeo a técnicas
 * y que no haya inconsistencias
 */
export function validateEmotionTechniqueMappings(): {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  coverage: {
    emotionsCovered: number;
    emotionsTotal: number;
    techniquesCovered: number;
    techniquesTotal: number;
  };
} {
  const errors: string[] = [];
  const warnings: string[] = [];

  const allEmotions: ThoughtEmotion[] = [
    'anxious', 'sad', 'frustrated', 'guilty',
    'overwhelmed', 'angry', 'hopeless', 'ashamed'
  ];

  const allTechniques: TCCTechnique[] = [
    'behavioral_activation', 'gradual_exposure', 'cognitive_restructuring',
    'activity_scheduling', 'functional_analysis', 'micro_tasks',
    'momentum_building', 'self_compassion', 'problem_solving', 'relaxation'
  ];

  const coveredEmotions = new Set<ThoughtEmotion>();
  const techniqueUsage = new Map<TCCTechnique, number>();

  // Inicializar contadores de técnicas
  allTechniques.forEach(t => techniqueUsage.set(t, 0));

  // Validar cada emoción
  for (const emotion of allEmotions) {
    const mapping = EMOTION_TECHNIQUE_MAP[emotion];

    if (!mapping) {
      errors.push(`FALTA MAPEO: Emoción "${emotion}" no tiene técnicas asignadas`);
      continue;
    }

    coveredEmotions.add(emotion);

    // Verificar que tiene al menos una técnica primaria
    if (!mapping.primaryTechniques || mapping.primaryTechniques.length === 0) {
      errors.push(`ERROR: Emoción "${emotion}" no tiene técnicas primarias`);
    }

    // Verificar que no hay técnicas repetidas entre primary y secondary
    const overlap = mapping.primaryTechniques.filter(
      t => mapping.secondaryTechniques.includes(t)
    );
    if (overlap.length > 0) {
      warnings.push(
        `DUPLICADO: Emoción "${emotion}" tiene técnicas en primary y secondary: ${overlap.join(', ')}`
      );
    }

    // Verificar que las técnicas a evitar no están en las recomendadas
    const conflictAvoid = mapping.avoidTechniques.filter(
      t => mapping.primaryTechniques.includes(t) || mapping.secondaryTechniques.includes(t)
    );
    if (conflictAvoid.length > 0) {
      errors.push(
        `CONFLICTO: Emoción "${emotion}" evita técnicas que también recomienda: ${conflictAvoid.join(', ')}`
      );
    }

    // Contar uso de técnicas
    mapping.primaryTechniques.forEach(t => {
      techniqueUsage.set(t, (techniqueUsage.get(t) || 0) + 2); // Peso doble para primarias
    });
    mapping.secondaryTechniques.forEach(t => {
      techniqueUsage.set(t, (techniqueUsage.get(t) || 0) + 1);
    });
  }

  // Verificar que todas las técnicas son usadas al menos una vez
  for (const [technique, count] of techniqueUsage.entries()) {
    if (count === 0) {
      warnings.push(`HUÉRFANA: Técnica "${technique}" no está recomendada para ninguna emoción`);
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    coverage: {
      emotionsCovered: coveredEmotions.size,
      emotionsTotal: allEmotions.length,
      techniquesCovered: Array.from(techniqueUsage.values()).filter(v => v > 0).length,
      techniquesTotal: allTechniques.length,
    }
  };
}
```

---

## 4. Integración con el Motor TCC

### 4.1 Modificación del selectIntervention

```typescript
export async function selectIntervention(
  context: UserContext
): Promise<InterventionSuggestion> {
  // ... código existente para barreras ...

  // NUEVO: Considerar mapeo de emoción actual
  const emotionMapping = getEmotionTechniqueMapping(context.currentMood);

  // 3. Calcular puntaje para cada técnica
  for (const technique of Object.keys(TCC_TECHNIQUES_INFO) as TCCTechnique[]) {
    let score = 0;

    // ... scores existentes por barreras ...

    // NUEVO: Bonus/penalización por mapeo de emoción
    if (emotionMapping) {
      // Bonus alto para técnicas primarias de la emoción actual
      if (emotionMapping.primaryTechniques.includes(technique)) {
        score += 8;
      }

      // Bonus moderado para técnicas secundarias
      if (emotionMapping.secondaryTechniques.includes(technique)) {
        score += 4;
      }

      // Penalización fuerte para técnicas a evitar
      if (emotionMapping.avoidTechniques.includes(technique)) {
        score -= 10;
      }
    }

    // NUEVO: Ajustar por estilo de aproximación
    if (emotionMapping?.approachStyle === 'somatic') {
      if (technique === 'relaxation') score += 5;
      if (technique === 'cognitive_restructuring') score -= 3;
    } else if (emotionMapping?.approachStyle === 'gentle') {
      if (technique === 'micro_tasks') score += 4;
      if (technique === 'problem_solving') score -= 4;
    } else if (emotionMapping?.approachStyle === 'action') {
      if (technique === 'behavioral_activation') score += 5;
    }

    techniqueScores[technique] = Math.max(score, 0);
  }

  // ... resto del código ...
}

// Helper para obtener mapeo de emoción desde MoodLevel
function getEmotionTechniqueMapping(mood: MoodLevel): EmotionTechniqueMapping | null {
  // Mapear MoodLevel a ThoughtEmotion más probable
  const moodToEmotionMap: Record<MoodLevel, ThoughtEmotion> = {
    very_bad: 'hopeless',
    bad: 'sad',
    neutral: 'frustrated', // Neutral puede indicar desconexión
    good: 'anxious', // Podría tener energía pero ansiedad
    very_good: 'anxious', // Menos probable necesitar técnica
  };

  // También podría usarse context.detectedEmotions si existe
  const probableEmotion = moodToEmotionMap[mood];
  return EMOTION_TECHNIQUE_MAP[probableEmotion] || null;
}
```

---

## 5. Extensión del Tipo CognitivePattern

### 5.1 Nuevo Tipo Expandido

```typescript
// En database.ts
export type CognitivePattern =
  // Existentes
  | 'all_or_nothing'
  | 'fortune_telling'
  | 'magnification'
  | 'should_statements'
  | 'emotional_reasoning'
  | 'mind_reading'
  // NUEVOS
  | 'mental_filter'
  | 'disqualifying_positive'
  | 'personalization'
  | 'labeling'
  | 'overgeneralization';
```

---

## 6. Nuevo Servicio: PatternDetectionService

```typescript
// src/services/PatternDetectionService.ts

/**
 * Servicio para detección avanzada de patrones cognitivos
 * con soporte para múltiples patrones simultáneos
 */
export class PatternDetectionService {

  /**
   * Detecta TODOS los patrones presentes en un texto
   * (no solo el más fuerte)
   */
  static detectAllPatterns(text: string): DetectedPattern[] {
    const normalizedText = text.toLowerCase();
    const detected: DetectedPattern[] = [];

    for (const [patternId, patternInfo] of Object.entries(COGNITIVE_PATTERNS_EXTENDED)) {
      const matches = patternInfo.keywords.filter(kw =>
        normalizedText.includes(kw.toLowerCase())
      );

      if (matches.length > 0) {
        detected.push({
          pattern: patternId as CognitivePattern,
          confidence: Math.min(matches.length / 3, 1),
          matchedKeywords: matches,
          suggestedQuestions: patternInfo.socraticQuestions.slice(0, 2),
          suggestedReframe: patternInfo.reframes[0],
        });
      }
    }

    // Ordenar por confianza descendente
    return detected.sort((a, b) => b.confidence - a.confidence);
  }

  /**
   * Sugiere técnicas basadas en los patrones detectados
   */
  static suggestTechniquesForPatterns(
    patterns: DetectedPattern[]
  ): TechniqueSuggestion[] {
    const techniqueScores = new Map<TCCTechnique, number>();

    for (const detected of patterns) {
      const patternInfo = COGNITIVE_PATTERNS_EXTENDED[detected.pattern];

      patternInfo.recommendedTechniques.forEach((tech, index) => {
        // Técnicas más recomendadas tienen más peso
        const weight = (3 - index) * detected.confidence;
        const current = techniqueScores.get(tech) || 0;
        techniqueScores.set(tech, current + weight);
      });
    }

    return Array.from(techniqueScores.entries())
      .map(([technique, score]) => ({
        technique,
        score,
        reason: this.generateReasonForTechnique(technique, patterns),
      }))
      .sort((a, b) => b.score - a.score);
  }

  /**
   * Genera una razón legible para sugerir una técnica
   */
  private static generateReasonForTechnique(
    technique: TCCTechnique,
    patterns: DetectedPattern[]
  ): string {
    const patternNames = patterns
      .filter(p =>
        COGNITIVE_PATTERNS_EXTENDED[p.pattern].recommendedTechniques.includes(technique)
      )
      .map(p => COGNITIVE_PATTERNS_EXTENDED[p.pattern].name)
      .slice(0, 2);

    if (patternNames.length === 0) {
      return `${TCC_TECHNIQUES_INFO[technique].name} puede ayudarte en este momento.`;
    }

    return `${TCC_TECHNIQUES_INFO[technique].name} es útil cuando hay ${patternNames.join(' y ')}.`;
  }
}
```

---

## 7. Próximos Pasos de Implementación

### Fase 1: Base de Datos (Prioridad Alta)
1. [ ] Agregar nuevos CognitivePattern al tipo en database.ts
2. [ ] Migración de datos existentes (V13)

### Fase 2: Patrones Cognitivos (Prioridad Alta)
1. [ ] Implementar COGNITIVE_PATTERNS_EXTENDED en thoughtRecords.ts
2. [ ] Actualizar detectCognitivePattern() para nuevos patrones
3. [ ] Agregar preguntas socráticas para cada nuevo patrón

### Fase 3: Mapeo Emociones-Técnicas (Prioridad Alta)
1. [ ] Crear EMOTION_TECHNIQUE_MAP
2. [ ] Implementar validateEmotionTechniqueMappings()
3. [ ] Integrar en selectIntervention() del TCCEngine

### Fase 4: UI/UX (Prioridad Media)
1. [ ] Actualizar ThoughtDetectiveFlow para mostrar nuevos patrones
2. [ ] Crear visualización de múltiples patrones detectados
3. [ ] Agregar feedback visual de técnicas recomendadas por emoción

### Fase 5: Testing (Prioridad Media)
1. [ ] Tests unitarios para detección de patrones
2. [ ] Tests de integración para mapeo emoción-técnica
3. [ ] Tests de validación de completitud

---

## 8. Ejemplo de Flujo Completo

```
Usuario escribe: "Siempre soy un desastre, nunca voy a poder ordenar esta casa"

1. DETECCIÓN DE PATRONES:
   - labeling (90%): "soy un desastre"
   - overgeneralization (85%): "siempre", "nunca"
   - fortune_telling (60%): "nunca voy a poder"

2. EMOCIÓN PROBABLE:
   - hopeless (por "nunca voy a poder")

3. TÉCNICAS SUGERIDAS:
   1. self_compassion (score: 12)
      Razón: "Útil cuando hay Etiquetado y Sobregeneralización"

   2. micro_tasks (score: 10)
      Razón: "Cuando te sientes sin esperanza, un paso pequeño cambia la perspectiva"

   3. cognitive_restructuring (score: 8)
      Razón: "Para investigar el pensamiento de Adivinar el Futuro"

4. INTERVENCIÓN MOSTRADA:
   "Noto que te estás etiquetando ('soy un desastre') y generalizando
   ('siempre', 'nunca'). ¿Y si probamos algo diferente?

   En lugar de: 'Soy un desastre'
   Prueba: 'Hoy me está costando, pero no soy mi peor día.'

   ¿Te gustaría hacer una cosa pequeñita para romper este ciclo?"
```

---

Este plan proporciona una base sólida para mejorar significativamente la detección de patrones cognitivos y asegurar que cada emoción tenga un camino claro hacia las técnicas más efectivas.
