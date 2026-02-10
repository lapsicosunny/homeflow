import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Shuffle, Sofa, Lightbulb, Timer, ChevronDown, Check } from 'lucide-react';
import { Button } from '../../../shared/components/Button';
import { SessionClosure } from './SessionClosure';
import { IntensitySelector, IntensityLevel } from '../../tasks/components/IntensitySelector';
import { TaskSteps } from '../../tasks/components/TaskSteps';
import { TaskCompletionModal } from '../../tasks/components/TaskCompletionModal';
import type { Barrier } from '../types';
import type { PostTaskFeeling } from '../types';
import type { MoodLevel } from '../../../shared/types/emotions';
import type { Task } from '../../../db/database';

interface BarrierOption {
  barrier: Barrier;
  icon: string;
  title: string;
}

const barrierOptions: BarrierOption[] = [
  { barrier: 'no_energy', icon: '😴', title: 'No tengo energía' },
  { barrier: 'dont_know_first', icon: '🤔', title: 'No sé qué hacer primero' },
  { barrier: 'not_perfect_time', icon: '⏰', title: 'No es el momento "perfecto"' },
  { barrier: 'too_much', icon: '🎯', title: 'Me parece demasiado' },
  { barrier: 'anxiety', icon: '😰', title: 'Me da ansiedad empezar' },
];

// Mensajes de validación emocional según TCC - personalizados por barrera
const VALIDATION_MESSAGES: Record<Barrier, { emoji: string; message: string; tccNote: string }> = {
  no_energy: {
    emoji: '😌',
    message: 'Entiendo que la energía no está de tu lado hoy. Eso es completamente válido.',
    tccNote: 'Según TCC, hacer algo pequeño sin esfuerzo físico puede generar una sensación de logro que aumenta tu energía percibida.'
  },
  dont_know_first: {
    emoji: '🤗',
    message: 'La parálisis por análisis es real. Cuando hay muchas opciones, el cerebro se bloquea.',
    tccNote: 'Según TCC, eliminar la decisión reduce la carga cognitiva. Por eso voy a decidir por ti.'
  },
  not_perfect_time: {
    emoji: '💜',
    message: 'El perfeccionismo es un mecanismo de protección. Pero a veces nos frena más de lo que nos ayuda.',
    tccNote: 'Según TCC, la acción precede a la motivación. Empezar imperfectamente es mejor que no empezar.'
  },
  too_much: {
    emoji: '🧩',
    message: 'Cuando todo parece una montaña, es normal sentirse abrumado. No tienes que escalar toda la montaña hoy.',
    tccNote: 'Según TCC, dividir tareas en micro-acciones reduce la ansiedad anticipatoria y aumenta la autoeficacia.'
  },
  anxiety: {
    emoji: '💗',
    message: 'La ansiedad hace que todo parezca más grande y más urgente de lo que realmente es.',
    tccNote: 'Según TCC, la exposición gradual a pequeños desafíos reduce la ansiedad. Empezamos muy pequeño.'
  },
  // Barreras adicionales del tipo Barrier
  lack_time: {
    emoji: '⏳',
    message: 'Sentir que no hay tiempo suficiente es muy frustrante. Pero incluso unos minutos pueden hacer diferencia.',
    tccNote: 'Según TCC, las micro-acciones de 2-5 minutos generan momentum sin requerir bloques de tiempo grandes.'
  },
  lack_energy: {
    emoji: '🔋',
    message: 'Tu energía está baja y eso es válido. No necesitas energía para todo.',
    tccNote: 'Según TCC, comenzar con tareas de muy bajo esfuerzo puede activar la energía residual sin agotarte.'
  },
  lack_motivation: {
    emoji: '📉',
    message: 'La motivación no siempre está ahí cuando la necesitamos. Y eso está bien.',
    tccNote: 'Según TCC, la acción genera motivación, no al revés. Empezamos pequeño para que la motivación venga después.'
  }
};

// Interfaz para pasos de tarea
interface TaskStep {
  id: string;
  description: string;
  completed: boolean;
}

// Tareas específicas según barrera (TCC-informed)
interface LowEffortTask {
  id: string;
  title: string;
  smallerTitle: string;
  durationMinutes: number;
  tccReason: string;
  hasIntensity?: boolean;
  intensityTimes?: { basic: number; standard: number; deep: number };
  steps?: { id: string; description: string }[];
}

