# 🧠 Sistema Inteligente de Tareas Basado en TCC + Contexto del Usuario

## 🎯 Visión general

Este sistema combina:
- **Estado emocional actual** (overwhelmed, normal, good, have energy, hard to start)
- **Barreras/Ventajas específicas** identificadas por TCC
- **Datos del usuario** (habitaciones, historial, preferencias)
- **Principios TCC** (micro-tareas, activación conductual, reestructuración cognitiva)

Para ofrecer **tareas personalizadas y terapéuticamente efectivas**.

---

## 📊 Arquitectura del Sistema

```
Estado Emocional
      ↓
[Identificación de Barrera/Ventaja]
      ↓
[Explicación TCC del Por Qué]
      ↓
[Datos del Usuario] ──→ [Motor de Recomendación]
      ↓
[Tarea Personalizada + Explicación]
      ↓
[Ejecución + Feedback]
      ↓
[Aprendizaje del Sistema]
```

---

## 🗺️ Rutas Emocionales Creadas

### 1. RouteHardToStart (Ya existente)
**Cuándo**: Cuesta trabajo empezar cualquier cosa

**Barreras**:
- `no_energy` → Tareas desde el sofá
- `dont_know_first` → Decisión automática
- `not_perfect_time` → Romper perfeccionismo
- `too_much` → Micro-tareas ultra pequeñas
- `anxiety` → Validación + respiración

**Técnicas TCC**:
- Activación conductual (empezar con lo mínimo)
- Reestructuración cognitiva (momento perfecto no existe)
- Descomposición de tareas (hacerlo diminuto)

---

### 2. RouteOverwhelmed (Nuevo)
**Cuándo**: Te sientes abrumado/a

**Barreras**:
- `too_many_things` → Micro-tareas de 1-2 min
- `dont_know_where` → Eliminar decisión
- `everything_urgent` → Foco radical en UNA cosa
- `physically_tired` → Movimiento mínimo
- `emotionally_drained` → Validación emocional

**Técnicas TCC**:
- Externalización (escribir para liberar espacio mental)
- Priorización radical (solo UNA cosa)
- Micro-victorias (reconstruir energía emocional)

**Ejemplo de micro-tarea según barrera**:
```tsx
too_many_things + user.rooms.includes('kitchen')
→ "Cierra UNA puerta de armario de la cocina"
   (1 min, victoria tangible, reduce caos visual)

emotionally_drained + user.completedToday === 0
→ "Di en voz alta: 'Hice lo que pude hoy'"
   (10 seg, validación sin acción física)
```

---

### 3. RouteGood (Nuevo)
**Cuándo**: Te sientes bien/normal

**Ventajas**:
- `extra_energy` → Tareas físicas largas
- `mental_clarity` → Tareas de planificación
- `motivated` → Tareas postergadas
- `time_available` → Proyectos largos
- `accomplished_something` → Encadenar momentum

**Técnicas TCC**:
- Aprovechar ventanas de oportunidad
- Momentum de logros (dopamina encadenada)
- Planificación ejecutiva óptima

**Ejemplo de tarea según ventaja**:
```tsx
mental_clarity + user.rooms.includes('kitchen') + user.preferences.includes('meal_prep')
→ "Planifica las comidas de toda la semana"
   (30 min, aprovecha claridad mental + cocina disponible)

accomplished_something + user.lastTask.room === 'bedroom'
→ "Continúa el momentum: organiza el armario del dormitorio"
   (40 min, misma habitación = menos fricción)
```

---

### 4. RouteHaveEnergy (Nuevo)
**Cuándo**: Tienes energía física extra

**Ventajas**:
- `physical_strength` → Tareas de fuerza
- `restless_energy` → Movimiento continuo
- `good_momentum` → Encadenar habitaciones
- `time_and_energy` → Proyectos largos físicos
- `want_to_move` → Tareas dinámicas

**Técnicas TCC**:
- Canalización de energía ADHD
- Regulación mediante actividad física
- Aprovechamiento de estados óptimos

**Ejemplo de tarea según ventaja**:
```tsx
restless_energy + user.rooms.includes('living_room', 'bedroom', 'bathroom')
→ "Limpieza express de 3 habitaciones (timer 30min)"
   (30 min, movimiento rápido entre espacios, gasta energía productivamente)

physical_strength + user.pendingTasks.includes('move_furniture')
→ "Mueve muebles para limpiar detrás/debajo"
   (25 min, requiere fuerza, tarea postergada)
```

---

## 🔄 Integración con Datos del Usuario

### Datos disponibles del usuario:

