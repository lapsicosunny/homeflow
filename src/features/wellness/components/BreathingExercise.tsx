/**
 * BreathingExercise - Ejercicios de Respiración Guiados
 *
 * Incluye múltiples técnicas de respiración con animaciones visuales
 * y guía paso a paso.
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Wind,
  Play,
  Pause,
  RotateCcw,
  ChevronRight,
  Check,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Button } from '../../../shared/components/Button';
import { useAppStore } from '../../../shared/store';
import {
  BREATHING_EXERCISES,
  type BreathingExercise as BreathingExerciseType,
  type BreathingPhase,
} from '../types';
import {
  startRelaxationSession,
  completeRelaxationSession,
} from '../../../db/operations/relaxation';
import type { MoodLevel } from '../../../db/database';

// ============================================================================
// TIPOS
// ============================================================================

type FlowPhase =
  | 'select'      // Seleccionar ejercicio
  | 'intro'       // Instrucciones
  | 'checkin'     // Check-in de ansiedad
  | 'exercise'    // El ejercicio
  | 'complete';   // Completado

// ============================================================================
// COMPONENTE CÍRCULO DE RESPIRACIÓN
// ============================================================================

interface BreathingCircleProps {
  phase: BreathingPhase;
  progress: number; // 0-1
  cycleNumber: number;
  totalCycles: number;
  isPaused: boolean;
}

const BreathingCircle: React.FC<BreathingCircleProps> = ({
  phase,
  progress,
  cycleNumber,
  totalCycles,
  isPaused,
}) => {
  // Tamaños del círculo según la fase
  const getScale = () => {
    switch (phase) {
      case 'inhale':
        return 1 + progress * 0.5; // Crece de 1 a 1.5
      case 'hold':
        return 1.5; // Mantiene tamaño máximo
      case 'exhale':
        return 1.5 - progress * 0.5; // Decrece de 1.5 a 1
      case 'rest':
        return 1; // Tamaño mínimo
      default:
        return 1;
    }
  };

  const getPhaseText = () => {
    switch (phase) {
      case 'inhale':
        return 'Inhala';
      case 'hold':
        return 'Sostén';
      case 'exhale':
        return 'Exhala';
      case 'rest':
        return 'Descansa';
    }
  };

  const getPhaseColor = () => {
    switch (phase) {
      case 'inhale':
        return 'from-sky-400 to-blue-500';
      case 'hold':
        return 'from-violet-400 to-purple-500';
      case 'exhale':
        return 'from-emerald-400 to-green-500';
      case 'rest':
        return 'from-amber-400 to-orange-500';
    }
  };

  return (
    <div className="relative flex items-center justify-center" style={{ height: '280px' }}>
      {/* Círculo exterior decorativo */}
      <div className="absolute w-64 h-64 rounded-full border-4 border-dashed border-white/20" />

      {/* Círculo principal animado */}
      <motion.div
        className={`w-48 h-48 rounded-full bg-gradient-to-br ${getPhaseColor()}
          flex items-center justify-center shadow-2xl`}
        animate={{
          scale: getScale(),
          opacity: isPaused ? 0.7 : 1,
        }}
        transition={{
          scale: { duration: 0.1, ease: 'linear' },
        }}
      >
        <div className="text-center text-white">
          <motion.p
            key={phase}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-2xl font-bold"
          >
            {getPhaseText()}
          </motion.p>
          <p className="text-sm opacity-80 mt-1">
            Ciclo {cycleNumber} de {totalCycles}
          </p>
        </div>
      </motion.div>

      {/* Indicador de progreso circular */}
      <svg className="absolute w-72 h-72" viewBox="0 0 100 100">
        <circle
          cx="50"
          cy="50"
          r="45"
          fill="none"
          stroke="rgba(255,255,255,0.2)"
          strokeWidth="2"
        />
        <motion.circle
          cx="50"
          cy="50"
          r="45"
          fill="none"
          stroke="white"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={`${progress * 283} 283`}
          transform="rotate(-90 50 50)"
        />
      </svg>
    </div>
  );
};

// ============================================================================
// COMPONENTE PRINCIPAL
// ============================================================================

