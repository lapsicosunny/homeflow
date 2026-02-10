/**
 * ============================================================================
 * COMPONENTE: Exposición Gradual
 * ============================================================================
 *
 * Guía al usuario a través de pasos graduales para enfrentar
 * espacios que le generan ansiedad o resistencia.
 *
 * Flujo: Observar → Acercarse → Tocar → Actuar → Completar
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, MapPin, Hand, Play, CheckCircle, ArrowRight, Heart } from 'lucide-react';
import { Button } from '../../../shared/components/Button';
import {
  getExposureSteps,
  getExposureValidation,
  type ExposureLevel,
  type ExposureStep
} from '../../../services/tccTechniques';

interface GradualExposureProps {
  space: string;
  spaceName: string;
  initialLevel?: ExposureLevel;
  onComplete: (finalLevel: ExposureLevel, feeling: 'better' | 'same' | 'worse') => void;
  onSkip: () => void;
}

const levelIcons: Record<ExposureLevel, React.ReactNode> = {
  observe: <Eye className="w-6 h-6" />,
  approach: <MapPin className="w-6 h-6" />,
  touch: <Hand className="w-6 h-6" />,
  act: <Play className="w-6 h-6" />,
  complete: <CheckCircle className="w-6 h-6" />
};

const levelColors: Record<ExposureLevel, string> = {
  observe: 'from-blue-400 to-blue-500',
  approach: 'from-cyan-400 to-cyan-500',
  touch: 'from-teal-400 to-teal-500',
  act: 'from-green-400 to-green-500',
  complete: 'from-emerald-400 to-emerald-500'
};

export const GradualExposure: React.FC<GradualExposureProps> = ({
  space,
  spaceName,
  initialLevel = 'observe',
  onComplete,
  onSkip
}) => {
  const steps = getExposureSteps(space);
  const levels: ExposureLevel[] = ['observe', 'approach', 'touch', 'act', 'complete'];

  const initialIndex = levels.indexOf(initialLevel);
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [phase, setPhase] = useState<'intro' | 'doing' | 'check' | 'validation'>('intro');
  const [feeling, setFeeling] = useState<'better' | 'same' | 'worse' | null>(null);

  const currentStep = steps[currentIndex];
  const currentLevel = levels[currentIndex];
  const progress = ((currentIndex + 1) / steps.length) * 100;

  const handleStartStep = () => {
    setPhase('doing');
  };

  const handleStepDone = () => {
    setPhase('check');
  };

  const handleFeeling = (f: 'better' | 'same' | 'worse') => {
    setFeeling(f);
    setPhase('validation');
  };

  const handleContinue = () => {
    if (currentIndex < steps.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setPhase('intro');
      setFeeling(null);
    } else {
      // Completado todos los niveles
      onComplete(currentLevel, feeling!);
    }
  };

  const handleStopHere = () => {
    onComplete(currentLevel, feeling!);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-teal-50 p-4">
      <div className="max-w-lg mx-auto">
        {/* Header con progreso */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-600">
              Exposición gradual: {spaceName}
            </span>
            <span className="text-sm font-medium text-gray-600">
              Paso {currentIndex + 1}/{steps.length}
            </span>
          </div>

          {/* Barra de progreso con niveles */}
          <div className="relative">
            <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
              <motion.div
                className={`h-full bg-gradient-to-r ${levelColors[currentLevel]}`}
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>

            {/* Indicadores de nivel */}
            <div className="flex justify-between mt-2">
              {levels.map((level, idx) => (
                <div
                  key={level}
                  className={`flex flex-col items-center ${
                    idx <= currentIndex ? 'text-teal-600' : 'text-gray-400'
                  }`}
                >
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${
                    idx < currentIndex
                      ? 'bg-teal-500 text-white'
                      : idx === currentIndex
                        ? 'bg-teal-100 border-2 border-teal-500'
                        : 'bg-gray-200'
                  }`}>
                    {idx < currentIndex ? '✓' : idx + 1}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        <AnimatePresence mode="wait">
          {/* FASE: INTRO */}
          {phase === 'intro' && (
            <motion.div
              key="intro"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-white rounded-3xl shadow-xl p-6"
            >
              <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${levelColors[currentLevel]} flex items-center justify-center text-white mb-4 mx-auto`}>
                {levelIcons[currentLevel]}
              </div>

              <h2 className="text-xl font-bold text-center text-gray-800 mb-2">
                {currentLevel === 'observe' && 'Solo observa'}
                {currentLevel === 'approach' && 'Acércate'}
                {currentLevel === 'touch' && 'Toca algo'}
                {currentLevel === 'act' && 'Actúa'}
                {currentLevel === 'complete' && 'Completa'}
              </h2>

              <p className="text-gray-600 text-center mb-6">
                {currentStep.instruction}
              </p>

              <div className="bg-teal-50 rounded-xl p-4 mb-6">
                <p className="text-sm text-teal-700 flex items-start gap-2">
                  <span className="text-lg">💡</span>
                  <span>{currentStep.encouragement}</span>
                </p>
              </div>

              <div className="flex items-center justify-center gap-2 text-sm text-gray-500 mb-6">
                <span>⏱️</span>
                <span>Tiempo sugerido: {currentStep.duration}</span>
              </div>

              <div className="space-y-3">
                <Button onClick={handleStartStep} className="w-full" size="lg">
                  Estoy listo/a
                </Button>
                <button
                  onClick={onSkip}
                  className="w-full text-gray-500 text-sm hover:text-gray-700"
                >
                  Ahora no, quizás después
                </button>
              </div>
            </motion.div>
          )}

          {/* FASE: DOING */}
          {phase === 'doing' && (
            <motion.div
              key="doing"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={`bg-gradient-to-br ${levelColors[currentLevel]} rounded-3xl shadow-xl p-8 text-white`}
            >
              <div className="text-center">
                <motion.div
                  animate={{
                    scale: [1, 1.1, 1],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: 'easeInOut'
                  }}
                  className="text-6xl mb-6"
                >
                  {currentLevel === 'observe' && '👀'}
                  {currentLevel === 'approach' && '🚶'}
                  {currentLevel === 'touch' && '✋'}
                  {currentLevel === 'act' && '⚡'}
                  {currentLevel === 'complete' && '🎯'}
                </motion.div>

                <h2 className="text-2xl font-bold mb-4">
                  {currentLevel === 'observe' && 'Observando...'}
                  {currentLevel === 'approach' && 'Acercándote...'}
                  {currentLevel === 'touch' && 'Tocando...'}
                  {currentLevel === 'act' && 'Actuando...'}
                  {currentLevel === 'complete' && 'Completando...'}
                </h2>

                <p className="text-white/80 mb-8">
                  {currentStep.instruction}
                </p>

                <p className="text-sm text-white/60 mb-8">
                  Tómate tu tiempo. No hay prisa.
                </p>

                <Button
                  onClick={handleStepDone}
                  className="bg-white text-teal-600 hover:bg-gray-100"
                  size="lg"
                >
                  Ya lo hice
                </Button>
              </div>
            </motion.div>
          )}

          {/* FASE: CHECK */}
          {phase === 'check' && (
            <motion.div
              key="check"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-white rounded-3xl shadow-xl p-6"
            >
              <div className="text-center mb-6">
                <span className="text-5xl">🤔</span>
                <h2 className="text-xl font-bold text-gray-800 mt-4">
                  ¿Cómo te sientes ahora?
                </h2>
                <p className="text-gray-600 text-sm mt-2">
                  Comparado con antes de este paso
                </p>
              </div>

              <div className="space-y-3">
                <button
                  onClick={() => handleFeeling('better')}
                  className="w-full p-4 rounded-xl border-2 border-green-200 bg-green-50 hover:border-green-400 transition-all flex items-center gap-3"
                >
                  <span className="text-2xl">😊</span>
                  <div className="text-left">
                    <div className="font-semibold text-gray-800">Mejor</div>
                    <div className="text-sm text-gray-600">Menos ansiedad o más tranquilo/a</div>
                  </div>
                </button>

                <button
                  onClick={() => handleFeeling('same')}
                  className="w-full p-4 rounded-xl border-2 border-gray-200 bg-gray-50 hover:border-gray-400 transition-all flex items-center gap-3"
                >
                  <span className="text-2xl">😐</span>
                  <div className="text-left">
                    <div className="font-semibold text-gray-800">Igual</div>
                    <div className="text-sm text-gray-600">No noto cambio</div>
                  </div>
                </button>

                <button
                  onClick={() => handleFeeling('worse')}
                  className="w-full p-4 rounded-xl border-2 border-orange-200 bg-orange-50 hover:border-orange-400 transition-all flex items-center gap-3"
                >
                  <span className="text-2xl">😣</span>
                  <div className="text-left">
                    <div className="font-semibold text-gray-800">Más incómodo/a</div>
                    <div className="text-sm text-gray-600">Más ansiedad o incomodidad</div>
                  </div>
                </button>
              </div>
            </motion.div>
          )}

          {/* FASE: VALIDATION */}
          {phase === 'validation' && feeling && (
            <motion.div
              key="validation"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl shadow-xl p-6"
            >
              <div className="text-center mb-6">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', delay: 0.1 }}
                >
                  <Heart className="w-12 h-12 text-rose-400 mx-auto" />
                </motion.div>

                <h2 className="text-xl font-bold text-gray-800 mt-4 mb-4">
                  {feeling === 'better' && '¡Genial!'}
                  {feeling === 'same' && 'Está bien'}
                  {feeling === 'worse' && 'Entiendo'}
                </h2>

                <div className="bg-teal-50 rounded-xl p-4 text-left">
                  <p className="text-teal-800">
                    {getExposureValidation(currentLevel, feeling)}
                  </p>
                </div>
              </div>

              {currentIndex < steps.length - 1 ? (
                <div className="space-y-3">
                  <p className="text-center text-gray-600 text-sm mb-4">
                    {currentStep.nextPrompt}
                  </p>

                  <Button onClick={handleContinue} className="w-full" size="lg">
                    <span>Sí, siguiente paso</span>
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>

                  <button
                    onClick={handleStopHere}
                    className="w-full p-3 text-gray-600 hover:text-gray-800 text-sm"
                  >
                    Prefiero parar aquí por hoy
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="bg-emerald-100 rounded-xl p-4 text-center">
                    <span className="text-3xl">🎉</span>
                    <p className="text-emerald-800 font-medium mt-2">
                      ¡Completaste todos los pasos de exposición!
                    </p>
                  </div>

                  <Button onClick={handleStopHere} className="w-full" size="lg">
                    Terminar
                  </Button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