// Tareas para cada barrera según principios TCC
const TASKS_BY_BARRIER: Record<Barrier, LowEffortTask[]> = {
  no_energy: [
    {
      id: 'no_energy_1',
      title: 'Hacer lista de compra mentalmente',
      smallerTitle: 'Piensa en 3 cosas que faltan',
      durationMinutes: 2,
      tccReason: 'No requiere movimiento físico pero activa la mente en modo productivo',
      steps: [
        { id: 's1', description: 'Piensa en qué falta en la nevera' },
        { id: 's2', description: 'Piensa en productos de limpieza' },
        { id: 's3', description: 'Anota mentalmente o en el móvil' },
      ]
    },
    {
      id: 'no_energy_2',
      title: 'Decidir qué cenarás mañana',
      smallerTitle: 'Solo piensa en una opción',
      durationMinutes: 2,
      tccReason: 'Planificar desde el descanso reduce decisiones futuras'
    },
    {
      id: 'no_energy_3',
      title: 'Revisar mentalmente qué hay en la nevera',
      smallerTitle: 'Recuerda 3 cosas que hay',
      durationMinutes: 2,
      tccReason: 'Ejercicio cognitivo ligero que prepara para acción futura'
    }
  ],
  dont_know_first: [
    {
      id: 'dont_know_1',
      title: 'Vaciar una papelera de la casa',
      smallerTitle: 'Solo mira qué hay en una papelera',
      durationMinutes: 2,
      tccReason: 'Tarea concreta sin ambigüedad - elimina parálisis por análisis',
      hasIntensity: true,
      intensityTimes: { basic: 1, standard: 2, deep: 5 },
      steps: [
        { id: 's1', description: 'Ve a la papelera más cercana' },
        { id: 's2', description: 'Saca la bolsa' },
        { id: 's3', description: 'Pon una bolsa nueva' },
      ]
    },
    {
      id: 'dont_know_2',
      title: 'Guardar algo que esté sobre la mesa',
      smallerTitle: 'Mueve un solo objeto',
      durationMinutes: 1,
      tccReason: 'Acción simple que rompe la inercia del "no sé qué hacer"'
    },
    {
      id: 'dont_know_3',
      title: 'Colgar una prenda que esté fuera del armario',
      smallerTitle: 'Recoge solo una prenda',
      durationMinutes: 1,
      tccReason: 'Decisión tomada por ti - solo ejecutar',
      steps: [
        { id: 's1', description: 'Busca una prenda fuera de sitio' },
        { id: 's2', description: 'Cógela' },
        { id: 's3', description: 'Cuélgala o dóblala en su sitio' },
      ]
    }
  ],
  not_perfect_time: [
    {
      id: 'not_perfect_1',
      title: 'Empezar a ordenar un cajón (sin terminarlo)',
      smallerTitle: 'Saca 3 cosas del cajón',
      durationMinutes: 2,
      tccReason: 'El objetivo es empezar, no terminar - desafía el perfeccionismo',
      hasIntensity: true,
      intensityTimes: { basic: 2, standard: 5, deep: 10 },
      steps: [
        { id: 's1', description: 'Abre el cajón' },
        { id: 's2', description: 'Saca algunas cosas' },
        { id: 's3', description: 'Organiza lo que puedas (no todo)' },
      ]
    },
    {
      id: 'not_perfect_2',
      title: 'Limpiar una superficie parcialmente',
      smallerTitle: 'Limpia solo la mitad',
      durationMinutes: 2,
      tccReason: 'Acción imperfecta es mejor que ninguna acción'
    },
    {
      id: 'not_perfect_3',
      title: 'Comenzar una lista de tareas (sin completarla)',
      smallerTitle: 'Escribe solo 2 tareas',
      durationMinutes: 2,
      tccReason: 'Iniciar el proceso activa el efecto Zeigarnik'
    }
  ],
  too_much: [
    {
      id: 'too_much_1',
      title: 'Mover un objeto a su lugar',
      smallerTitle: 'Toca el objeto (no lo muevas aún)',
      durationMinutes: 1,
      tccReason: 'Micro-acción que parece insignificante pero rompe la parálisis'
    },
    {
      id: 'too_much_2',
      title: 'Tirar una sola cosa a la basura',
      smallerTitle: 'Identifica qué tirarás',
      durationMinutes: 1,
      tccReason: 'Una acción mínima aumenta la sensación de control',
      steps: [
        { id: 's1', description: 'Mira a tu alrededor' },
        { id: 's2', description: 'Identifica algo para tirar' },
        { id: 's3', description: 'Tíralo' },
      ]
    },
    {
      id: 'too_much_3',
      title: 'Doblar una toalla o prenda',
      smallerTitle: 'Solo recógela',
      durationMinutes: 1,
      tccReason: 'Dividir al máximo reduce la percepción de "demasiado"'
    }
  ],
  anxiety: [
    {
      id: 'anxiety_1',
      title: 'Respirar profundo y mirar un espacio',
      smallerTitle: 'Solo observa sin juzgar',
      durationMinutes: 1,
      tccReason: 'Exposición gradual sin presión de actuar',
      steps: [
        { id: 's1', description: 'Respira profundo 3 veces' },
        { id: 's2', description: 'Mira el espacio sin juzgar' },
        { id: 's3', description: 'Nota cómo te sientes' },
      ]
    },
    {
      id: 'anxiety_2',
      title: 'Tocar un objeto que necesita guardarse',
      smallerTitle: 'Solo tocarlo, nada más',
      durationMinutes: 1,
      tccReason: 'Micro-exposición que reduce la ansiedad anticipatoria'
    },
    {
      id: 'anxiety_3',
      title: 'Caminar hacia un espacio desordenado',
      smallerTitle: 'Solo acércate',
      durationMinutes: 1,
      tccReason: 'Aproximación sin compromiso reduce la evitación'
    }
  ],
  // Barreras adicionales del tipo Barrier
  lack_time: [
    {
      id: 'lack_time_1',
      title: 'Recoger 3 objetos en 60 segundos',
      smallerTitle: 'Recoge solo 1 objeto',
      durationMinutes: 1,
      tccReason: 'Micro-acción que cabe en cualquier hueco de tiempo'
    },
    {
      id: 'lack_time_2',
      title: 'Vaciar el lavavajillas parcialmente',
      smallerTitle: 'Saca solo los vasos',
      durationMinutes: 2,
      tccReason: 'Avance parcial es mejor que esperar tener "tiempo suficiente"'
    },
    {
      id: 'lack_time_3',
      title: 'Tirar papeles de la mesa',
      smallerTitle: 'Tira solo uno',
      durationMinutes: 1,
      tccReason: 'Pequeño avance que no requiere tiempo'
    }
  ],
  lack_energy: [
    {
      id: 'lack_energy_1',
      title: 'Hacer lista de compra mentalmente',
      smallerTitle: 'Piensa en 3 cosas que faltan',
      durationMinutes: 2,
      tccReason: 'No requiere movimiento físico pero activa la mente'
    },
    {
      id: 'lack_energy_2',
      title: 'Decidir qué cenarás mañana',
      smallerTitle: 'Solo piensa en una opción',
      durationMinutes: 2,
      tccReason: 'Planificar desde el descanso reduce decisiones futuras'
    },
    {
      id: 'lack_energy_3',
      title: 'Enviar un mensaje pendiente',
      smallerTitle: 'Solo abre la app',
      durationMinutes: 2,
      tccReason: 'Tarea desde el sofá que genera sensación de logro'
    }
  ],
  lack_motivation: [
    {
      id: 'lack_motivation_1',
      title: 'Poner música y mover un objeto',
      smallerTitle: 'Solo pon la música',
      durationMinutes: 2,
      tccReason: 'La música activa dopamina y facilita el movimiento'
    },
    {
      id: 'lack_motivation_2',
      title: 'Recoger algo visible que moleste',
      smallerTitle: 'Solo identifica qué te molesta',
      durationMinutes: 1,
      tccReason: 'El disgusto visual puede convertirse en motivador'
    },
    {
      id: 'lack_motivation_3',
      title: 'Hacer una cosa y premiarte',
      smallerTitle: 'Define el premio primero',
      durationMinutes: 2,
      tccReason: 'Recompensa anticipada aumenta la motivación intrínseca'
    }
  ]
};

