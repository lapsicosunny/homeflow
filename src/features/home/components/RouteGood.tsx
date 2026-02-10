import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Star, Trophy, ChevronDown } from 'lucide-react';
import { Button } from '../../../shared/components/Button';
import { SessionClosure } from './SessionClosure';
import { IntensitySelector, IntensityLevel } from '../../tasks/components/IntensitySelector';
import { TaskSteps } from '../../tasks/components/TaskSteps';
import { TaskCompletionModal } from '../../tasks/components/TaskCompletionModal';
import { Task } from '../../../db/database';
import { MoodLevel } from '../../../shared/types/emotions';
import type { PostTaskFeeling } from '../types';

// Ventajas/factores positivos cuando el usuario se siente bien
type PositiveFactor =
  | 'extra_energy'          // Tengo energía extra
  | 'mental_clarity'        // Mi mente está clara
  | 'motivated'             // Estoy motivado/a
  | 'time_available'        // Tengo tiempo disponible
  | 'accomplished_something'; // Ya logré algo hoy

interface AdvantageOption {
  factor: PositiveFactor;
  icon: string;
  title: string;
}

const advantageOptions: AdvantageOption[] = [
  { factor: 'extra_energy', icon: '⚡', title: 'Tengo energía extra hoy' },
  { factor: 'mental_clarity', icon: '🧠', title: 'Mi mente está clara y enfocada' },
  { factor: 'motivated', icon: '🔥', title: 'Estoy motivado/a y con ganas' },
  { factor: 'time_available', icon: '⏰', title: 'Tengo más tiempo del usual' },
  { factor: 'accomplished_something', icon: '✅', title: 'Ya logré algo importante hoy' },
];

// Mensajes de validación emocional según TCC - personalizados por factor
const VALIDATION_MESSAGES: Record<PositiveFactor, { emoji: string; message: string; tccNote: string }> = {
  extra_energy: {
    emoji: '⚡',
    message: '¡Tu cuerpo tiene recursos extra! Esto es una ventana de oportunidad.',
    tccNote: 'Según TCC, cuando tienes energía extra, es el momento perfecto para tareas que requieren esfuerzo físico sostenido.'
  },
  mental_clarity: {
    emoji: '🧠',
    message: '¡Tu función ejecutiva está óptima! Aprovéchala.',
    tccNote: 'Según TCC, la claridad mental es ideal para tareas que requieren planificación, decisiones o aprendizaje.'
  },
  motivated: {
    emoji: '🔥',
    message: 'La motivación intrínseca es oro puro. ¡Canalízala!',
    tccNote: 'Según TCC, la motivación reduce la resistencia inicial. Úsala para atacar tareas postergadas o proyectos importantes.'
  },
  time_available: {
    emoji: '⏰',
    message: 'Sin presión de tiempo puedes hacer las cosas bien.',
    tccNote: 'Según TCC, sin presión temporal puedes abordar proyectos más largos o tareas que requieren concentración sostenida.'
  },
  accomplished_something: {
    emoji: '✅',
    message: '¡El momentum de logro activa tu sistema de recompensa!',
    tccNote: 'Según TCC, cada éxito libera dopamina que hace el siguiente más fácil. Tu cerebro está en modo victoria.'
  }
};

// Paso de tarea
interface TaskStep {
  id: string;
  description: string;
  completed: boolean;
}

// Tareas específicas según factor (TCC-informed)
interface ProductiveTask {
  id: string;
  title: string;
  smallerTitle: string;
  durationMinutes: number;
  tccReason: string;
  difficulty: string;
  hasIntensity?: boolean;
  intensityTimes?: { basic: number; standard: number; deep: number };
  steps?: { id: string; description: string }[];
}