```typescript
interface UserContext {
  // Configuración de hogar
  rooms: Room[];  // ['kitchen', 'bedroom', 'bathroom', 'living_room']
  
  // Historial
  completedTasks: Task[];
  completedToday: number;
  lastTask: {
    room: string;
    type: string;
    completedAt: Date;
  };
  
  // Patrones
  preferredTimes: string[];  // ['morning', 'afternoon', 'evening']
  energyPatterns: {
    time: string;
    level: 'low' | 'medium' | 'high';
  }[];
  
  // Preferencias
  preferences: {
    taskTypes: string[];  // ['cleaning', 'organizing', 'planning']
    avoidances: string[];  // ['heavy_lifting', 'long_tasks']
  };
  
  // Estado actual
  currentLocation?: string;  // 'bedroom', 'kitchen', etc
  timeAvailable?: number;  // minutos
}
```

---

## 🎯 Motor de Recomendación Inteligente

### Algoritmo básico:

```typescript
function getPersonalizedTask(
  emotionalState: EmotionalState,
  barrier: Barrier | Advantage,
  userContext: UserContext
): PersonalizedTask {
  
  // 1. Obtener pool de tareas base según estado + barrera
  const baseTasks = getTaskPool(emotionalState, barrier);
  
  // 2. Filtrar por disponibilidad (habitaciones del usuario)
  const availableTasks = baseTasks.filter(task => 
    task.room === 'any' || userContext.rooms.includes(task.room)
  );
  
  // 3. Aplicar preferencias
  const filteredTasks = availableTasks.filter(task =>
    !userContext.preferences.avoidances.includes(task.type)
  );
  
  // 4. Priorizar según contexto
  const scoredTasks = filteredTasks.map(task => ({
    ...task,
    score: calculateScore(task, userContext)
  }));
  
  // 5. Seleccionar mejor opción
  const bestTask = scoredTasks.sort((a, b) => b.score - a.score)[0];
  
  // 6. Personalizar explicación TCC
  const personalizedExplanation = generateExplanation(
    bestTask,
    barrier,
    userContext
  );
  
  return {
    ...bestTask,
    explanation: personalizedExplanation,
    reasoning: getReasoningSteps(bestTask, userContext)
  };
}
```

---

### Scoring de tareas:

```typescript
function calculateScore(task: Task, context: UserContext): number {
  let score = 0;
  
  // Momentum bonus (misma habitación que última tarea)
  if (task.room === context.lastTask?.room) {
    score += 30;
  }
  
  // Novedad bonus (habitación no tocada hoy)
  const roomTouchedToday = context.completedTasks
    .filter(t => isToday(t.completedAt))
    .some(t => t.room === task.room);
  if (!roomTouchedToday) {
    score += 20;
  }
  
  // Preferencia del usuario
  if (context.preferences.taskTypes.includes(task.type)) {
    score += 25;
  }
  
  // Tiempo disponible
  if (context.timeAvailable && task.duration <= context.timeAvailable) {
    score += 15;
  }
  
  // Ubicación actual (si está en la habitación)
  if (task.room === context.currentLocation) {
    score += 40;  // ¡Sin fricción de movimiento!
  }
  
  // Patrón de energía
  const currentHour = new Date().getHours();
  const energyNow = context.energyPatterns.find(p => 
    p.time === getTimeSlot(currentHour)
  );
  if (energyNow?.level === 'high' && task.effort === 'high') {
    score += 20;
  }
  
  // Evita repetición (no la misma tarea 2 veces seguidas)
  if (context.lastTask?.type === task.type) {
    score -= 50;
  }
  
  return score;
}
```

---

## 💡 Ejemplos de Personalización Inteligente

### Ejemplo 1: Overwhelmed + too_many_things

**Sin personalización**:
```
"Escribe 3 cosas en un papel" (1 min)
```

**Con personalización** (usuario tiene cocina y completó 0 tareas hoy):
```
"Ve a la cocina, cierra UNA puerta de armario"
(30 seg)

Por qué esta tarea:
- Estás en modo abrumamiento (demasiadas cosas)
- No has logrado nada hoy → necesitas victoria INMEDIATA
- La cocina es tu espacio → sin fricción de movimiento
- Cerrar = completar → sensación tangible de "terminado"
- 30 segundos = tu cerebro no puede resistirse

Técnica TCC: Acción antes que planificación cuando hay parálisis
```

---

### Ejemplo 2: Good + mental_clarity

**Sin personalización**:
```
"Planifica las comidas de toda la semana" (30 min)
```

**Con personalización** (usuario tiene cocina, le gusta cocinar, son las 10am):
```
"Diseña tu menú semanal + lista de compra inteligente"
(25 min)

Por qué esta tarea AHORA:
- Tu claridad mental está en pico matutino
- Tu cocina está disponible y la usas frecuentemente
- Planificar ahora = 7 días de decisiones menos
- La app puede sugerir recetas según lo que tienes

Técnica TCC: Usar función ejecutiva óptima para
decisiones que afectan múltiples días
```

---

