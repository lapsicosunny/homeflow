import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Zap, Target, ChevronDown } from 'lucide-react';
import { Button } from '../../../shared/components/Button';
import { SessionClosure } from './SessionClosure';
import { IntensitySelector, IntensityLevel } from '../../tasks/components/IntensitySelector';
import { TaskSteps } from '../../tasks/components/TaskSteps';
import { TaskCompletionModal } from '../../tasks/components/TaskCompletionModal';
import { Task } from '../../../db/database';
import { MoodLevel } from '../../../shared/types/emotions';
import type { PostTaskFeeling } from '../types';

// Ventajas específicas cuando tienes energía física
type EnergyAdvantage =
  | 'physical_strength'     // Me siento fuerte físicamente
  | 'restless_energy'       // Tengo energía inquieta que necesito gastar
  | 'good_momentum'         // Vengo con buen momentum (ya hice algo)
  | 'time_and_energy'       // Tengo tiempo Y energía
  | 'want_to_move';         // Tengo ganas de moverme

interface AdvantageOption {
  advantage: EnergyAdvantage;
  icon: string;
  title: string;
}

const advantageOptions: AdvantageOption[] = [
  { advantage: 'physical_strength', icon: '💪', title: 'Me siento fuerte físicamente' },
  { advantage: 'restless_energy', icon: '⚡', title: 'Tengo energía inquieta que necesito gastar' },
  { advantage: 'good_momentum', icon: '🔥', title: 'Vengo con buen momentum (ya logré algo)' },
  { advantage: 'time_and_energy', icon: '⏰', title: 'Tengo tiempo Y energía disponible' },
  { advantage: 'want_to_move', icon: '🏃', title: 'Tengo ganas de moverme' },
];

// Mensajes de validación emocional según TCC - personalizados por ventaja
const VALIDATION_MESSAGES: Record<EnergyAdvantage, { emoji: string; message: string; tccNote: string }> = {
  physical_strength: {
    emoji: '💪',
    message: '¡Tu cuerpo está en estado óptimo! Esto es una ventana de oportunidad.',
    tccNote: 'Según TCC, cuando el cuerpo tiene recursos disponibles, es el momento ideal para tareas que requieren esfuerzo físico sostenido.'
  },
  restless_energy: {
    emoji: '⚡',
    message: 'Esa energía inquieta necesita un canal productivo.',
    tccNote: 'Según TCC, la energía inquieta (común en ADHD) se regula mejor canalizándola hacia actividad física productiva.'
  },
  good_momentum: {
    emoji: '🔥',
    message: '¡El momentum es real! Tu cerebro está en "modo acción".',
    tccNote: 'Según TCC, cada acción exitosa activa dopamina que facilita la siguiente. Aprovecha este ciclo positivo.'
  },
  time_and_energy: {
    emoji: '⏰',
    message: 'Esta combinación de tiempo + energía es oro puro.',
    tccNote: 'Según TCC, puedes abordar proyectos que requieren TANTO esfuerzo sostenido COMO tiempo ininterrumpido.'
  },
  want_to_move: {
    emoji: '🏃',
    message: 'Tu sistema motor está activado. ¡Aprovéchalo!',
    tccNote: 'Según TCC, el impulso natural hacia el movimiento facilita tareas dinámicas que normalmente cuestan más.'
  }
};

// Paso de tarea
interface TaskStep {
  id: string;
  description: string;
  completed: boolean;
}

// Tareas específicas según ventaja (TCC-informed)
interface EnergyTask {
  id: string;
  title: string;
  smallerTitle: string;
  durationMinutes: number;
  tccReason: string;
  effort: string;
  hasIntensity?: boolean;
  intensityTimes?: { basic: number; standard: number; deep: number };
  steps?: { id: string; description: string }[];
}

