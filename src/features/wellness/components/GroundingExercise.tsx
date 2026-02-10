/**
 * GroundingExercise - Técnica de Anclaje 5-4-3-2-1
 *
 * Guía al usuario a través de los 5 sentidos para
 * volver al momento presente y reducir la ansiedad.
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  TreePine,
  Eye,
  Hand,
  Ear,
  Wind,
  Coffee,
  Check,
  ChevronRight,
  Plus,
  X,
} from 'lucide-react';
import { Button } from '../../../shared/components/Button';
import { useAppStore } from '../../../shared/store';
import { GROUNDING_SENSES, type GroundingSense } from '../types';
import {
  startRelaxationSession,
  completeRelaxationSession,
} from '../../../db/operations/relaxation';

// ============================================================================
// TIPOS
// ============================================================================

type FlowPhase =
  | 'intro'       // Introducción
  | 'checkin'     // Check-in de ansiedad
  | 'exercise'    // El ejercicio (5 pasos)
  | 'complete';   // Completado

// ============================================================================
// ICONOS POR SENTIDO
// ============================================================================

const SENSE_ICONS: Record<string, React.ReactNode> = {
  'VER': <Eye className="w-6 h-6" />,
  'TOCAR': <Hand className="w-6 h-6" />,
  'OÍR': <Ear className="w-6 h-6" />,
  'OLER': <Wind className="w-6 h-6" />,
  'SABOREAR': <Coffee className="w-6 h-6" />,
};

const SENSE_COLORS: Record<string, string> = {
  'VER': 'from-sky-400 to-blue-500',
  'TOCAR': 'from-emerald-400 to-green-500',
  'OÍR': 'from-amber-400 to-orange-500',
  'OLER': 'from-rose-400 to-pink-500',
  'SABOREAR': 'from-violet-400 to-purple-500',
};

// ============================================================================
// COMPONENTE PRINCIPAL
// ============================================================================

export const GroundingExercise: React.FC = () => {
  const navigate = useNavigate();
  const userId = useAppStore((state) => state.userId);

  // Estado del flujo
  const [flowPhase, setFlowPhase] = useState<FlowPhase>('intro');
  const [sessionId, setSessionId] = useState<number | null>(null);

  // Estado del check-in
  const [anxietyBefore, setAnxietyBefore] = useState<number>(5);

  // Estado del ejercicio
  const [currentSenseIndex, setCurrentSenseIndex] = useState(0);
  const [responses, setResponses] = useState<string[][]>([[], [], [], [], []]);
  const [currentInput, setCurrentInput] = useState('');

  // Estado del completado
  const [anxietyAfter, setAnxietyAfter] = useState<number>(3);
  const [feltCalmer, setFeltCalmer] = useState<boolean | null>(null);

  // Obtener sentido actual
  const currentSense = GROUNDING_SENSES[currentSenseIndex];
  const currentResponses = responses[currentSenseIndex] || [];
  const isCurrentSenseComplete = currentResponses.length >= currentSense?.count;

  // ============================================================================
  // HANDLERS
  // ============================================================================

  const handleStartExercise = async () => {
    if (!userId) return;

    const id = await startRelaxationSession(
      userId,
      'grounding',
      '5-4-3-2-1',
      anxietyBefore
    );
    setSessionId(id);
    setFlowPhase('exercise');
  };

  const handleAddResponse = () => {
    if (!currentInput.trim()) return;
    if (currentResponses.length >= currentSense.count) return;

    const newResponses = [...responses];
    newResponses[currentSenseIndex] = [...currentResponses, currentInput.trim()];
    setResponses(newResponses);
    setCurrentInput('');
  };

  const handleRemoveResponse = (index: number) => {
    const newResponses = [...responses];
    newResponses[currentSenseIndex] = currentResponses.filter((_, i) => i !== index);
    setResponses(newResponses);
  };

  const handleNextSense = () => {
    if (currentSenseIndex < GROUNDING_SENSES.length - 1) {
      setCurrentSenseIndex(currentSenseIndex + 1);
      setCurrentInput('');
    } else {
      // Completado
      setFlowPhase('complete');
    }
  };

  const handleComplete = async () => {
    if (!sessionId) return;

    // Calcular duración aproximada (30s por sentido)
    const duration = GROUNDING_SENSES.length * 30;

    // Flatten responses para guardar
    const allResponses = responses.flat();

    await completeRelaxationSession(sessionId, {
      duration,
      completed: true,
      anxietyAfter,
      feltCalmer: feltCalmer === true,
      wouldRepeat: feltCalmer !== false,
      groundingResponses: allResponses,
    });

    navigate('/relax');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddResponse();
    }
  };

  // ============================================================================
  // RENDERS
  // ============================================================================

  // Fase: Introducción
  if (flowPhase === 'intro') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-green-100 flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-500 to-green-600 text-white p-6">
          <button
            onClick={() => navigate('/relax')}
            className="flex items-center gap-2 text-white/80 hover:text-white mb-4"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Volver</span>
          </button>

          <div className="flex items-center gap-3">
            <TreePine className="w-8 h-8" />
            <div>
              <h1 className="text-xl font-bold">Anclaje 5-4-3-2-1</h1>
              <p className="text-white/80 text-sm">Vuelve al momento presente</p>
            </div>
          </div>
        </div>

        <div className="flex-1 p-6 flex flex-col justify-between">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl p-6 shadow-md mb-6"
            >
              <h2 className="font-semibold text-gray-800 mb-4">¿Cómo funciona?</h2>
              <p className="text-gray-600 mb-4">
                Esta técnica usa tus 5 sentidos para anclarte al presente,
                alejándote de pensamientos ansiosos o abrumadores.
              </p>

              <div className="space-y-3">
                {GROUNDING_SENSES.map((sense, index) => (
                  <motion.div
                    key={sense.sense}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center gap-3"
                  >
                    <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${SENSE_COLORS[sense.sense]}
                      flex items-center justify-center text-white`}>
                      {sense.count}
                    </div>
                    <div>
                      <p className="font-medium text-gray-800">
                        {sense.count} cosas que puedas {sense.sense}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="bg-emerald-50 rounded-xl p-4 border border-emerald-200"
            >
              <p className="text-emerald-700 text-sm text-center">
                🌱 Tómate tu tiempo. No hay prisa.
              </p>
            </motion.div>
          </div>

          <Button
            onClick={() => setFlowPhase('checkin')}
            className="w-full"
          >
            Comenzar
          </Button>
        </div>
      </div>
    );
  }

  // Fase: Check-in
  if (flowPhase === 'checkin') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-green-100 flex flex-col">
        <div className="bg-gradient-to-r from-emerald-500 to-green-600 text-white p-6">
          <h1 className="text-xl font-bold">¿Cómo te sientes ahora?</h1>
          <p className="text-white/80 text-sm mt-1">
            Esto nos ayuda a medir tu progreso
          </p>
        </div>

        <div className="flex-1 p-6 flex flex-col justify-between">
          <div>
            <p className="text-center text-gray-600 mb-8">
              En una escala del 1 al 10, ¿qué tan ansioso/a o desconectado/a te sientes?
            </p>

            <div className="flex justify-between items-center mb-4">
              <span className="text-sm text-gray-500">Muy presente</span>
              <span className="text-sm text-gray-500">Muy ansioso</span>
            </div>

            <div className="flex gap-2">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((value) => (
                <button
                  key={value}
                  onClick={() => setAnxietyBefore(value)}
                  className={`flex-1 py-3 rounded-lg font-medium text-sm transition-all ${
                    anxietyBefore === value
                      ? 'bg-emerald-500 text-white shadow-md scale-110'
                      : 'bg-white text-gray-600 border border-gray-200'
                  }`}
                >
                  {value}
                </button>
              ))}
            </div>

            <p className="text-center text-2xl mt-8">
              {anxietyBefore <= 3 ? '🌳' : anxietyBefore <= 5 ? '🌿' : anxietyBefore <= 7 ? '🍂' : '🌪️'}
            </p>
          </div>

          <Button onClick={handleStartExercise} className="w-full">
            <TreePine className="w-5 h-5 mr-2" />
            Empezar Anclaje
          </Button>
        </div>
      </div>
    );
  }

  // Fase: Ejercicio
  if (flowPhase === 'exercise' && currentSense) {
    const progress = ((currentSenseIndex + (currentResponses.length / currentSense.count)) / GROUNDING_SENSES.length) * 100;

    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 via-emerald-900 to-slate-900 flex flex-col">
        {/* Decoración */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl -top-20 -right-20" />
          <div className="absolute w-96 h-96 bg-green-500/10 rounded-full blur-3xl -bottom-20 -left-20" />
        </div>

        {/* Barra de progreso */}
        <div className="relative z-10 p-4">
          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-emerald-400 to-green-500"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
          <div className="flex justify-between mt-2">
            {GROUNDING_SENSES.map((sense, index) => (
              <div
                key={sense.sense}
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold
                  ${index < currentSenseIndex
                    ? 'bg-emerald-500 text-white'
                    : index === currentSenseIndex
                      ? 'bg-white text-emerald-600'
                      : 'bg-white/10 text-white/50'
                  }`}
              >
                {index < currentSenseIndex ? <Check className="w-4 h-4" /> : sense.count}
              </div>
            ))}
          </div>
        </div>

        {/* Contenido principal */}
        <div className="relative z-10 flex-1 p-6 flex flex-col">
          {/* Prompt */}
          <motion.div
            key={currentSenseIndex}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <div className={`w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br ${SENSE_COLORS[currentSense.sense]}
              flex items-center justify-center text-white shadow-lg`}>
              <span className="text-3xl">{currentSense.emoji}</span>
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">
              {currentSense.count} cosas que puedes {currentSense.sense}
            </h2>
            <p className="text-white/70">
              {currentSense.prompt}
            </p>
          </motion.div>

          {/* Lista de respuestas */}
          <div className="flex-1 space-y-3 mb-4">
            <AnimatePresence>
              {currentResponses.map((response, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="bg-white/10 backdrop-blur-sm rounded-xl p-4 flex items-center gap-3"
                >
                  <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${SENSE_COLORS[currentSense.sense]}
                    flex items-center justify-center text-white text-sm font-bold`}>
                    {index + 1}
                  </div>
                  <span className="flex-1 text-white">{response}</span>
                  <button
                    onClick={() => handleRemoveResponse(index)}
                    className="text-white/50 hover:text-white"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Espacios vacíos */}
            {Array.from({ length: currentSense.count - currentResponses.length }).map((_, index) => (
              <div
                key={`empty-${index}`}
                className="border-2 border-dashed border-white/20 rounded-xl p-4 flex items-center gap-3"
              >
                <div className="w-8 h-8 rounded-full border-2 border-white/20
                  flex items-center justify-center text-white/30 text-sm font-bold">
                  {currentResponses.length + index + 1}
                </div>
                <span className="text-white/30">...</span>
              </div>
            ))}
          </div>

          {/* Input */}
          {!isCurrentSenseComplete && (
            <div className="flex gap-2 mb-4">
              <input
                type="text"
                value={currentInput}
                onChange={(e) => setCurrentInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder={`¿Qué puedes ${currentSense.sense.toLowerCase()}?`}
                className="flex-1 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl
                  px-4 py-3 text-white placeholder-white/40 focus:outline-none focus:border-emerald-400"
                autoFocus
              />
              <button
                onClick={handleAddResponse}
                disabled={!currentInput.trim()}
                className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all
                  ${currentInput.trim()
                    ? 'bg-emerald-500 text-white'
                    : 'bg-white/10 text-white/30'
                  }`}
              >
                <Plus className="w-6 h-6" />
              </button>
            </div>
          )}

          {/* Botón siguiente */}
          {isCurrentSenseComplete && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Button onClick={handleNextSense} className="w-full">
                {currentSenseIndex < GROUNDING_SENSES.length - 1 ? (
                  <>
                    Siguiente <ChevronRight className="w-5 h-5 ml-2" />
                  </>
                ) : (
                  <>
                    <Check className="w-5 h-5 mr-2" /> Completar
                  </>
                )}
              </Button>
            </motion.div>
          )}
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
          <p className="text-white/80 text-sm mt-1">
            Has vuelto al momento presente
          </p>
        </div>

        <div className="flex-1 p-6 flex flex-col justify-between">
          <div>
            {/* Resumen visual */}
            <div className="bg-white rounded-2xl p-5 shadow-md mb-6">
              <div className="text-center mb-4">
                <span className="text-4xl block mb-2">🌳</span>
                <h3 className="font-semibold text-gray-800">Anclaje 5-4-3-2-1</h3>
                <p className="text-sm text-gray-500 mt-1">
                  Identificaste {responses.flat().length} elementos
                </p>
              </div>

              {/* Mini resumen por sentido */}
              <div className="space-y-2">
                {GROUNDING_SENSES.map((sense, index) => (
                  <div key={sense.sense} className="flex items-center gap-2">
                    <span>{sense.emoji}</span>
                    <span className="text-sm text-gray-600">
                      {responses[index]?.slice(0, 2).join(', ')}
                      {responses[index]?.length > 2 && '...'}
                    </span>
                  </div>
                ))}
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
                ¿Te sientes más presente?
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
                  Sí 🌳
                </button>
                <button
                  onClick={() => setFeltCalmer(false)}
                  className={`flex-1 py-4 rounded-xl text-lg transition-all ${
                    feltCalmer === false
                      ? 'bg-amber-500 text-white shadow-md'
                      : 'bg-white text-gray-600 border border-gray-200'
                  }`}
                >
                  No mucho 🍂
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

export default GroundingExercise;