// Tareas desde el sofá (para no_energy específicamente)
interface SofaTask {
  id: string;
  icon: string;
  title: string;
  desc: string;
  durationMinutes: number;
  tccReason: string;
  steps?: { id: string; description: string }[];
}

const sofaTasks: SofaTask[] = [
  {
    id: 'sofa_1',
    icon: '📝',
    title: 'Hacer lista de compra',
    desc: 'Revisa mentalmente qué falta',
    durationMinutes: 3,
    tccReason: 'Planificar es avanzar sin gastar energía física',
    steps: [
      { id: 's1', description: 'Piensa en la nevera' },
      { id: 's2', description: 'Piensa en la despensa' },
      { id: 's3', description: 'Anota en el móvil' },
    ]
  },
  {
    id: 'sofa_2',
    icon: '🗂️',
    title: 'Revisar qué hay en la nevera',
    desc: 'Haz inventario mental',
    durationMinutes: 2,
    tccReason: 'Actividad cognitiva ligera que prepara acciones futuras'
  },
  {
    id: 'sofa_3',
    icon: '📋',
    title: 'Planificar menú de mañana',
    desc: 'Decide qué comerás',
    durationMinutes: 2,
    tccReason: 'Reduce decisiones futuras, aumenta sensación de control'
  },
  {
    id: 'sofa_4',
    icon: '📱',
    title: 'Pedir cita pendiente',
    desc: 'Médico, peluquería, etc.',
    durationMinutes: 3,
    tccReason: 'Logro tangible sin esfuerzo físico',
    steps: [
      { id: 's1', description: 'Busca el número' },
      { id: 's2', description: 'Llama o usa la app' },
      { id: 's3', description: 'Anota la cita' },
    ]
  },
  {
    id: 'sofa_5',
    icon: '💭',
    title: 'Decidir una cosa para donar',
    desc: 'Piensa en algo que no uses',
    durationMinutes: 2,
    tccReason: 'Decisión mental que facilita acción futura'
  },
];

type Phase = 'barrier' | 'validation' | 'intensity' | 'intervention' | 'timer' | 'feedback' | 'continue' | 'closure' | 'completion';