const TASKS_BY_FACTOR: Record<PositiveFactor, ProductiveTask[]> = {
  extra_energy: [
    {
      id: 'ee-1',
      title: 'Limpia a fondo UNA habitación completa',
      smallerTitle: 'Limpia la mitad de la habitación',
      durationMinutes: 35,
      tccReason: 'Tu energía física te permite completar ciclos largos de limpieza',
      difficulty: 'media',
      hasIntensity: true,
      intensityTimes: { basic: 20, standard: 35, deep: 50 },
      steps: [
        { id: 's1', description: 'Recoge todo lo que esté fuera de lugar' },
        { id: 's2', description: 'Limpia el polvo de todas las superficies' },
        { id: 's3', description: 'Limpia espejos y cristales' },
        { id: 's4', description: 'Aspira o barre el suelo' },
        { id: 's5', description: 'Friega el suelo' },
      ]
    },
    {
      id: 'ee-2',
      title: 'Reorganiza un armario o estantería',
      smallerTitle: 'Reorganiza solo un estante',
      durationMinutes: 40,
      tccReason: 'Tareas de organización requieren movimiento constante',
      difficulty: 'media-alta',
      hasIntensity: true,
      intensityTimes: { basic: 20, standard: 40, deep: 60 },
      steps: [
        { id: 's1', description: 'Vacía completamente el espacio' },
        { id: 's2', description: 'Limpia el interior' },
        { id: 's3', description: 'Clasifica: guardar, donar, tirar' },
        { id: 's4', description: 'Reorganiza por categorías o frecuencia de uso' },
        { id: 's5', description: 'Coloca todo de vuelta ordenadamente' },
      ]
    },
    {
      id: 'ee-3',
      title: 'Lava todas las ventanas de la casa',
      smallerTitle: 'Lava las ventanas de una habitación',
      durationMinutes: 30,
      tccReason: 'Tarea física repetitiva perfecta para energía extra',
      difficulty: 'media',
      steps: [
        { id: 's1', description: 'Prepara los materiales de limpieza' },
        { id: 's2', description: 'Limpia los marcos y alféizares' },
        { id: 's3', description: 'Aplica limpiador a los cristales' },
        { id: 's4', description: 'Seca con movimientos en zigzag' },
      ]
    },
  ],
  mental_clarity: [
    {
      id: 'mc-1',
      title: 'Planifica las comidas de toda la semana',
      smallerTitle: 'Planifica solo los próximos 3 días',
      durationMinutes: 25,
      tccReason: 'Requiere memoria de trabajo y toma de decisiones múltiples',
      difficulty: 'media',
      steps: [
        { id: 's1', description: 'Revisa qué tienes en la nevera/despensa' },
        { id: 's2', description: 'Decide los platos principales de cada día' },
        { id: 's3', description: 'Haz la lista de compras necesarias' },
        { id: 's4', description: 'Organiza la lista por secciones del supermercado' },
      ]
    },
    {
      id: 'mc-2',
      title: 'Revisa y organiza todos tus papeles/facturas',
      smallerTitle: 'Organiza solo un tipo de documentos',
      durationMinutes: 35,
      tccReason: 'Necesitas claridad mental para categorizar y decidir',
      difficulty: 'media-alta',
      hasIntensity: true,
      intensityTimes: { basic: 15, standard: 35, deep: 50 },
      steps: [
        { id: 's1', description: 'Reúne todos los papeles pendientes' },
        { id: 's2', description: 'Clasifica: urgente, archivo, basura' },
        { id: 's3', description: 'Procesa los urgentes primero' },
        { id: 's4', description: 'Archiva los que deben guardarse' },
        { id: 's5', description: 'Descarta los innecesarios' },
      ]
    },
    {
      id: 'mc-3',
      title: 'Crea un sistema de organización para algo que te molesta',
      smallerTitle: 'Diseña el sistema (sin implementar aún)',
      durationMinutes: 25,
      tccReason: 'Diseñar sistemas requiere tu función ejecutiva al máximo',
      difficulty: 'alta',
      steps: [
        { id: 's1', description: 'Identifica el problema específico' },
        { id: 's2', description: 'Investiga posibles soluciones' },
        { id: 's3', description: 'Diseña tu sistema personalizado' },
        { id: 's4', description: 'Define los pasos de implementación' },
      ]
    },
  ],
  motivated: [
    {
      id: 'mo-1',
      title: 'Ataca esa tarea que llevas postergando semanas',
      smallerTitle: 'Haz solo los primeros 15 minutos de esa tarea',
      durationMinutes: 30,
      tccReason: 'La motivación reduce la resistencia inicial. ¡Aprovéchala!',
      difficulty: 'alta',
      hasIntensity: true,
      intensityTimes: { basic: 15, standard: 30, deep: 45 },
      steps: [
        { id: 's1', description: 'Identifica la tarea postergada más importante' },
        { id: 's2', description: 'Define el primer paso concreto' },
        { id: 's3', description: 'Ejecuta sin pensar demasiado' },
        { id: 's4', description: 'Continúa con el momentum' },
      ]
    },
    {
      id: 'mo-2',
      title: 'Haz una limpieza profunda del área más descuidada',
      smallerTitle: 'Limpia solo la parte más visible',
      durationMinutes: 40,
      tccReason: 'Tu motivación te ayudará a mantener el esfuerzo sostenido',
      difficulty: 'media-alta',
      hasIntensity: true,
      intensityTimes: { basic: 20, standard: 40, deep: 60 },
      steps: [
        { id: 's1', description: 'Identifica el área más descuidada' },
        { id: 's2', description: 'Despeja completamente el espacio' },
        { id: 's3', description: 'Limpia a fondo cada superficie' },
        { id: 's4', description: 'Reorganiza el contenido' },
        { id: 's5', description: 'Añade los toques finales' },
      ]
    },
    {
      id: 'mo-3',
      title: 'Organiza TODA tu ropa: revisar, doblar, donar',
      smallerTitle: 'Organiza solo un tipo de prenda',
      durationMinutes: 45,
      tccReason: 'Proyecto grande que necesita motivación para completarse',
      difficulty: 'alta',
      hasIntensity: true,
      intensityTimes: { basic: 20, standard: 45, deep: 70 },
      steps: [
        { id: 's1', description: 'Saca toda la ropa del armario' },
        { id: 's2', description: 'Clasifica: guardar, donar, tirar' },
        { id: 's3', description: 'Dobla y organiza lo que guardas' },
        { id: 's4', description: 'Empaqueta lo de donar' },
        { id: 's5', description: 'Coloca todo ordenadamente' },
      ]
    },
  ],
  time_available: [
    {
      id: 'ta-1',
      title: 'Limpia y organiza la cocina completamente',
      smallerTitle: 'Limpia encimeras y electrodomésticos visibles',
      durationMinutes: 50,
      tccReason: 'Sin presión de tiempo puedes hacer el trabajo completo',
      difficulty: 'media-alta',
      hasIntensity: true,
      intensityTimes: { basic: 25, standard: 50, deep: 75 },
      steps: [
        { id: 's1', description: 'Despeja todas las superficies' },
        { id: 's2', description: 'Limpia electrodomésticos por dentro y fuera' },
        { id: 's3', description: 'Friega fregadero y encimeras' },
        { id: 's4', description: 'Organiza los armarios y cajones' },
        { id: 's5', description: 'Barre y friega el suelo' },
      ]
    },
    {
      id: 'ta-2',
      title: 'Reorganiza TODO un espacio (habitación, oficina)',
      smallerTitle: 'Reorganiza solo una zona del espacio',
      durationMinutes: 60,
      tccReason: 'Los proyectos largos necesitan tiempo ininterrumpido',
      difficulty: 'alta',
      hasIntensity: true,
      intensityTimes: { basic: 30, standard: 60, deep: 90 },
      steps: [
        { id: 's1', description: 'Visualiza el resultado final' },
        { id: 's2', description: 'Vacía completamente el espacio' },
        { id: 's3', description: 'Limpia todas las superficies' },
        { id: 's4', description: 'Reorganiza según tu nuevo plan' },
        { id: 's5', description: 'Añade elementos decorativos' },
      ]
    },
    {
      id: 'ta-3',
      title: 'Haz deep cleaning del baño (esquinas, juntas, todo)',
      smallerTitle: 'Limpia a fondo solo ducha/bañera y lavabo',
      durationMinutes: 40,
      tccReason: 'Limpieza profunda necesita tiempo para hacerse bien',
      difficulty: 'media',
      steps: [
        { id: 's1', description: 'Aplica limpiador en todas las superficies' },
        { id: 's2', description: 'Deja actuar mientras limpias el inodoro' },
        { id: 's3', description: 'Friega azulejos y juntas' },
        { id: 's4', description: 'Limpia ducha/bañera a fondo' },
        { id: 's5', description: 'Friega el suelo' },
      ]
    },
  ],
  accomplished_something: [
    {
      id: 'as-1',
      title: 'Continúa con otro logro: dobla TODA la ropa pendiente',
      smallerTitle: 'Dobla solo una carga de ropa',
      durationMinutes: 25,
      tccReason: 'El momentum de éxito reduce la resistencia a empezar',
      difficulty: 'media',
      steps: [
        { id: 's1', description: 'Reúne toda la ropa limpia pendiente' },
        { id: 's2', description: 'Dobla por categorías' },
        { id: 's3', description: 'Guarda cada prenda en su lugar' },
      ]
    },
    {
      id: 'as-2',
      title: 'Encadena éxitos: organiza otro espacio de la casa',
      smallerTitle: 'Organiza solo un rincón o superficie',
      durationMinutes: 30,
      tccReason: 'Cada logro activa dopamina que facilita el siguiente',
      difficulty: 'media',
      hasIntensity: true,
      intensityTimes: { basic: 15, standard: 30, deep: 45 },
      steps: [
        { id: 's1', description: 'Elige el siguiente espacio a organizar' },
        { id: 's2', description: 'Despeja el área' },
        { id: 's3', description: 'Limpia la superficie' },
        { id: 's4', description: 'Reorganiza el contenido' },
      ]
    },
    {
      id: 'as-3',
      title: 'Completa un proyecto que dejaste a medias',
      smallerTitle: 'Avanza significativamente en ese proyecto',
      durationMinutes: 35,
      tccReason: 'Tu sistema de recompensa está activado, úsalo para terminar cosas',
      difficulty: 'media-alta',
      hasIntensity: true,
      intensityTimes: { basic: 15, standard: 35, deep: 50 },
      steps: [
        { id: 's1', description: 'Identifica el proyecto a medias más importante' },
        { id: 's2', description: 'Revisa dónde lo dejaste' },
        { id: 's3', description: 'Continúa desde ese punto' },
        { id: 's4', description: 'Intenta completarlo o avanzar significativamente' },
      ]
    },
  ],
};