const TASKS_BY_ADVANTAGE: Record<EnergyAdvantage, EnergyTask[]> = {
  physical_strength: [
    {
      id: 'ps-1',
      title: 'Mueve muebles para limpiar detrás/debajo',
      smallerTitle: 'Mueve un solo mueble',
      durationMinutes: 20,
      tccReason: 'Requiere fuerza sostenida y tu cuerpo está preparado',
      effort: '💪💪💪',
      hasIntensity: true,
      intensityTimes: { basic: 10, standard: 20, deep: 35 },
      steps: [
        { id: 's1', description: 'Elige el mueble a mover' },
        { id: 's2', description: 'Despeja el área alrededor' },
        { id: 's3', description: 'Mueve el mueble con cuidado' },
        { id: 's4', description: 'Limpia el espacio revelado' },
        { id: 's5', description: 'Devuelve el mueble a su lugar' },
      ]
    },
    {
      id: 'ps-2',
      title: 'Reorganiza una habitación completa',
      smallerTitle: 'Reorganiza un rincón',
      durationMinutes: 30,
      tccReason: 'Proyecto físico grande que necesita fuerza real',
      effort: '💪💪💪',
      hasIntensity: true,
      intensityTimes: { basic: 15, standard: 30, deep: 45 },
      steps: [
        { id: 's1', description: 'Visualiza cómo quieres que quede' },
        { id: 's2', description: 'Vacía el área principal' },
        { id: 's3', description: 'Limpia el espacio vacío' },
        { id: 's4', description: 'Recoloca los muebles' },
        { id: 's5', description: 'Añade los detalles finales' },
      ]
    },
    {
      id: 'ps-3',
      title: 'Limpia ventanas de toda la casa',
      smallerTitle: 'Limpia las ventanas de una habitación',
      durationMinutes: 25,
      tccReason: 'Requiere alcanzar, estirar, fuerza repetitiva',
      effort: '💪💪',
      steps: [
        { id: 's1', description: 'Prepara los materiales de limpieza' },
        { id: 's2', description: 'Quita el polvo de los marcos' },
        { id: 's3', description: 'Aplica el limpiador' },
        { id: 's4', description: 'Seca con movimientos circulares' },
      ]
    },
  ],
  restless_energy: [
    {
      id: 're-1',
      title: 'Limpieza express de toda la casa',
      smallerTitle: 'Limpieza express de una habitación',
      durationMinutes: 30,
      tccReason: 'Movimiento rápido y continuo canaliza energía inquieta',
      effort: '💪💪',
      hasIntensity: true,
      intensityTimes: { basic: 15, standard: 30, deep: 45 },
      steps: [
        { id: 's1', description: 'Recoge todo lo que esté fuera de lugar' },
        { id: 's2', description: 'Pasa un trapo rápido por superficies' },
        { id: 's3', description: 'Barre o aspira lo visible' },
        { id: 's4', description: 'Vacía las papeleras' },
      ]
    },
    {
      id: 're-2',
      title: 'Ordena TODOS los armarios/cajones',
      smallerTitle: 'Ordena un solo armario',
      durationMinutes: 25,
      tccReason: 'Tareas repetitivas con movimiento constante',
      effort: '💪💪',
      steps: [
        { id: 's1', description: 'Vacía completamente el armario' },
        { id: 's2', description: 'Limpia el interior' },
        { id: 's3', description: 'Clasifica: guardar, donar, tirar' },
        { id: 's4', description: 'Reorganiza por categorías' },
      ]
    },
    {
      id: 're-3',
      title: 'Vacía, limpia y reorganiza la nevera',
      smallerTitle: 'Limpia solo un estante de la nevera',
      durationMinutes: 20,
      tccReason: 'Actividad física continua con múltiples pasos',
      effort: '💪💪',
      steps: [
        { id: 's1', description: 'Saca todo de la nevera' },
        { id: 's2', description: 'Tira lo caducado' },
        { id: 's3', description: 'Limpia los estantes' },
        { id: 's4', description: 'Reorganiza por zonas' },
      ]
    },
  ],
  good_momentum: [
    {
      id: 'gm-1',
      title: 'Encadena 3 habitaciones seguidas',
      smallerTitle: 'Haz una habitación más',
      durationMinutes: 30,
      tccReason: 'El momentum hace cada tarea más fácil que la anterior',
      effort: '💪💪',
      hasIntensity: true,
      intensityTimes: { basic: 15, standard: 30, deep: 45 },
      steps: [
        { id: 's1', description: 'Primera habitación: orden rápido' },
        { id: 's2', description: 'Segunda habitación: orden rápido' },
        { id: 's3', description: 'Tercera habitación: orden rápido' },
      ]
    },
    {
      id: 'gm-2',
      title: 'Completa TODO el ciclo de ropa',
      smallerTitle: 'Completa solo el siguiente paso del ciclo',
      durationMinutes: 25,
      tccReason: 'Proyecto con múltiples pasos aprovecha tu estado activo',
      effort: '💪',
      steps: [
        { id: 's1', description: 'Recoge la ropa sucia' },
        { id: 's2', description: 'Pon la lavadora' },
        { id: 's3', description: 'Tiende la ropa limpia' },
        { id: 's4', description: 'Dobla y guarda lo seco' },
      ]
    },
    {
      id: 'gm-3',
      title: '5 micro-tareas en 5 minutos cada una',
      smallerTitle: '2 micro-tareas rápidas',
      durationMinutes: 25,
      tccReason: 'Serie de victorias rápidas mantiene el momentum alto',
      effort: '💪',
      steps: [
        { id: 's1', description: 'Micro-tarea 1' },
        { id: 's2', description: 'Micro-tarea 2' },
        { id: 's3', description: 'Micro-tarea 3' },
        { id: 's4', description: 'Micro-tarea 4' },
        { id: 's5', description: 'Micro-tarea 5' },
      ]
    },
  ],
  time_and_energy: [
    {
      id: 'te-1',
      title: 'Deep clean de la cocina completa',
      smallerTitle: 'Deep clean de encimeras y fregadero',
      durationMinutes: 45,
      tccReason: 'Proyecto grande que necesita ambos: tiempo y energía',
      effort: '💪💪💪',
      hasIntensity: true,
      intensityTimes: { basic: 20, standard: 45, deep: 60 },
      steps: [
        { id: 's1', description: 'Despeja todas las superficies' },
        { id: 's2', description: 'Limpia electrodomésticos por fuera' },
        { id: 's3', description: 'Friega fregadero a fondo' },
        { id: 's4', description: 'Limpia encimeras y salpicadero' },
        { id: 's5', description: 'Barre y friega el suelo' },
      ]
    },
    {
      id: 'te-2',
      title: 'Reorganiza el espacio de almacenaje',
      smallerTitle: 'Reorganiza una sección del almacenaje',
      durationMinutes: 40,
      tccReason: 'Proyecto extenso imposible de hacer con prisa o cansancio',
      effort: '💪💪💪',
      hasIntensity: true,
      intensityTimes: { basic: 20, standard: 40, deep: 60 },
      steps: [
        { id: 's1', description: 'Evalúa qué hay almacenado' },
        { id: 's2', description: 'Saca todo y clasifica' },
        { id: 's3', description: 'Limpia el espacio vacío' },
        { id: 's4', description: 'Reorganiza por frecuencia de uso' },
        { id: 's5', description: 'Etiqueta si es necesario' },
      ]
    },
    {
      id: 'te-3',
      title: 'Limpieza profunda de baño completo',
      smallerTitle: 'Limpieza profunda de ducha/bañera',
      durationMinutes: 30,
      tccReason: 'Combina esfuerzo físico con tiempo para hacerlo bien',
      effort: '💪💪',
      steps: [
        { id: 's1', description: 'Aplica limpiador en superficies' },
        { id: 's2', description: 'Limpia el inodoro' },
        { id: 's3', description: 'Friega la ducha/bañera' },
        { id: 's4', description: 'Limpia espejo y lavabo' },
        { id: 's5', description: 'Friega el suelo' },
      ]
    },
  ],
  want_to_move: [
    {
      id: 'wm-1',
      title: 'Limpia suelos de toda la casa',
      smallerTitle: 'Limpia suelos de una habitación',
      durationMinutes: 25,
      tccReason: 'Movimiento continuo por toda la casa',
      effort: '💪💪',
      hasIntensity: true,
      intensityTimes: { basic: 15, standard: 25, deep: 40 },
      steps: [
        { id: 's1', description: 'Recoge objetos del suelo' },
        { id: 's2', description: 'Barre o aspira' },
        { id: 's3', description: 'Friega con mopa húmeda' },
        { id: 's4', description: 'Deja secar' },
      ]
    },
    {
      id: 'wm-2',
      title: 'Revisa toda la casa para donar cosas',
      smallerTitle: 'Revisa una habitación para donar',
      durationMinutes: 30,
      tccReason: 'Te obliga a moverte por todos los espacios',
      effort: '💪💪',
      steps: [
        { id: 's1', description: 'Prepara una caja/bolsa para donación' },
        { id: 's2', description: 'Recorre cada habitación' },
        { id: 's3', description: 'Selecciona items para donar' },
        { id: 's4', description: 'Agrupa todo en un lugar' },
      ]
    },
    {
      id: 'wm-3',
      title: 'Ordena exterior: balcón, terraza, entrada',
      smallerTitle: 'Ordena solo el balcón o entrada',
      durationMinutes: 20,
      tccReason: 'Actividad al aire libre con movimiento variado',
      effort: '💪',
      steps: [
        { id: 's1', description: 'Recoge objetos sueltos' },
        { id: 's2', description: 'Barre el suelo' },
        { id: 's3', description: 'Limpia muebles de exterior' },
        { id: 's4', description: 'Riega las plantas si hay' },
      ]
    },
  ],
};