export const BreathingExercise: React.FC = () => {
  const navigate = useNavigate();
  const userId = useAppStore((state) => state.userId);

  // Estado del flujo
  const [flowPhase, setFlowPhase] = useState<FlowPhase>('select');
  const [selectedExercise, setSelectedExercise] = useState<BreathingExerciseType | null>(null);
  const [sessionId, setSessionId] = useState<number | null>(null);

  // Estado del check-in
  const [anxietyBefore, setAnxietyBefore] = useState<number>(5);

  // Estado del ejercicio
  const [breathingPhase, setBreathingPhase] = useState<BreathingPhase>('inhale');
  const [phaseProgress, setPhaseProgress] = useState(0);
  const [currentCycle, setCurrentCycle] = useState(1);
  const [totalCycles, setTotalCycles] = useState(4);
  const [isPaused, setIsPaused] = useState(false);
  const [isComplete, setIsComplete] = useState(false);

  // Estado del completado
  const [anxietyAfter, setAnxietyAfter] = useState<number>(3);
  const [feltCalmer, setFeltCalmer] = useState<boolean | null>(null);

  // Refs
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);

  // Obtener info del ejercicio seleccionado
  const exerciseInfo = selectedExercise ? BREATHING_EXERCISES[selectedExercise] : null;

  // ============================================================================
  // LÓGICA DEL TEMPORIZADOR
  // ============================================================================

  const getPhaseSequence = useCallback((): BreathingPhase[] => {
    if (!exerciseInfo) return ['inhale', 'hold', 'exhale'];

    const phases: BreathingPhase[] = ['inhale'];
    if (exerciseInfo.hold > 0) phases.push('hold');
    phases.push('exhale');
    if (exerciseInfo.rest > 0) phases.push('rest');

    return phases;
  }, [exerciseInfo]);

  const getPhaseDuration = useCallback((phase: BreathingPhase): number => {
    if (!exerciseInfo) return 4;

    switch (phase) {
      case 'inhale':
        return exerciseInfo.inhale;
      case 'hold':
        return exerciseInfo.hold;
      case 'exhale':
        return exerciseInfo.exhale;
      case 'rest':
        return exerciseInfo.rest;
    }
  }, [exerciseInfo]);

  const runBreathingCycle = useCallback(() => {
    if (isPaused || isComplete || !exerciseInfo) return;

    const phases = getPhaseSequence();
    let currentPhaseIndex = phases.indexOf(breathingPhase);
    const phaseDuration = getPhaseDuration(breathingPhase) * 1000;
    const elapsed = Date.now() - startTimeRef.current;
    const progress = Math.min(elapsed / phaseDuration, 1);

    setPhaseProgress(progress);

    if (progress >= 1) {
      // Pasar a la siguiente fase
      currentPhaseIndex++;

      if (currentPhaseIndex >= phases.length) {
        // Fin del ciclo
        if (currentCycle >= totalCycles) {
          // Ejercicio completo
          setIsComplete(true);
          setFlowPhase('complete');
          return;
        } else {
          // Siguiente ciclo
          setCurrentCycle((c) => c + 1);
          currentPhaseIndex = 0;
        }
      }

      const nextPhase = phases[currentPhaseIndex];
      setBreathingPhase(nextPhase);
      startTimeRef.current = Date.now();
      setPhaseProgress(0);
    }
  }, [
    isPaused,
    isComplete,
    exerciseInfo,
    breathingPhase,
    currentCycle,
    totalCycles,
    getPhaseSequence,
    getPhaseDuration,
  ]);

  // Efecto para ejecutar el temporizador
  useEffect(() => {
    if (flowPhase === 'exercise' && !isPaused && !isComplete) {
      timerRef.current = setInterval(runBreathingCycle, 50);
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [flowPhase, isPaused, isComplete, runBreathingCycle]);

  // ============================================================================
  // HANDLERS
  // ============================================================================

  const handleSelectExercise = (exercise: BreathingExerciseType) => {
    setSelectedExercise(exercise);
    setTotalCycles(BREATHING_EXERCISES[exercise].defaultCycles);
    setFlowPhase('intro');
  };

  const handleStartExercise = async () => {
    if (!userId || !selectedExercise) return;

    // Iniciar sesión en DB
    const id = await startRelaxationSession(
      userId,
      'breathing',
      selectedExercise,
      anxietyBefore
    );
    setSessionId(id);

    // Preparar ejercicio
    setBreathingPhase('inhale');
    setPhaseProgress(0);
    setCurrentCycle(1);
    startTimeRef.current = Date.now();

    setFlowPhase('exercise');
  };

  const handlePauseResume = () => {
    if (isPaused) {
      startTimeRef.current = Date.now() - (phaseProgress * getPhaseDuration(breathingPhase) * 1000);
    }
    setIsPaused(!isPaused);
  };

  const handleRestart = () => {
    setBreathingPhase('inhale');
    setPhaseProgress(0);
    setCurrentCycle(1);
    setIsPaused(false);
    setIsComplete(false);
    startTimeRef.current = Date.now();
  };

  const handleComplete = async () => {
    if (!sessionId) return;

    const duration = totalCycles * (
      (exerciseInfo?.inhale || 4) +
      (exerciseInfo?.hold || 0) +
      (exerciseInfo?.exhale || 4) +
      (exerciseInfo?.rest || 0)
    );

    await completeRelaxationSession(sessionId, {
      duration,
      completed: true,
      cyclesCompleted: totalCycles,
      anxietyAfter,
      feltCalmer: feltCalmer === true,
      wouldRepeat: feltCalmer !== false,
    });

    navigate('/relax');
  };

  // ============================================================================
  // RENDERS
  // ============================================================================

  // Fase: Selección de ejercicio
  if (flowPhase === 'select') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-sky-50 to-blue-100 pb-8">
        {/* Header */}
        <div className="bg-gradient-to-r from-sky-500 to-blue-600 text-white p-6">
          <button
            onClick={() => navigate('/relax')}
            className="flex items-center gap-2 text-white/80 hover:text-white mb-4"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Volver</span>
          </button>

          <div className="flex items-center gap-3">
            <Wind className="w-8 h-8" />
            <div>
              <h1 className="text-xl font-bold">Ejercicios de Respiración</h1>
              <p className="text-white/80 text-sm">Elige una técnica para comenzar</p>
            </div>
          </div>
        </div>

        {/* Lista de ejercicios */}
        <div className="p-4 space-y-4">
          {(Object.entries(BREATHING_EXERCISES) as [BreathingExerciseType, typeof BREATHING_EXERCISES.breathing_4_7_8][]).map(
            ([id, exercise]) => (
              <motion.button
                key={id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={() => handleSelectExercise(id)}
                className="w-full bg-white rounded-2xl p-5 shadow-md text-left
                  hover:shadow-lg transition-shadow border border-sky-100"
              >
                <div className="flex items-start gap-4">
                  <span className="text-3xl">{exercise.emoji}</span>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-800">{exercise.name}</h3>
                    <p className="text-sm text-gray-500 mt-1">{exercise.description}</p>

                    {/* Patrón de respiración */}
                    <div className="flex items-center gap-2 mt-3 text-xs">
                      <span className="bg-sky-100 text-sky-700 px-2 py-1 rounded-full">
                        Inhala {exercise.inhale}s
                      </span>
                      {exercise.hold > 0 && (
                        <span className="bg-violet-100 text-violet-700 px-2 py-1 rounded-full">
                          Sostén {exercise.hold}s
                        </span>
                      )}
                      <span className="bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full">
                        Exhala {exercise.exhale}s
                      </span>
                      {exercise.rest > 0 && (
                        <span className="bg-amber-100 text-amber-700 px-2 py-1 rounded-full">
                          Pausa {exercise.rest}s
                        </span>
                      )}
                    </div>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-1 mt-2">
                      {exercise.bestFor.map((tag) => (
                        <span
                          key={tag}
                          className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                </div>
              </motion.button>
            )
          )}
        </div>
      </div>
    );
  }

  // Fase: Instrucciones
  if (flowPhase === 'intro' && exerciseInfo) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-sky-50 to-blue-100 flex flex-col">
        <div className="bg-gradient-to-r from-sky-500 to-blue-600 text-white p-6">
          <button
            onClick={() => setFlowPhase('select')}
            className="flex items-center gap-2 text-white/80 hover:text-white mb-4"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Cambiar ejercicio</span>
          </button>

          <h1 className="text-xl font-bold flex items-center gap-2">
            <span>{exerciseInfo.emoji}</span>
            {exerciseInfo.name}
          </h1>
        </div>

        <div className="flex-1 p-6 flex flex-col justify-between">
          <div>
            <h2 className="font-semibold text-gray-800 mb-4">Instrucciones</h2>
            <div className="space-y-3">
              {exerciseInfo.instructions.map((instruction, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-start gap-3"
                >
                  <span className="w-6 h-6 bg-sky-100 text-sky-600 rounded-full
                    flex items-center justify-center text-sm font-medium flex-shrink-0">
                    {index + 1}
                  </span>
                  <p className="text-gray-600">{instruction}</p>
                </motion.div>
              ))}
            </div>

            {/* Selector de ciclos */}
            <div className="mt-8">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Número de ciclos
              </label>
              <div className="flex gap-2">
                {[exerciseInfo.minCycles, exerciseInfo.defaultCycles, exerciseInfo.maxCycles].map(
                  (cycles) => (
                    <button
                      key={cycles}
                      onClick={() => setTotalCycles(cycles)}
                      className={`flex-1 py-3 rounded-xl font-medium transition-all ${
                        totalCycles === cycles
                          ? 'bg-sky-500 text-white shadow-md'
                          : 'bg-white text-gray-600 border border-gray-200'
                      }`}
                    >
                      {cycles}
                    </button>
                  )
                )}
              </div>
            </div>
          </div>

          <Button
            onClick={() => setFlowPhase('checkin')}
            className="w-full mt-6"
          >
            Continuar
          </Button>
        </div>
      </div>
    );
  }

  // Fase: Check-in de ansiedad
  if (flowPhase === 'checkin') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-sky-50 to-blue-100 flex flex-col">
        <div className="bg-gradient-to-r from-sky-500 to-blue-600 text-white p-6">
          <h1 className="text-xl font-bold">¿Cómo te sientes ahora?</h1>
          <p className="text-white/80 text-sm mt-1">
            Esto nos ayuda a medir tu progreso
          </p>
        </div>

        <div className="flex-1 p-6 flex flex-col justify-between">
          <div>
            <p className="text-center text-gray-600 mb-8">
              En una escala del 1 al 10, ¿qué tan ansioso/a o tenso/a te sientes?
            </p>

            <div className="flex justify-between items-center mb-4">
              <span className="text-sm text-gray-500">Muy relajado</span>
              <span className="text-sm text-gray-500">Muy ansioso</span>
            </div>

            <div className="flex gap-2">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((value) => (
                <button
                  key={value}
                  onClick={() => setAnxietyBefore(value)}
                  className={`flex-1 py-3 rounded-lg font-medium text-sm transition-all ${
                    anxietyBefore === value
                      ? 'bg-sky-500 text-white shadow-md scale-110'
                      : 'bg-white text-gray-600 border border-gray-200'
                  }`}
                >
                  {value}
                </button>
              ))}
            </div>

            <p className="text-center text-2xl mt-8">
              {anxietyBefore <= 3 ? '😌' : anxietyBefore <= 5 ? '😐' : anxietyBefore <= 7 ? '😟' : '😰'}
            </p>
          </div>

          <Button
            onClick={handleStartExercise}
            className="w-full"
          >
            <Play className="w-5 h-5 mr-2" />
            Comenzar Ejercicio
          </Button>
        </div>
      </div>
    );
  }

  // Fase: Ejercicio de respiración
  if (flowPhase === 'exercise') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-indigo-900 via-purple-900 to-indigo-900 flex flex-col">
        {/* Decoración de fondo */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute w-96 h-96 bg-purple-500/10 rounded-full blur-3xl -top-20 -left-20" />
          <div className="absolute w-96 h-96 bg-blue-500/10 rounded-full blur-3xl -bottom-20 -right-20" />
        </div>

        {/* Contenido */}
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center p-6">
          {/* Círculo de respiración */}
          <BreathingCircle
            phase={breathingPhase}
            progress={phaseProgress}
            cycleNumber={currentCycle}
            totalCycles={totalCycles}
            isPaused={isPaused}
          />

          {/* Mensaje de pausa */}
          <AnimatePresence>
            {isPaused && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-white/70 mt-4"
              >
                Pausado - Toca para continuar
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* Controles */}
        <div className="relative z-10 p-6 flex justify-center gap-4">
          <button
            onClick={handleRestart}
            className="w-14 h-14 rounded-full bg-white/10 text-white flex items-center justify-center
              hover:bg-white/20 transition-colors"
          >
            <RotateCcw className="w-6 h-6" />
          </button>

          <button
            onClick={handlePauseResume}
            className="w-16 h-16 rounded-full bg-white text-purple-600 flex items-center justify-center
              shadow-lg hover:scale-105 transition-transform"
          >
            {isPaused ? <Play className="w-7 h-7 ml-1" /> : <Pause className="w-7 h-7" />}
          </button>

          <button
            onClick={() => {
              setIsComplete(true);
              setFlowPhase('complete');
            }}
            className="w-14 h-14 rounded-full bg-white/10 text-white flex items-center justify-center
              hover:bg-white/20 transition-colors"
          >
            <Check className="w-6 h-6" />
          </button>
        </div>
      </div>
    );
  }

  // Fase: Completado
  if (flowPhase === 'complete') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-green-100 flex flex-col">
        <div className="bg-gradient-to-r from-emerald-500 to-green-600 text-white p-6">
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Check className="w-6 h-6" />
            ¡Ejercicio Completado!
          </h1>
        </div>

        <div className="flex-1 p-6 flex flex-col justify-between">
          <div>
            {/* Resumen */}
            <div className="bg-white rounded-2xl p-5 shadow-md mb-6">
              <div className="text-center">
                <span className="text-4xl block mb-2">{exerciseInfo?.emoji}</span>
                <h3 className="font-semibold text-gray-800">{exerciseInfo?.name}</h3>
                <p className="text-sm text-gray-500 mt-1">
                  {currentCycle} ciclos completados
                </p>
              </div>
            </div>

            {/* Check de ansiedad post */}
            <div className="mb-6">
              <p className="text-center text-gray-600 mb-4">
                ¿Qué tan ansioso/a te sientes ahora?
              </p>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((value) => (
                  <button
                    key={value}
                    onClick={() => setAnxietyAfter(value)}
                    className={`flex-1 py-2 rounded-lg text-sm transition-all ${
                      anxietyAfter === value
                        ? 'bg-emerald-500 text-white shadow-md'
                        : 'bg-white text-gray-600 border border-gray-200'
                    }`}
                  >
                    {value}
                  </button>
                ))}
              </div>

              {anxietyBefore - anxietyAfter > 0 && (
                <p className="text-center text-emerald-600 font-medium mt-4">
                  ¡Tu ansiedad bajó {anxietyBefore - anxietyAfter} puntos! 🎉
                </p>
              )}
            </div>

            {/* Pregunta de feedback */}
            <div>
              <p className="text-center text-gray-600 mb-4">
                ¿Te sientes más tranquilo/a?
              </p>
              <div className="flex gap-4">
                <button
                  onClick={() => setFeltCalmer(true)}
                  className={`flex-1 py-4 rounded-xl text-lg transition-all ${
                    feltCalmer === true
                      ? 'bg-emerald-500 text-white shadow-md'
                      : 'bg-white text-gray-600 border border-gray-200'
                  }`}
                >
                  Sí 😌
                </button>
                <button
                  onClick={() => setFeltCalmer(false)}
                  className={`flex-1 py-4 rounded-xl text-lg transition-all ${
                    feltCalmer === false
                      ? 'bg-amber-500 text-white shadow-md'
                      : 'bg-white text-gray-600 border border-gray-200'
                  }`}
                >
                  No mucho 😕
                </button>
              </div>
            </div>
          </div>

          <Button
            onClick={handleComplete}
            disabled={feltCalmer === null}
            className="w-full"
          >
            Guardar y Terminar
          </Button>
        </div>
      </div>
    );
  }

  return null;
};

export default BreathingExercise;
