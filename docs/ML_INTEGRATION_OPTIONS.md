# Opciones de ML Ligero para HomeFlow

## Resumen Ejecutivo

Este documento presenta las opciones para integrar Machine Learning ligero en HomeFlow, enfocándose en mejorar las funcionalidades TCC existentes sin requerir backend dedicado ni costos de API externos.

---

## 1. OPCIONES DE INFRAESTRUCTURA ML

### Opción A: TensorFlow.js (En el navegador)

**Descripción:** ML ejecutado 100% en el cliente usando WebGL/WebGPU.

| Aspecto | Detalle |
|---------|---------|
| **Tamaño** | ~500KB-2MB (dependiendo del modelo) |
| **Latencia** | 50-200ms para inferencia |
| **Privacidad** | Datos nunca salen del dispositivo |
| **Offline** | Funciona completamente offline |

**Modelos recomendados:**
```typescript
// Clasificación de texto (sentimientos, patrones cognitivos)
import * as use from '@tensorflow-models/universal-sentence-encoder';

// Embeddings para similitud semántica
const model = await use.load();
const embeddings = await model.embed(['Nunca hago nada bien']);
```

**Pros:**
- Sin costos de API
- Privacidad total
- Funciona offline

**Contras:**
- Modelos limitados en capacidad
- Descarga inicial pesada
- Consume batería en móviles

---

### Opción B: ONNX Runtime Web

**Descripción:** Ejecuta modelos de cualquier framework (PyTorch, TensorFlow) convertidos a ONNX.

| Aspecto | Detalle |
|---------|---------|
| **Tamaño** | ~300KB runtime + modelo |
| **Flexibilidad** | Cualquier modelo convertible a ONNX |
| **Performance** | Optimizado para WebAssembly |

**Ejemplo de uso:**
```typescript
import * as ort from 'onnxruntime-web';

const session = await ort.InferenceSession.create('/models/cognitive-pattern.onnx');
const results = await session.run({ input: tensorData });
```

**Pros:**
- Usa modelos pre-entrenados existentes
- Muy optimizado
- Soporte WebGPU

**Contras:**
- Requiere convertir modelos a ONNX
- Menos documentación que TensorFlow.js

---

### Opción C: ML5.js (Simplificado)

**Descripción:** Wrapper amigable sobre TensorFlow.js para casos de uso comunes.

```typescript
import ml5 from 'ml5';

// Clasificador de sentimientos
const classifier = await ml5.sentiment('movieReviews');
const result = await classifier.predict('Me siento terrible');
```

**Pros:**
- API muy simple
- Ideal para prototipos rápidos

**Contras:**
- Menos control
- Modelos pre-definidos limitados

---

### Opción D: Transformers.js (Hugging Face)

**Descripción:** Ejecutar modelos Hugging Face directamente en el navegador.

```typescript
import { pipeline } from '@xenova/transformers';

// Clasificación zero-shot
const classifier = await pipeline('zero-shot-classification');
const result = await classifier(
  'Nunca voy a poder limpiar todo esto',
  ['catastrofización', 'pensamiento todo-nada', 'filtro mental']
);
```

**Pros:**
- Acceso a miles de modelos pre-entrenados
- Modelos de lenguaje potentes
- Cuantización automática

**Contras:**
- Modelos grandes (10-100MB+)
- Primera carga lenta

---

### Opción E: API Backend Propio (Futuro)

**Descripción:** Microservicio con modelos más potentes.

| Componente | Tecnología |
|------------|------------|
| **Runtime** | FastAPI + Python |
| **Modelo** | Fine-tuned BERT/GPT pequeño |
| **Hosting** | Modal, Railway, Fly.io |
| **Costo** | ~$5-20/mes para uso moderado |

---

## 2. FUNCIONALIDADES CANDIDATAS PARA ML

### A. Detección de Patrones Cognitivos (Prioridad: ALTA)

**Estado actual:** Detección basada en reglas y keywords.