type Phase = 'advantage' | 'validation' | 'intensity' | 'intervention' | 'timer' | 'feedback' | 'continue' | 'closure' | 'completion';

export const RouteHaveEnergy: React.FC = () => {
  const navigate = useNavigate();
  const [phase, setPhase] = useState<Phase>('advantage');
  const [selectedAdvantage, setSelectedAdvantage] = useState<EnergyAdvantage | null>(null);
  const [validationProgress, setValidationProgress] = useState(0);

  // Task state
  const [currentTask, setCurrentTask] = useState<EnergyTask | null>(null);
  const [isSmaller, setIsSmaller] = useState(false);
  const [selectedIntensity, setSelectedIntensity] = useState<IntensityLevel>('standard');
  const [taskSteps, setTaskSteps] = useState<TaskStep[]>([]);

  // Timer state
  const [timeLeft, setTimeLeft] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [initialTime, setInitialTime] = useState(0);

  // Mood tracking for completion modal
  const [moodBefore, setMoodBefore] = useState<MoodLevel>(3);
  const [moodAfter, setMoodAfter] = useState<MoodLevel>(3);

  // Feedback state
  const [feeling, setFeeling] = useState<PostTaskFeeling | null>(null);

  // Obtener tarea según ventaja
  const getTaskForAdvantage = (advantage: EnergyAdvantage): EnergyTask => {
    const tasks = TASKS_BY_ADVANTAGE[advantage];
    return tasks[Math.floor(Math.random() * tasks.length)];
  };

  const handleAdvantageSelect = (advantage: EnergyAdvantage) => {
    setSelectedAdvantage(advantage);
    const task = getTaskForAdvantage(advantage);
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
    if (selectedAdvantage) {
      const task = getTaskForAdvantage(selectedAdvantage);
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
    if (!currentTask && selectedAdvantage) {
      const task = getTaskForAdvantage(selectedAdvantage);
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
      case 'better': return 4;
      case 'same': return 3;
      case 'worse': return 2;
      default: return 3;
    }
  };

  const handleFeelingSelect = (selectedFeeling: PostTaskFeeling) => {
    setFeeling(selectedFeeling);
    setMoodAfter(feelingToMood(selectedFeeling));
    setPhase('continue');
  };

  const handleContinue = (wantMore: boolean) => {
    if (wantMore && selectedAdvantage) {
      const task = getTaskForAdvantage(selectedAdvantage);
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

  // Create a Task object for the completion modal
  const taskForModal: Task = currentTask ? {
    id: currentTask.id,
    category: 'cleaning',
    title: isSmaller ? currentTask.smallerTitle : currentTask.title,
    description: currentTask.tccReason,
    estimatedMinutes: currentTask.durationMinutes,
    effortLevel: currentTask.effort.length >= 3 ? 'high' : currentTask.effort.length === 2 ? 'medium' : 'low',
    impactLevel: 'medium',
    isMicroTask: false,
    requiresDecisions: false,
    requiresMovement: true,
  } : {
    id: 'default',
    category: 'cleaning',
    title: 'Tarea completada',
    description: '',
    estimatedMinutes: 20,
    effortLevel: 'medium',
    impactLevel: 'medium',
    isMicroTask: false,
    requiresDecisions: false,
    requiresMovement: true,
  };

  // Renderizar validación emocional
  const renderValidation = () => {
    if (!selectedAdvantage) return null;
    const validation = VALIDATION_MESSAGES[selectedAdvantage];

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
            className="bg-orange-50 rounded-xl p-4 mb-6 text-left"
          >
            <p className="text-sm text-orange-700">
              <strong>💡 TCC:</strong> {validation.tccNote}
            </p>
          </motion.div>

          <div className="w-full bg-gray-100 rounded-full h-1.5 mb-4 overflow-hidden">
            <motion.div
              className="h-full bg-orange-400 rounded-full"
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
          ⚡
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
          💥
        </motion.div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          Tu tarea de esfuerzo
        </h2>
        <p className="text-gray-600">
          Aprovecha tu energía física para esto
        </p>
      </div>

      {currentTask && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-gradient-to-br from-orange-500 to-red-500 rounded-3xl shadow-2xl p-8 mb-6 text-white"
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
            <span className="text-sm opacity-90">
              {currentTask.effort}
            </span>
          </div>
        </motion.div>
      )}

      {currentTask && (
        <div className="bg-white rounded-xl p-4 mb-4 shadow-sm border-2 border-orange-100">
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
                <span className="text-orange-500 font-bold">{index + 1}.</span>
                <span>{step.description}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-col gap-3">
        <Button onClick={handleStartTimer} className="w-full">
          <Zap className="w-4 h-4 mr-2" />
          ¡Vamos a por ello! ({currentTask?.hasIntensity && currentTask?.intensityTimes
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
          Prefiero algo más ligero
        </Button>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-6 bg-orange-50 rounded-xl p-4 flex items-start gap-3"
      >
        <Target className="w-5 h-5 text-orange-600 mt-0.5 flex-shrink-0" />
        <p className="text-sm text-orange-800">
          <strong>Tip:</strong> Si empiezas y sientes que es demasiado, está bien parar.
          Ya habrás avanzado más de lo que crees.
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
        <p className="text-gray-600 mb-4">¡Estás en acción! 💪</p>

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
              stroke="#f97316"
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
        🔥
      </motion.div>

      <h1 className="text-3xl font-bold text-gray-800 mb-2">
        ¡Increíble esfuerzo!
      </h1>
      <p className="text-lg text-gray-600 mb-8">
        Aprovechaste tu energía. ¿Cómo te sientes ahora?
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
            className="bg-white rounded-2xl p-4 shadow-md border-2 border-transparent hover:border-orange-300 transition-colors"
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
          ? '¡Genial! La energía física genera más energía.'
          : feeling === 'same'
          ? '¡Buen trabajo! Has hecho algo importante.'
          : 'Es normal sentir cansancio después del esfuerzo físico.'
        }
      </h2>
      <p className="text-lg text-gray-600 mb-8">
        {feeling === 'worse'
          ? '¿Quieres descansar o seguir mientras tienes momentum?'
          : '¿Quieres aprovechar el momentum para otra tarea?'}
      </p>

      <div className="flex flex-col gap-3">
        <Button
          onClick={() => handleContinue(true)}
          className="w-full text-lg py-4"
        >
          {feeling === 'worse' ? 'Tengo un poco más' : 'Sí, dame otra'}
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
          className="mt-6 bg-orange-50 rounded-xl p-4"
        >
          <p className="text-sm text-orange-700">
            💡 <strong>Dato:</strong> El ejercicio físico libera endorfinas que mejoran el estado de ánimo
            y aumentan la energía percibida.
          </p>
        </motion.div>
      )}
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-yellow-50 p-4">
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
                  💪
                </motion.div>
                <h1 className="text-2xl font-bold text-gray-800 mb-2">
                  ¿Qué describe mejor tu energía ahora?
                </h1>
                <p className="text-lg text-gray-600">
                  Vamos a aprovechar tu estado físico al máximo
                </p>
              </div>

              <div className="space-y-3">
                {advantageOptions.map((option, index) => (
                  <motion.button
                    key={option.advantage}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 + index * 0.08 }}
                    whileHover={{ x: 5 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleAdvantageSelect(option.advantage)}
                    className="w-full bg-white rounded-xl p-4 shadow-sm border-2 border-gray-200
                             hover:border-orange-400 transition-all flex items-center gap-4"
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