### Ejemplo 3: Have Energy + restless_energy

**Sin personalización**:
```
"Limpieza express de toda la casa (30min)" 
```

**Con personalización** (usuario tiene 3 habitaciones, completó tarea en dormitorio hace 10min):
```
"Continúa: Limpieza express dormitorio → baño → cocina"
(30 min, 10min por espacio)

Por qué esta secuencia:
- Vienes con momentum del dormitorio → aprovéchalo
- Tu energía inquieta necesita canal productivo
- Secuencia lógica: donde duermes → higiene → comida
- Timer de 10min por espacio = juego vs trabajo

Técnica TCC: Canalización de energía ADHD en
actividad física estructurada
```

---

### Ejemplo 4: Overwhelmed + emotionally_drained

**Sin personalización**:
```
"Di en voz alta: 'Hice lo que pude hoy'" (10 seg)
```

**Con personalización** (usuario completó 3 tareas hoy, son las 8pm):
```
"Mira tu lista: ya completaste 3 cosas hoy 💙"
(30 seg)

Tus logros hoy:
✅ Ordenaste el dormitorio (11:30am)
✅ Vaciaste papelera del baño (2:15pm)
✅ Guardaste ropa limpia (6:45pm)

Por qué necesitas ver esto:
- Agotamiento emocional distorsiona tu percepción
- Crees que "no hiciste nada" → FALSO, hiciste 3 cosas
- Ver evidencia objetiva recalibra tu autocrítica
- Dormir sabiendo que SÍ avanzaste

Técnica TCC: Registro de evidencias vs pensamientos automáticos negativos
```

---

## 🔧 Implementación Técnica

### Fase 1: Crear tipos compartidos

```typescript
// src/shared/types/taskRecommendation.ts

export interface PersonalizedTask {
  id: string;
  title: string;
  description: string;
  duration: number;  // minutos
  effort: 'low' | 'medium' | 'high';
  room?: string;
  type: string;  // 'cleaning', 'organizing', 'planning'
  
  // Personalización
  explanation: string;  // Por qué esta tarea para este usuario
  reasoning: string[];  // Pasos del razonamiento
  tccPrinciple: string;  // Principio TCC aplicado
  
  // Metadata
  score: number;  // Score de personalización
  alternativas: PersonalizedTask[];  // 2-3 alternativas
}

export interface TaskRecommendationRequest {
  emotionalState: EmotionalState;
  barrier: Barrier | Advantage;
  userContext: UserContext;
}
```

---

### Fase 2: Crear servicio de recomendación

```typescript
// src/services/taskRecommendationService.ts

export class TaskRecommendationService {
  
  static getRecommendation(
    request: TaskRecommendationRequest
  ): PersonalizedTask {
    
    // 1. Obtener pool base
    const taskPool = this.getTaskPool(
      request.emotionalState,
      request.barrier
    );
    
    // 2. Filtrar disponibles
    const available = this.filterAvailable(
      taskPool,
      request.userContext
    );
    
    // 3. Scoring
    const scored = this.scoreTask(
      available,
      request.userContext
    );
    
    // 4. Seleccionar mejor
    const best = scored[0];
    
    // 5. Generar explicación
    const explanation = this.generateExplanation(
      best,
      request
    );
    
    // 6. Alternativas
    const alternatives = scored.slice(1, 4);
    
    return {
      ...best,
      explanation,
      alternatives
    };
  }
  
  private static getTaskPool(
    state: EmotionalState,
    barrier: Barrier | Advantage
  ): Task[] {
    // Mapeo estado + barrera → tareas base
    // Aquí van las tareas definidas en cada Route component
  }
  
  private static generateExplanation(
    task: Task,
    request: TaskRecommendationRequest
  ): string {
    // Genera explicación personalizada usando:
    // - Barrera identificada
    // - Contexto del usuario
    // - Principio TCC aplicado
    
    const parts = [];
    
    // Por qué esta tarea
    parts.push(this.explainTaskChoice(task, request));
    
    // Por qué AHORA
    parts.push(this.explainTiming(task, request.userContext));
    
    // Principio TCC
    parts.push(this.explainTCCPrinciple(task, request.barrier));
    
    return parts.join('\n\n');
  }
}
```

---

### Fase 3: Integrar en componentes Route