export const RouteHardToStart: React.FC = () => {
  const navigate = useNavigate();
  const [phase, setPhase] = useState<Phase>('barrier');
  const [selectedBarrier, setSelectedBarrier] = useState<Barrier | null>(null);
  const [validationProgress, setValidationProgress] = useState(0);

  // Task state
  const [currentTask, setCurrentTask] = useState<LowEffortTask | null>(null);
  const [isSmaller, setIsSmaller] = useState(false);
  const [selectedIntensity, setSelectedIntensity] = useState<IntensityLevel>('basic');

  // Steps state
  const [taskSteps, setTaskSteps] = useState<TaskStep[]>([]);

  // Timer state
  const [timeLeft, setTimeLeft] = useState(120);
  const [timerActive, setTimerActive] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);

  // Mood tracking for completion modal
  const [moodBefore, setMoodBefore] = useState<MoodLevel>(3);
  const [moodAfter, setMoodAfter] = useState<MoodLevel>(3);

  // Feedback state
  const [feeling, setFeeling] = useState<PostTaskFeeling | null>(null);

  // Obtener tarea según barrera
  const getTaskForBarrier = (barrier: Barrier): LowEffortTask => {
    const tasks = TASKS_BY_BARRIER[barrier];
    return tasks[Math.floor(Math.random() * tasks.length)];
  };

  const handleBarrierSelect = (barrier: Barrier) => {
    setSelectedBarrier(barrier);
    const task = getTaskForBarrier(barrier);
    setCurrentTask(task);

    // Initialize steps if task has them
    if (task.steps) {
      setTaskSteps(task.steps.map(s => ({ ...s, completed: false })));
    } else {
      setTaskSteps([]);
    }

    const duration = task.hasIntensity
      ? (task.intensityTimes?.basic || task.durationMinutes) * 60
      : task.durationMinutes * 60;
    setTimeLeft(duration);

    setPhase('validation');
  };

  // Auto-avance de la validación emocional
  useEffect(() => {
    if (phase !== 'validation') return;

    const duration = 4000;
    const interval = 50;
    const increment = (100 / duration) * interval;

    const timer = setInterval(() => {
      setValidationProgress(prev => {
        const newProgress = prev + increment;
        if (newProgress >= 100) {
          clearInterval(timer);
          setTimeout(() => {
            // Si la tarea tiene intensidad, ir a ese selector primero
            if (currentTask?.hasIntensity) {
              setPhase('intensity');
            } else {
              setPhase('intervention');
            }
          }, 200);
          return 100;
        }
        return newProgress;
      });
    }, interval);

    return () => clearInterval(timer);
  }, [phase, currentTask]);

  const handleIntensitySelect = (intensity: IntensityLevel) => {
    setSelectedIntensity(intensity);
    if (currentTask?.intensityTimes) {
      setTimeLeft(currentTask.intensityTimes[intensity] * 60);
    }
  };

  const handleGetNewTask = () => {
    if (selectedBarrier) {
      const task = getTaskForBarrier(selectedBarrier);
      setCurrentTask(task);
      if (task.steps) {
        setTaskSteps(task.steps.map(s => ({ ...s, completed: false })));
      } else {
        setTaskSteps([]);
      }
      const duration = task.hasIntensity
        ? (task.intensityTimes?.[selectedIntensity] || task.durationMinutes) * 60
        : task.durationMinutes * 60;
      setTimeLeft(duration);
    }
  };

  const handleSelectSofaTask = (task: SofaTask) => {
    const newTask: LowEffortTask = {
      id: task.id,
      title: task.title,
      smallerTitle: task.desc,
      durationMinutes: task.durationMinutes,
      tccReason: task.tccReason,
      steps: task.steps
    };
    setCurrentTask(newTask);
    if (task.steps) {
      setTaskSteps(task.steps.map(s => ({ ...s, completed: false })));
    } else {
      setTaskSteps([]);
    }
    setTimeLeft(task.durationMinutes * 60);
    setElapsedTime(0);
    setPhase('timer');
    setTimerActive(true);
  };

  const handleStartTimer = () => {
    if (!currentTask && selectedBarrier) {
      const task = getTaskForBarrier(selectedBarrier);
      setCurrentTask(task);
      if (task.steps) {
        setTaskSteps(task.steps.map(s => ({ ...s, completed: false })));
      }
      setTimeLeft(task.durationMinutes * 60);
    }
    setElapsedTime(0);
    setPhase('timer');
    setTimerActive(true);
  };

  const handleMakeSmaller = () => {
    setIsSmaller(true);
    if (currentTask) {
      setTimeLeft(Math.max(60, Math.floor(currentTask.durationMinutes * 30)));
    }
  };

  const toggleStep = (stepId: string) => {
    setTaskSteps(prev =>
      prev.map(step =>
        step.id === stepId ? { ...step, completed: !step.completed } : step
      )
    );
  };

  const allStepsCompleted = taskSteps.length === 0 || taskSteps.every(s => s.completed);

  // Timer logic
  useEffect(() => {
    if (!timerActive || timeLeft <= 0) return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setTimerActive(false);
          setPhase('feedback');
          return 0;
        }
        return prev - 1;
      });
      setElapsedTime(prev => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [timerActive, timeLeft]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleDone = () => {
    setTimerActive(false);
    setPhase('feedback');
  };

  const handleFeelingSelect = (selectedFeeling: PostTaskFeeling) => {
    setFeeling(selectedFeeling);
    // Map feeling to mood level
    const moodMap: Record<PostTaskFeeling, MoodLevel> = {
      better: 4,
      same: 3,
      worse: 2,
      tired: 2,
      relieved: 4,
      proud: 5
    };
    setMoodAfter(moodMap[selectedFeeling]);
    setPhase('continue');
  };

  const handleContinue = (wantMore: boolean) => {
    if (wantMore && selectedBarrier) {
      const task = getTaskForBarrier(selectedBarrier);
      setCurrentTask(task);
      if (task.steps) {
        setTaskSteps(task.steps.map(s => ({ ...s, completed: false })));
      } else {
        setTaskSteps([]);
      }
      setTimeLeft(task.durationMinutes * 60);
      setIsSmaller(false);
      setElapsedTime(0);
      setPhase('timer');
      setTimerActive(true);
    } else {
      // Show completion modal instead of going directly to closure
      setPhase('completion');
    }
  };

  const handleCompletionClose = () => {
    setPhase('closure');
  };

  // Create a mock Task object for the completion modal
  const mockTask: Task = currentTask ? {
    id: currentTask.id,
    category: 'cleaning',
    title: currentTask.title,
    description: currentTask.tccReason,
    estimatedMinutes: currentTask.durationMinutes,
    effortLevel: 'low',
    impactLevel: 'medium',
    isMicroTask: true,
    requiresDecisions: false,
    requiresMovement: selectedBarrier !== 'no_energy',
  } : {
    id: 'default',
    category: 'cleaning',
    title: 'Tarea completada',
    description: '',
    estimatedMinutes: 2,
    effortLevel: 'low',
    impactLevel: 'low',
    isMicroTask: true,
    requiresDecisions: false,
    requiresMovement: false,
  };

  // Renderizar validación emocional (TCC-informed)
  const renderValidation = () => {
    if (!selectedBarrier) return null;
    const validation = VALIDATION_MESSAGES[selectedBarrier];

    return (
      <motion.div
        key="validation"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="text-center"
      >
        <div className="bg-white rounded-3xl shadow-xl p-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15 }}
            className="text-7xl mb-6"
          >
            {validation.emoji}
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl text-gray-800 font-medium mb-6 leading-relaxed"
          >
            {validation.message}
          </motion.p>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="bg-purple-50 rounded-xl p-4 mb-6 text-left"
          >
            <p className="text-sm text-purple-700">
              <strong>💡 TCC:</strong> {validation.tccNote}
            </p>
          </motion.div>

          <div className="w-full bg-gray-100 rounded-full h-1.5 mb-4 overflow-hidden">
            <motion.div
              className="h-full bg-purple-400 rounded-full"
              style={{ width: `${validationProgress}%` }}
              transition={{ duration: 0.05 }}
            />
          </div>

          <button
            onClick={() => {
              if (currentTask?.hasIntensity) {
                setPhase('intensity');
              } else {
                setPhase('intervention');
              }
            }}
            className="text-sm text-gray-400 hover:text-gray-600 transition-colors"
          >
            Continuar →
          </button>
        </div>
      </motion.div>
    );
  };

  const renderIntensity = () => (
    <motion.div
      key="intensity"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="bg-white rounded-3xl shadow-xl p-6"
    >
      <h2 className="text-2xl font-bold text-gray-800 mb-4 text-center">
        ¿Qué nivel te parece manejable hoy?
      </h2>

      <IntensitySelector
        selected={selectedIntensity}
        onSelect={handleIntensitySelect}
        taskName={currentTask?.title}
        intensityTimes={currentTask?.intensityTimes}
      />

      <Button
        onClick={() => setPhase('intervention')}
        className="w-full mt-6"
      >
        Continuar
      </Button>
    </motion.div>
  );

  const renderIntervention = () => {
    switch (selectedBarrier) {
      case 'dont_know_first':
        return (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="text-center mb-6">
              <p className="text-lg text-gray-600">
                Voy a <span className="font-bold text-primary-600">decidir por ti</span> para ahorrar energía:
              </p>

              {currentTask && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-xl text-gray-800 my-6"
                >
                  "{currentTask.title}"
                </motion.p>
              )}

              <p className="text-sm text-gray-500 italic mb-6">
                A veces lo mejor es simplemente EMPEZAR con cualquier cosa
              </p>

              {currentTask && (
                <div className="bg-white rounded-xl p-4 mb-4 shadow-sm border-2 border-purple-100 text-left">
                  <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">
                    Por qué esta tarea (TCC):
                  </p>
                  <p className="text-sm text-gray-700 font-medium">
                    {currentTask.tccReason}
                  </p>
                </div>
              )}

              {/* Preview de pasos si existen */}
              {taskSteps.length > 0 && (
                <div className="bg-white rounded-xl p-4 mb-4 shadow-sm border-2 border-gray-100 text-left">
                  <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">
                    Pasos a seguir:
                  </p>
                  <ul className="space-y-1">
                    {taskSteps.map((step, i) => (
                      <li key={step.id} className="text-sm text-gray-600">
                        {i + 1}. {step.description}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex flex-col gap-3">
                <Button
                  onClick={handleStartTimer}
                  className="w-full"
                >
                  <Timer className="w-4 h-4 mr-2" />
                  Vale, voy ({currentTask?.hasIntensity
                    ? currentTask.intensityTimes?.[selectedIntensity]
                    : currentTask?.durationMinutes} min)
                </Button>
                <Button variant="outline" onClick={handleGetNewTask} className="w-full">
                  <Shuffle className="w-4 h-4 mr-2" />
                  Dame otra
                </Button>
              </div>
            </div>
          </motion.div>
        );

      case 'no_energy':
        return (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="text-center mb-6">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring' }}
                className="text-5xl mb-4"
              >
                😌
              </motion.div>
              <p className="text-lg text-gray-600">
                ¿Qué tal si hacemos algo que <br />
                <span className="font-bold text-primary-600">NO requiera moverte mucho</span>?
              </p>
            </div>

            <div className="space-y-3 mb-6">
              {sofaTasks.map((task, index) => (
                <motion.button
                  key={task.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + index * 0.08 }}
                  whileHover={{ x: 5 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleSelectSofaTask(task)}
                  className="w-full bg-white rounded-xl p-4 shadow-sm border-2 border-gray-200
                           hover:border-purple-300 transition-all flex items-center gap-4"
                >
                  <span className="text-2xl">{task.icon}</span>
                  <div className="text-left flex-1">
                    <p className="font-medium text-gray-800">{task.title}</p>
                    <p className="text-sm text-gray-500">{task.desc}</p>
                  </div>
                  <span className="text-xs text-gray-400">{task.durationMinutes} min</span>
                </motion.button>
              ))}
            </div>

            <div className="bg-sage-50 rounded-xl p-4 flex items-start gap-3">
              <Sofa className="w-5 h-5 text-sage-600 mt-0.5" />
              <p className="text-sm text-sage-700">
                <strong>Avanzar ≠ esfuerzo físico.</strong> Planificar desde el sofá también cuenta.
              </p>
            </div>
          </motion.div>
        );

      case 'not_perfect_time':
        return (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <div className="bg-white rounded-3xl shadow-xl p-6 mb-6">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring' }}
                className="text-5xl mb-4"
              >
                🙃
              </motion.div>

              <h2 className="text-2xl font-bold text-gray-800 mb-4">
                Aquí hay un secreto:
              </h2>

              <p className="text-xl text-gray-600 mb-6">
                El momento perfecto <span className="font-bold text-purple-600">no existe</span>
              </p>

              <div className="bg-purple-50 rounded-xl p-4 mb-4">
                <p className="text-gray-700">
                  Pero... ¿qué pasaría si haces <strong>SOLO la primera parte</strong> ahora?
                </p>
                <p className="text-sm text-gray-500 mt-2">
                  No tienes que terminar, solo empezar.
                </p>
              </div>

              {currentTask && (
                <div className="bg-white border-2 border-purple-200 rounded-xl p-4 mb-4 text-left">
                  <p className="text-sm text-gray-800 font-medium mb-1">Tu tarea imperfecta:</p>
                  <p className="text-lg text-gray-700">"{currentTask.title}"</p>
                  <p className="text-xs text-purple-600 mt-2">{currentTask.tccReason}</p>
                </div>
              )}

              {taskSteps.length > 0 && (
                <div className="bg-gray-50 rounded-xl p-4 mb-4 text-left">
                  <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">Pasos:</p>
                  <ul className="space-y-1">
                    {taskSteps.map((step, i) => (
                      <li key={step.id} className="text-sm text-gray-600">
                        {i + 1}. {step.description}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <Button onClick={handleStartTimer} className="w-full">
                <Timer className="w-4 h-4 mr-2" />
                Ok, solo empiezo ({currentTask?.hasIntensity
                  ? currentTask.intensityTimes?.[selectedIntensity]
                  : currentTask?.durationMinutes} min)
              </Button>
            </div>

            <div className="flex items-start gap-3 text-left">
              <Lightbulb className="w-5 h-5 text-yellow-500 mt-0.5" />
              <p className="text-sm text-gray-600">
                <strong>Dato TCC:</strong> La motivación suele venir DESPUÉS de empezar, no antes.
              </p>
            </div>
          </motion.div>
        );

      case 'too_much':
        return (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <div className="bg-white rounded-3xl shadow-xl p-6 mb-6">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring' }}
                className="text-5xl mb-4"
              >
                🧩
              </motion.div>

              <h2 className="text-2xl font-bold text-gray-800 mb-4">
                Vamos a hacerlo diminuto
              </h2>

              <p className="text-lg text-gray-600 mb-6">
                No pienses en "ordenar la casa".<br />
                Piensa en <span className="font-bold text-purple-600">una sola acción</span>.
              </p>

              <div className="bg-purple-50 rounded-xl p-4 mb-4">
                <p className="text-gray-700 font-medium mb-2">
                  Tu única misión ahora:
                </p>
                <p className="text-xl text-gray-800">
                  "{currentTask?.title || 'Coge una cosa y ponla en su sitio'}"
                </p>
                <p className="text-sm text-gray-500 mt-2">
                  Eso es todo. Literalmente.
                </p>
              </div>

              {currentTask && (
                <p className="text-xs text-purple-600 mb-4">{currentTask.tccReason}</p>
              )}

              {taskSteps.length > 0 && (
                <div className="bg-gray-50 rounded-xl p-4 mb-4 text-left">
                  <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">Mini-pasos:</p>
                  <ul className="space-y-1">
                    {taskSteps.map((step, i) => (
                      <li key={step.id} className="text-sm text-gray-600">
                        {i + 1}. {step.description}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex flex-col gap-3">
                <Button
                  onClick={handleStartTimer}
                  className="w-full"
                >
                  <Timer className="w-4 h-4 mr-2" />
                  Puedo hacer eso ({currentTask?.durationMinutes || 1} min)
                </Button>
                <Button
                  variant="outline"
                  onClick={handleGetNewTask}
                  className="w-full"
                >
                  <Shuffle className="w-4 h-4 mr-2" />
                  Dame algo diferente
                </Button>
              </div>
            </div>
          </motion.div>
        );

      case 'anxiety':
        return (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <div className="bg-white rounded-3xl shadow-xl p-6 mb-6">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring' }}
                className="text-5xl mb-4"
              >
                💜
              </motion.div>

              <h2 className="text-2xl font-bold text-gray-800 mb-4">
                Primero, respira
              </h2>

              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ repeat: 3, duration: 4 }}
                className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-purple-200 to-primary-200 flex items-center justify-center"
              >
                <span className="text-4xl">🌬️</span>
              </motion.div>

              <div className="bg-purple-50 rounded-xl p-4 mb-4">
                <p className="text-gray-700">
                  No tienes que hacer nada perfecto.<br />
                  <strong>La exposición gradual reduce la ansiedad.</strong>
                </p>
              </div>

              {currentTask && (
                <div className="bg-white border-2 border-purple-200 rounded-xl p-4 mb-4 text-left">
                  <p className="text-sm text-gray-800 font-medium mb-1">Tu micro-exposición:</p>
                  <p className="text-lg text-gray-700">"{currentTask.title}"</p>
                  <p className="text-xs text-purple-600 mt-2">{currentTask.tccReason}</p>
                </div>
              )}

              {taskSteps.length > 0 && (
                <div className="bg-gray-50 rounded-xl p-4 mb-4 text-left">
                  <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">Pasos suaves:</p>
                  <ul className="space-y-1">
                    {taskSteps.map((step, i) => (
                      <li key={step.id} className="text-sm text-gray-600">
                        {i + 1}. {step.description}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex flex-col gap-3">
                <Button onClick={handleStartTimer} className="w-full">
                  <Timer className="w-4 h-4 mr-2" />
                  Dame algo muy pequeño ({currentTask?.durationMinutes || 1} min)
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setPhase('closure')}
                  className="w-full"
                >
                  Mejor lo dejo para después
                </Button>
              </div>
            </div>

            <p className="text-sm text-gray-500">
              Está bien dejarlo. Cuidar tu bienestar también es importante.
            </p>
          </motion.div>
        );

      default:
        return null;
    }
  };

  const renderTimer = () => (
    <motion.div
      key="timer"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="text-center"
    >
      <div className="bg-white rounded-3xl shadow-xl p-8 mb-6">
        <p className="text-gray-600 mb-4">Estás haciéndolo...</p>

        <motion.div
          animate={{ scale: [1, 1.02, 1] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="relative w-48 h-48 mx-auto mb-6"
        >
          <svg className="w-full h-full transform -rotate-90">
            <circle
              cx="96"
              cy="96"
              r="88"
              stroke="#e2e8f0"
              strokeWidth="8"
              fill="none"
            />
            <motion.circle
              cx="96"
              cy="96"
              r="88"
              stroke="#8b5cf6"
              strokeWidth="8"
              fill="none"
              strokeLinecap="round"
              initial={{ pathLength: 1 }}
              animate={{ pathLength: timeLeft / ((currentTask?.durationMinutes || 2) * 60) }}
              transition={{ duration: 0.5 }}
              style={{
                strokeDasharray: '553',
                strokeDashoffset: 0,
              }}
            />
          </svg>

          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-5xl font-bold text-gray-800">
              {formatTime(timeLeft)}
            </span>
          </div>
        </motion.div>

        <p className="text-lg text-gray-700 mb-6">
          {isSmaller && currentTask ? currentTask.smallerTitle : currentTask?.title}
        </p>

        {/* Task Steps durante el timer */}
        {taskSteps.length > 0 && (
          <div className="bg-gray-50 rounded-xl p-4 mb-6 text-left">
            <TaskSteps
              steps={taskSteps}
              onToggleStep={toggleStep}
            />
          </div>
        )}

        <div className="flex flex-col gap-3">
          <Button
            onClick={handleDone}
            disabled={taskSteps.length > 0 && !allStepsCompleted}
            className="w-full"
          >
            <Check className="w-4 h-4 mr-2" />
            {taskSteps.length > 0 && !allStepsCompleted
              ? 'Completa los pasos primero'
              : '¡Ya terminé!'}
          </Button>

          {!isSmaller && (
            <Button
              variant="outline"
              onClick={handleMakeSmaller}
              className="w-full"
            >
              <ChevronDown className="w-4 h-4 mr-2" />
              Necesito algo más pequeño
            </Button>
          )}
        </div>
      </div>
    </motion.div>
  );

  const renderFeedback = () => (
    <motion.div
      key="feedback"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="text-center"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', delay: 0.1 }}
        className="text-7xl mb-6"
      >
        ✨
      </motion.div>

      <h1 className="text-3xl font-bold text-gray-800 mb-2">
        ¡Lo hiciste!
      </h1>
      <p className="text-lg text-gray-600 mb-8">
        Empezar era lo difícil. ¿Cómo te sientes ahora?
      </p>

      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { feeling: 'better' as PostTaskFeeling, emoji: '😊', label: 'Mejor' },
          { feeling: 'same' as PostTaskFeeling, emoji: '😐', label: 'Igual' },
          { feeling: 'worse' as PostTaskFeeling, emoji: '😔', label: 'Peor' },
        ].map((option) => (
          <motion.button
            key={option.feeling}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => handleFeelingSelect(option.feeling)}
            className="bg-white rounded-2xl p-4 shadow-md border-2 border-transparent hover:border-purple-300 transition-colors"
          >
            <span className="text-4xl block mb-2">{option.emoji}</span>
            <span className="text-gray-700 font-medium">{option.label}</span>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );

  const renderContinue = () => (
    <motion.div
      key="continue"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="text-center"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', delay: 0.1 }}
        className="text-6xl mb-6"
      >
        {feeling === 'better' ? '🌟' : feeling === 'same' ? '💪' : '💜'}
      </motion.div>

      <h2 className="text-2xl font-bold text-gray-800 mb-2">
        {feeling === 'better'
          ? '¡Genial! Ya venciste la barrera de empezar.'
          : feeling === 'same'
          ? 'A veces toma tiempo. Pero ya empezaste.'
          : 'Está bien. Lo importante es que lo intentaste.'
        }
      </h2>
      <p className="text-lg text-gray-600 mb-8">
        ¿Quieres hacer otra tarea rápida?
      </p>

      <div className="flex flex-col gap-3">
        <Button
          onClick={() => handleContinue(true)}
          className="w-full text-lg py-4"
        >
          Sí, dame otra
        </Button>
        <Button
          variant="outline"
          onClick={() => handleContinue(false)}
          className="w-full"
        >
          No, suficiente por hoy
        </Button>
      </div>

      {feeling === 'better' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-6 bg-purple-50 rounded-xl p-4"
        >
          <p className="text-sm text-purple-700">
            💡 <strong>Dato:</strong> Una vez que empiezas, el cerebro tiende a querer terminar.
            Se llama "efecto Zeigarnik".
          </p>
        </motion.div>
      )}
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-primary-50 p-4">
      <div className="max-w-lg mx-auto">
        {/* Back Button */}
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => {
            if (phase === 'barrier') {
              navigate('/mi-casa');
            } else if (phase === 'timer') {
              setTimerActive(false);
              setPhase('intervention');
            } else if (phase === 'validation') {
              setValidationProgress(0);
              setPhase('barrier');
            } else if (phase === 'intensity') {
              setPhase('validation');
            } else {
              setPhase('barrier');
            }
          }}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-6 mt-4"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Volver</span>
        </motion.button>

        <AnimatePresence mode="wait">
          {/* PHASE: Barrier Selection */}
          {phase === 'barrier' && (
            <motion.div
              key="barrier"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="text-center mb-8">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', delay: 0.1 }}
                  className="text-6xl mb-4"
                >
                  😓
                </motion.div>
                <h1 className="text-2xl font-bold text-gray-800 mb-2">
                  ¿Qué te está frenando?
                </h1>
                <p className="text-lg text-gray-600">
                  Identificar la barrera nos ayuda a superarla
                </p>
              </div>

              <div className="space-y-3">
                {barrierOptions.map((option, index) => (
                  <motion.button
                    key={option.barrier}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 + index * 0.08 }}
                    whileHover={{ x: 5 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleBarrierSelect(option.barrier)}
                    className="w-full bg-white rounded-xl p-4 shadow-sm border-2 border-gray-200
                             hover:border-purple-400 transition-all flex items-center gap-4"
                  >
                    <span className="text-3xl">{option.icon}</span>
                    <span className="text-lg font-medium text-gray-700">{option.title}</span>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {/* PHASE: Validation */}
          {phase === 'validation' && renderValidation()}

          {/* PHASE: Intensity Selector */}
          {phase === 'intensity' && renderIntensity()}

          {/* PHASE: Intervention */}
          {phase === 'intervention' && (
            <motion.div
              key="intervention"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              {renderIntervention()}
            </motion.div>
          )}

          {/* PHASE: Timer */}
          {phase === 'timer' && renderTimer()}

          {/* PHASE: Feedback */}
          {phase === 'feedback' && renderFeedback()}

          {/* PHASE: Continue */}
          {phase === 'continue' && renderContinue()}

          {/* PHASE: Closure */}
          {phase === 'closure' && (
            <SessionClosure onHome={() => navigate('/mi-casa')} />
          )}
        </AnimatePresence>

        {/* Task Completion Modal */}
        {phase === 'completion' && (
          <TaskCompletionModal
            isOpen={true}
            task={mockTask}
            actualMinutes={Math.ceil(elapsedTime / 60)}
            moodBefore={moodBefore}
            moodAfter={moodAfter}
            onClose={handleCompletionClose}
          />
        )}
      </div>
    </div>
  );
};