**Mejora con ML:**
```typescript
interface CognitivePatternDetection {
  input: string;  // Pensamiento del usuario
  output: {
    patterns: CognitivePattern[];
    confidence: number[];
    suggestedReframe: string;
  };
}

// Ejemplo de uso
const result = await detectCognitivePatterns(
  'Nunca hago nada bien, soy un desastre total'
);
// { patterns: ['all_or_nothing', 'labeling'], confidence: [0.92, 0.87] }
```

**Implementación recomendada:**
1. Entrenar clasificador multi-etiqueta con ~5000 ejemplos
2. Modelo pequeño: DistilBERT cuantizado (~60MB)
3. Caché de resultados en IndexedDB

---

### B. Predicción de Comportamiento (Prioridad: ALTA)

**Estado actual:** Reglas basadas en patrones temporales simples.

**Mejora con ML:**
```typescript
interface BehaviorPrediction {
  // Features
  dayOfWeek: number;
  hourOfDay: number;
  recentMood: MoodLevel[];
  recentPatterns: BehaviorFunctionType[];
  weatherCondition?: string;

  // Prediction
  output: {
    likelyBehavior: BehaviorType;
    probability: number;
    suggestedIntervention: TCCTechnique;
  };
}
```

**Modelo recomendado:**
- Random Forest o XGBoost convertido a ONNX
- Entrenamiento con datos del usuario (federated-style)
- Modelo base + fine-tuning personal

---

### C. Sugerencia de Frases de Autocompasión (Prioridad: MEDIA)

**Mejora con ML:**
```typescript
// Sentence similarity para encontrar frases similares que funcionaron
const findSimilarPhrases = async (
  currentSituation: string,
  userPhrases: CompassionPhrase[]
): Promise<CompassionPhrase[]> => {
  const embeddings = await getEmbeddings([
    currentSituation,
    ...userPhrases.map(p => p.text)
  ]);

  return rankBySimilarity(embeddings);
};
```

---

### D. Análisis de Sentimiento en Tiempo Real (Prioridad: MEDIA)

**Mientras el usuario escribe:**
```typescript
const analyzeAsTyping = debounce(async (text: string) => {
  const sentiment = await model.predict(text);

  // Mostrar indicador visual suave
  if (sentiment.negativity > 0.8) {
    showGentlePrompt('¿Cómo te sientes al escribir esto?');
  }
}, 500);
```

---

### E. Clustering de Situaciones (Prioridad: BAJA)

**Agrupar análisis ABC similares:**
```typescript
// Encontrar patrones recurrentes automáticamente
const clusters = await clusterSituations(userAnalyses);

// Resultado:
// Cluster 1: "Situaciones de mañana con desorden"
// Cluster 2: "Momentos de comparación social"
// Cluster 3: "Transiciones de actividad"
```

---

## 3. ESTRATEGIA DE IMPLEMENTACIÓN RECOMENDADA

### Fase 1: Baseline Mejorado (Sin ML)
**Duración:** 2-3 semanas

1. Mejorar detección basada en reglas
2. Agregar más keywords y patrones
3. Implementar scoring ponderado

```typescript
// Mejorar el sistema actual
const PATTERN_RULES = {
  all_or_nothing: {
    keywords: ['nunca', 'siempre', 'todo', 'nada', 'completamente'],
    weight: 0.3,
    contextPatterns: [/nunca.*bien/i, /siempre.*mal/i],
    contextWeight: 0.7,
  },
  // ...
};
```

### Fase 2: ML Ligero Cliente (TensorFlow.js)
**Duración:** 3-4 semanas

1. Integrar Universal Sentence Encoder
2. Similitud semántica para frases
3. Clasificación básica de sentimientos

```typescript
// services/MLService.ts
class MLService {
  private model: use.UniversalSentenceEncoder | null = null;

  async initialize() {
    this.model = await use.load();
  }

  async findSimilar(text: string, candidates: string[]): Promise<number[]> {
    const embeddings = await this.model!.embed([text, ...candidates]);
    return cosineSimilarity(embeddings.slice(0, 1), embeddings.slice(1));
  }
}
```