```typescript
// Ejemplo: RouteOverwhelmed.tsx (actualizado)

import { TaskRecommendationService } from '../../../services/taskRecommendationService';
import { useUserContext } from '../../../shared/hooks/useUserContext';

export const RouteOverwhelmed: React.FC = () => {
  const userContext = useUserContext();
  const [selectedBarrier, setSelectedBarrier] = useState<Barrier | null>(null);
  const [recommendedTask, setRecommendedTask] = useState<PersonalizedTask | null>(null);
  
  const handleBarrierSelect = (barrier: Barrier) => {
    setSelectedBarrier(barrier);
    
    // Obtener recomendación personalizada
    const recommendation = TaskRecommendationService.getRecommendation({
      emotionalState: 'overwhelmed',
      barrier,
      userContext
    });
    
    setRecommendedTask(recommendation);
    setPhase('intervention');
  };
  
  // En el render:
  return (
    <div>
      {/* ... */}
      
      {phase === 'intervention' && recommendedTask && (
        <motion.div>
          <h2>{recommendedTask.title}</h2>
          <p>{recommendedTask.description}</p>
          
          {/* Explicación personalizada */}
          <div className="bg-blue-50 p-4 rounded-xl">
            <p className="font-semibold mb-2">Por qué esta tarea para ti:</p>
            <p className="text-sm">{recommendedTask.explanation}</p>
          </div>
          
          {/* Razonamiento paso a paso */}
          <div className="mt-4">
            <p className="text-xs text-gray-500 mb-2">Razonamiento:</p>
            <ul className="text-xs text-gray-600 space-y-1">
              {recommendedTask.reasoning.map((step, i) => (
                <li key={i}>• {step}</li>
              ))}
            </ul>
          </div>
          
          {/* Alternativas */}
          {recommendedTask.alternatives.length > 0 && (
            <div className="mt-4">
              <p className="text-sm font-medium mb-2">Otras opciones:</p>
              {recommendedTask.alternatives.map(alt => (
                <button key={alt.id} onClick={() => setRecommendedTask(alt)}>
                  {alt.title}
                </button>
              ))}
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
};
```

---

## 📊 Sistema de Aprendizaje

El sistema aprende de las interacciones:

```typescript
interface TaskFeedback {
  taskId: string;
  completed: boolean;
  difficulty: 'easier' | 'expected' | 'harder';
  helpful: boolean;
  emotionalState: EmotionalState;
  barrier: Barrier;
  userContext: UserContext;
}

// Después de cada tarea:
function recordFeedback(feedback: TaskFeedback) {
  // 1. Guardar en historial
  userHistory.push(feedback);
  
  // 2. Ajustar scoring
  if (feedback.completed && feedback.helpful) {
    // Esta combinación funcionó → aumentar score
    adjustScoring({
      state: feedback.emotionalState,
      barrier: feedback.barrier,
      taskType: feedback.taskType,
      delta: +10
    });
  }
  
  // 3. Detectar patrones
  if (detectPattern(userHistory, 'avoids_kitchen_evening')) {
    // Usuario evita cocina por la noche
    userContext.preferences.avoidances.push('kitchen_evening');
  }
}
```

---

## 🎯 Plan de Implementación

### Sprint 1: Base
- [ ] Crear tipos compartidos (PersonalizedTask, UserContext)
- [ ] Implementar TaskRecommendationService básico
- [ ] Integrar en RouteOverwhelmed

### Sprint 2: Scoring
- [ ] Implementar algoritmo de scoring
- [ ] Crear sistema de filtros (habitaciones, preferencias)
- [ ] Testing con usuarios reales

### Sprint 3: Explicaciones
- [ ] Generar explicaciones personalizadas
- [ ] Mostrar razonamiento paso a paso
- [ ] Añadir alternativas

### Sprint 4: Aprendizaje
- [ ] Sistema de feedback
- [ ] Detección de patrones
- [ ] Ajuste dinámico de scores

### Sprint 5: Expansión
- [ ] Integrar en RouteGood
- [ ] Integrar en RouteHaveEnergy
- [ ] Integrar en RouteHardToStart

---

## ✨ Resultado Final Esperado

**El usuario dice**: "Me siento abrumado"

**El sistema**:
1. ✅ Identifica barrera específica ("Demasiadas cosas por hacer")
2. ✅ Explica el por qué TCC ("Tu cerebro no puede procesar todo a la vez")
3. ✅ Analiza su contexto (habitaciones, historial, ubicación actual)
4. ✅ Recomienda tarea perfecta para ÉL/ELLA específicamente
5. ✅ Explica por qué ESA tarea para ESA persona en ESE momento
6. ✅ Ofrece alternativas relevantes
7. ✅ Aprende de su feedback

**No es solo**: "Aquí tienes una micro-tarea"  
**Es**: "Esta micro-tarea específica en tu cocina ahora mismo, porque vienes con momentum del dormitorio, son las 10am cuando tienes más energía, y cerrar esa puerta de armario te dará la victoria inmediata que tu cerebro necesita para salir del modo abrumamiento"

---

## 🚀 ¿Listo para implementar?

1. Primero copia los 3 archivos de Rutas a tu proyecto
2. Prueba el flujo básico sin personalización
3. Luego implementamos el servicio de recomendación
4. Después añadimos el sistema de aprendizaje

¿Por dónde quieres empezar? 🎯