type Phase = 'advantage' | 'validation' | 'intensity' | 'intervention' | 'timer' | 'feedback' | 'continue' | 'closure' | 'completion';

export const RouteGood: React.FC = () => {
  const navigate = useNavigate();
  const [phase, setPhase] = useState<Phase>('advantage');
  const [selectedFactor, setSelectedFactor] = useState<PositiveFactor | null>(null);
  const [validationProgress, setValidationProgress] = useState(0);

  // Task state
  const [currentTask, setCurrentTask] = useState<ProductiveTask | null>(null);
  const [isSmaller, setIsSmaller] = useState(false);
  const [selectedIntensity, setSelectedIntensity] = useState<IntensityLevel>('standard');
  const [taskSteps, setTaskSteps] = useState<TaskStep[]>([]);

  // Timer state
  const [timeLeft, setTimeLeft] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [initialTime, setInitialTime] = useState(0);

  // Mood tracking for completion modal
  const [moodBefore, setMoodBefore] = useState<MoodLevel>(4); // Starts higher since they feel "good"
  const [moodAfter, setMoodAfter] = useState<MoodLevel>(4);

  // Feedback state
  const [feeling, setFeeling] = useState<PostTaskFeeling | null>(null);

  // Obtener tarea según factor
  const getTaskForFactor = (factor: PositiveFactor): ProductiveTask => {
    const tasks = TASKS_BY_FACTOR[factor];
    return tasks[Math.floor(Math.random() * tasks.length)];
  };

  const handleFactorSelect = (factor: PositiveFactor) => {
    setSelectedFactor(factor);
    const task = getTaskForFactor(factor);
    setCurrentTask(task);

    // Initialize steps if task has them
    if (task.steps) {
      setTaskSteps(task.steps.map(s => ({ ...s, completed: false })));
    } else {
      setTaskSteps([]);
    }

    setTimeLeft(task.durationMinutes * 60);
    setInitialTime(task.durationMinutes * 60);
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
            // Si la tarea tiene intensidad, ir a selección de intensidad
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
      const newTime = currentTask.intensityTimes[intensity] * 60;
      setTimeLeft(newTime);
      setInitialTime(newTime);
    }
  };

  const handleIntensityContinue = () => {
    setPhase('intervention');
  };

  const handleGetNewTask = () => {
    if (selectedFactor) {
      const task = getTaskForFactor(selectedFactor);
      setCurrentTask(task);

      // Initialize steps if task has them
      if (task.steps) {
        setTaskSteps(task.steps.map(s => ({ ...s, completed: false })));
      } else {
        setTaskSteps([]);
      }

      if (task.hasIntensity && task.intensityTimes) {
        const newTime = task.intensityTimes[selectedIntensity] * 60;
        setTimeLeft(newTime);
        setInitialTime(newTime);
      } else {
        setTimeLeft(task.durationMinutes * 60);
        setInitialTime(task.durationMinutes * 60);
      }
    }
  };

  const handleStartTimer = () => {
    if (!currentTask && selectedFactor) {
      const task = getTaskForFactor(selectedFactor);
      setCurrentTask(task);

      if (task.steps) {
        setTaskSteps(task.steps.map(s => ({ ...s, completed: false })));
      }

      if (task.hasIntensity && task.intensityTimes) {
        const newTime = task.intensityTimes[selectedIntensity] * 60;
        setTimeLeft(newTime);
        setInitialTime(newTime);
      } else {
        setTimeLeft(task.durationMinutes * 60);
        setInitialTime(task.durationMinutes * 60);
      }
    }
    setElapsedTime(0);
    setPhase('timer');
    setTimerActive(true);
  };

  const handleMakeSmaller = () => {
    setIsSmaller(true);
    if (currentTask) {
      const newTime = Math.max(300, Math.floor(timeLeft / 2)); // Mitad del tiempo restante, mínimo 5 min
      setTimeLeft(newTime);
    }
  };

  const handleToggleStep = (stepId: string) => {
    setTaskSteps(prev => prev.map(step =>
      step.id === stepId ? { ...step, completed: !step.completed } : step
    ));
  };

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

  const feelingToMood = (feeling: PostTaskFeeling): MoodLevel => {
    switch (feeling) {
      case 'better': return 5;
      case 'same': return 4;
      case 'worse': return 3;
      default: return 4;
    }
  };

  const handleFeelingSelect = (selectedFeeling: PostTaskFeeling) => {
    setFeeling(selectedFeeling);
    setMoodAfter(feelingToMood(selectedFeeling));
    setPhase('continue');
  };

  const handleContinue = (wantMore: boolean) => {
    if (wantMore && selectedFactor) {
      const task = getTaskForFactor(selectedFactor);
      setCurrentTask(task);

      if (task.steps) {
        setTaskSteps(task.steps.map(s => ({ ...s, completed: false })));
      } else {
        setTaskSteps([]);
      }

      if (task.hasIntensity && task.intensityTimes) {
        const newTime = task.intensityTimes[selectedIntensity] * 60;
        setTimeLeft(newTime);
        setInitialTime(newTime);
      } else {
        setTimeLeft(task.durationMinutes * 60);
        setInitialTime(task.durationMinutes * 60);
      }

      setIsSmaller(false);
      setElapsedTime(0);
      setPhase('timer');
      setTimerActive(true);
    } else {
      // Show completion modal before closure
      setPhase('completion');
    }
  };

  const allStepsCompleted = taskSteps.length === 0 || taskSteps.every(s => s.completed);

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'media': return 'bg-yellow-100 text-yellow-700';
      case 'media-alta': return 'bg-orange-100 text-orange-700';
      case 'alta': return 'bg-red-100 text-red-700';
      default: return 'bg-green-100 text-green-700';
    }
  };

  // Create a Task object for the completion modal
  const taskForModal: Task = currentTask ? {
    id: currentTask.id,
    category: 'cleaning',
    title: isSmaller ? currentTask.smallerTitle : currentTask.title,
    description: currentTask.tccReason,
    estimatedMinutes: currentTask.durationMinutes,
    effortLevel: currentTask.difficulty === 'alta' ? 'high' : currentTask.difficulty === 'media-alta' ? 'medium' : 'low',
    impactLevel: 'high',
    isMicroTask: false,
    requiresDecisions: true,
    requiresMovement: true,
  } : {
    id: 'default',
    category: 'cleaning',
    title: 'Tarea completada',
    description: '',
    estimatedMinutes: 30,
    effortLevel: 'medium',
    impactLevel: 'high',
    isMicroTask: false,
    requiresDecisions: false,
    requiresMovement: true,
  };

  // Renderizar validación emocional
  const renderValidation = () => {
    if (!selectedFactor) return null;
    const validation = VALIDATION_MESSAGES[selectedFactor];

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
            className="bg-yellow-50 rounded-xl p-4 mb-6 text-left"
          >
            <p className="text-sm text-yellow-700">
              <strong>💡 TCC:</strong> {validation.tccNote}
            </p>
          </motion.div>

          <div className="w-full bg-gray-100 rounded-full h-1.5 mb-4 overflow-hidden">
            <motion.div
              className="h-full bg-yellow-400 rounded-full"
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
    >
      <div className="text-center mb-6">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring' }}
          className="text-5xl mb-4"
        >
          🎯
        </motion.div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          Elige tu intensidad
        </h2>
        <p className="text-gray-600">
          {currentTask?.title}
        </p>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-lg mb-6">
        <IntensitySelector
          selected={selectedIntensity}
          onSelect={handleIntensitySelect}
          taskName={currentTask?.title}
          intensityTimes={currentTask?.intensityTimes}
        />
      </div>

      <Button onClick={handleIntensityContinue} className="w-full">
        Continuar
      </Button>
    </motion.div>
  );

  const renderIntervention = () => (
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
          🚀
        </motion.div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          Tu tarea productiva
        </h2>
        <p className="text-gray-600">
          Aprovecha tu buen estado para lograr algo significativo
        </p>
      </div>

      {currentTask && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-gradient-to-br from-yellow-400 to-orange-500 rounded-3xl shadow-2xl p-8 mb-6 text-white"
        >
          <p className="text-2xl font-bold mb-4">
            "{currentTask.title}"
          </p>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm opacity-90">⏱️</span>
              <span className="text-sm opacity-90">
                {currentTask.hasIntensity && currentTask.intensityTimes
                  ? currentTask.intensityTimes[selectedIntensity]
                  : currentTask.durationMinutes} min
              </span>
            </div>
            <span className={`text-xs px-3 py-1 rounded-full font-medium ${getDifficultyColor(currentTask.difficulty)}`}>
              {currentTask.difficulty}
            </span>
          </div>
        </motion.div>
      )}

      {currentTask && (
        <div className="bg-white rounded-xl p-4 mb-4 shadow-sm border-2 border-yellow-100">
          <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">
            Por qué esta tarea ahora (TCC):
          </p>
          <p className="text-sm text-gray-700 font-medium">
            {currentTask.tccReason}
          </p>
        </div>
      )}

      {/* Preview de pasos si los tiene */}
      {taskSteps.length > 0 && (
        <div className="bg-white rounded-xl p-4 mb-4 shadow-sm">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Pasos:</h3>
          <ul className="space-y-2">
            {taskSteps.map((step, index) => (
              <li key={step.id} className="flex items-start gap-2 text-sm text-gray-600">
                <span className="text-yellow-500 font-bold">{index + 1}.</span>
                <span>{step.description}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-col gap-3">
        <Button onClick={handleStartTimer} className="w-full">
          <Trophy className="w-4 h-4 mr-2" />
          ¡Voy a hacerlo! ({currentTask?.hasIntensity && currentTask?.intensityTimes
            ? currentTask.intensityTimes[selectedIntensity]
            : currentTask?.durationMinutes} min)
        </Button>
        <Button variant="outline" onClick={handleGetNewTask} className="w-full">
          Dame otra opción
        </Button>
        <Button
          variant="outline"
          onClick={() => navigate('/mi-casa')}
          className="w-full text-gray-500"
        >
          Mejor algo más simple
        </Button>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-6 flex items-start gap-3 text-left"
      >
        <Star className="w-5 h-5 text-yellow-500 mt-0.5 flex-shrink-0" />
        <p className="text-sm text-gray-600">
          Sentirse bien es el mejor combustible para logros significativos.
        </p>
      </motion.div>
    </motion.div>
  );

  const renderTimer = () => (
    <motion.div
      key="timer"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="text-center"
    >
      <div className="bg-white rounded-3xl shadow-xl p-8 mb-6">
        <p className="text-gray-600 mb-4">¡Estás logrando cosas! 🌟</p>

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
              stroke="#eab308"
              strokeWidth="8"
              fill="none"
              strokeLinecap="round"
              initial={{ pathLength: 1 }}
              animate={{ pathLength: timeLeft / initialTime }}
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
              onToggleStep={handleToggleStep}
            />
          </div>
        )}

        <div className="flex flex-col gap-3">
          <Button
            onClick={handleDone}
            className="w-full"
            disabled={taskSteps.length > 0 && !allStepsCompleted}
          >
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
              Necesito reducirlo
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
        🏆
      </motion.div>

      <h1 className="text-3xl font-bold text-gray-800 mb-2">
        ¡Gran logro!
      </h1>
      <p className="text-lg text-gray-600 mb-8">
        Aprovechaste tu buen momento. ¿Cómo te sientes ahora?
      </p>

      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { feeling: 'better' as PostTaskFeeling, emoji: '😊', label: 'Mejor' },
          { feeling: 'same' as PostTaskFeeling, emoji: '😐', label: 'Igual' },
          { feeling: 'worse' as PostTaskFeeling, emoji: '😔', label: 'Cansado/a' },
        ].map((option) => (
          <motion.button
            key={option.feeling}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => handleFeelingSelect(option.feeling)}
            className="bg-white rounded-2xl p-4 shadow-md border-2 border-transparent hover:border-yellow-300 transition-colors"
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
        {feeling === 'better' ? '🌟' : feeling === 'same' ? '💪' : '🛋️'}
      </motion.div>

      <h2 className="text-2xl font-bold text-gray-800 mb-2">
        {feeling === 'better'
          ? '¡Increíble! Lograr cosas genera más motivación.'
          : feeling === 'same'
          ? '¡Excelente trabajo! Has aprovechado bien tu tiempo.'
          : 'Es normal sentir cansancio después de un logro grande.'
        }
      </h2>
      <p className="text-lg text-gray-600 mb-8">
        {feeling === 'worse'
          ? '¿Quieres descansar o aprovechar lo que queda de energía?'
          : '¿Quieres seguir aprovechando tu buen estado?'}
      </p>

      <div className="flex flex-col gap-3">
        <Button
          onClick={() => handleContinue(true)}
          className="w-full text-lg py-4"
        >
          {feeling === 'worse' ? 'Una más pequeña' : 'Sí, dame otra'}
        </Button>
        <Button
          variant="outline"
          onClick={() => handleContinue(false)}
          className="w-full"
        >
          {feeling === 'worse' ? 'Mejor descanso' : 'No, suficiente por hoy'}
        </Button>
      </div>

      {feeling === 'better' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-6 bg-yellow-50 rounded-xl p-4"
        >
          <p className="text-sm text-yellow-700">
            💡 <strong>Dato:</strong> Completar tareas significativas aumenta la autoeficacia,
            la creencia en tu capacidad de lograr cosas.
          </p>
        </motion.div>
      )}
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-white to-green-50 p-4">
      <div className="max-w-lg mx-auto">
        {/* Back Button */}
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => {
            if (phase === 'advantage') {
              navigate('/mi-casa');
            } else if (phase === 'timer') {
              setTimerActive(false);
              setPhase('intervention');
            } else if (phase === 'validation') {
              setValidationProgress(0);
              setPhase('advantage');
            } else if (phase === 'intensity') {
              setPhase('validation');
            } else {
              setPhase('advantage');
            }
          }}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-6 mt-4"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Volver</span>
        </motion.button>

        <AnimatePresence mode="wait">
          {/* PHASE: Advantage Selection */}
          {phase === 'advantage' && (
            <motion.div
              key="advantage"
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
                  😊
                </motion.div>
                <h1 className="text-2xl font-bold text-gray-800 mb-2">
                  ¿Qué te hace sentir bien hoy?
                </h1>
                <p className="text-lg text-gray-600">
                  Vamos a aprovechar al máximo tu estado positivo
                </p>
              </div>

              <div className="space-y-3">
                {advantageOptions.map((option, index) => (
                  <motion.button
                    key={option.factor}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 + index * 0.08 }}
                    whileHover={{ x: 5 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleFactorSelect(option.factor)}
                    className="w-full bg-white rounded-xl p-4 shadow-sm border-2 border-gray-200
                             hover:border-yellow-400 transition-all flex items-center gap-4"
                  >
                    <span className="text-3xl">{option.icon}</span>
                    <span className="text-lg font-medium text-gray-700 text-left">
                      {option.title}
                    </span>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {/* PHASE: Validation */}
          {phase === 'validation' && renderValidation()}

          {/* PHASE: Intensity */}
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
      </div>

      {/* Completion Modal */}
      {phase === 'completion' && (
        <TaskCompletionModal
          isOpen={true}
          task={taskForModal}
          actualMinutes={Math.ceil(elapsedTime / 60)}
          moodBefore={moodBefore}
          moodAfter={moodAfter}
          onClose={() => setPhase('closure')}
        />
      )}
    </div>
  );
};