### Fase 3: Modelos Especializados (ONNX/Transformers.js)
**Duración:** 4-6 semanas

1. Fine-tune modelo para patrones cognitivos
2. Exportar a ONNX
3. Lazy loading por funcionalidad

```typescript
// Lazy loading de modelos
const loadCognitiveModel = async () => {
  const { pipeline } = await import('@xenova/transformers');
  return pipeline('text-classification', 'homeflow/cognitive-patterns');
};
```

### Fase 4: Aprendizaje Personalizado
**Duración:** 4-6 semanas

1. Modelo que aprende de feedback del usuario
2. Fine-tuning on-device (experimental)
3. Federated learning style

---

## 4. ARQUITECTURA PROPUESTA

```
┌─────────────────────────────────────────────────────────────┐
│                      FRONTEND (React)                        │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │  UI Layer   │  │   Hooks     │  │   Components        │  │
│  └──────┬──────┘  └──────┬──────┘  └──────────┬──────────┘  │
│         │                │                     │             │
│         └────────────────┼─────────────────────┘             │
│                          │                                   │
│  ┌───────────────────────▼───────────────────────────────┐  │
│  │                  ML Service Layer                      │  │
│  │  ┌────────────┐ ┌────────────┐ ┌────────────────────┐ │  │
│  │  │ TF.js USE  │ │ ONNX Rt    │ │ Rule-based Fallback│ │  │
│  │  └────────────┘ └────────────┘ └────────────────────┘ │  │
│  └───────────────────────┬───────────────────────────────┘  │
│                          │                                   │
│  ┌───────────────────────▼───────────────────────────────┐  │
│  │                   Cache Layer                          │  │
│  │  ┌────────────────────────────────────────────────┐   │  │
│  │  │           IndexedDB (Model Cache)               │   │  │
│  │  └────────────────────────────────────────────────┘   │  │
│  └───────────────────────────────────────────────────────┘  │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 5. MÉTRICAS DE ÉXITO

| Métrica | Baseline (Reglas) | Target (ML) |
|---------|-------------------|-------------|
| Precisión patrones cognitivos | ~70% | 85%+ |
| Relevancia de frases sugeridas | ~50% | 75%+ |
| Predicción comportamiento | ~40% | 70%+ |
| Tiempo de respuesta | <50ms | <200ms |
| Tamaño bundle adicional | 0KB | <2MB |

---

## 6. CONSIDERACIONES DE PRIVACIDAD

### Principios
1. **Datos nunca salen del dispositivo** (para ML en cliente)
2. **Sin telemetría de contenido** (solo métricas agregadas)
3. **Modelos no memorizan** (inferencia stateless)

### Implementación
```typescript
// Todos los datos sensibles se procesan localmente
const processLocally = async (thought: string) => {
  // 1. Hash para caché (sin guardar texto original)
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(thought));

  // 2. Inferencia local
  const result = await localModel.predict(thought);

  // 3. Solo guardar resultado, no input
  await saveResult(hash, result);
};
```

---

## 7. PRÓXIMOS PASOS RECOMENDADOS

1. **Inmediato:** Mejorar sistema de reglas actual
2. **Corto plazo (1-2 meses):** Integrar TensorFlow.js USE
3. **Mediano plazo (3-4 meses):** Entrenar modelo de patrones cognitivos
4. **Largo plazo (6+ meses):** Aprendizaje personalizado

---

## 8. RECURSOS

- [TensorFlow.js](https://www.tensorflow.org/js)
- [ONNX Runtime Web](https://onnxruntime.ai/docs/get-started/with-javascript.html)
- [Transformers.js](https://huggingface.co/docs/transformers.js)
- [ML5.js](https://ml5js.org/)
- [Universal Sentence Encoder](https://tfhub.dev/google/universal-sentence-encoder)
