/**
 * ============================================================================
 * COMPONENTE: Reestructuración Cognitiva (Reencuadre)
 * ============================================================================
 *
 * Muestra un pensamiento bloqueante probable y ofrece una perspectiva
 * alternativa de forma accesible y no clínica.
 *
 * NO es terapia, es "reencuadre" práctico.
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, Lightbulb, ArrowRight, RefreshCw, X } from 'lucide-react';
import { Button } from '../../../shared/components/Button';
import {
  getCognitiveReframe,
  detectBlockingThought,
  type BlockingThought
} from '../../../services/tccTechniques';
import type { Barrier } from '../types';

interface CognitiveReframeProps {
  barrier: Barrier;
  onAccept: (thoughtId: string) => void;
  onDismiss: () => void;
  onTryAnother: () => void;
}

export const CognitiveReframe: React.FC<CognitiveReframeProps> = ({
  barrier,
  onAccept,
  onDismiss,
  onTryAnother
}) => {
  const [phase, setPhase] = useState<'thought' | 'reframe' | 'action'>('thought');
  const [currentThought, setCurrentThought] = useState<BlockingThought | null>(null);
  const [thoughts] = useState(() => detectBlockingThought(barrier));
  const [thoughtIndex, setThoughtIndex] = useState(0);

  // Inicializar con el primer pensamiento
  React.useEffect(() => {
    if (thoughts.length > 0 && !currentThought) {
      setCurrentThought(thoughts[0]);
    }
  }, [thoughts, currentThought]);

  const handleShowReframe = () => {
    setPhase('reframe');
  };

  const handleShowAction = () => {
    setPhase('action');
  };

  const handleAccept = () => {
    if (currentThought) {
      onAccept(currentThought.id);
    }
  };

  const handleTryAnother = () => {
    const nextIndex = (thoughtIndex + 1) % thoughts.length;
    setThoughtIndex(nextIndex);
    setCurrentThought(thoughts[nextIndex]);
    setPhase('thought');
    onTryAnother();
  };

  if (!currentThought) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="bg-white rounded-3xl shadow-xl overflow-hidden"
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-500 to-indigo-500 p-4 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Brain className="w-5 h-5" />
            <span className="font-medium text-sm">Reencuadre mental</span>
          </div>
          <button
            onClick={onDismiss}
            className="p-1 hover:bg-white/20 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="p-6">
        <AnimatePresence mode="wait">
          {/* FASE 1: Mostrar el pensamiento bloqueante */}
          {phase === 'thought' && (
            <motion.div
              key="thought"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <div className="text-center mb-4">
                <span className="text-4xl">{currentThought.emoji}</span>
              </div>

              <p className="text-sm text-gray-500 text-center mb-2">
                ¿Te suena familiar este pensamiento?
              </p>

              <div className="bg-red-50 border-l-4 border-red-400 rounded-r-xl p-4 mb-4">
                <p className="text-red-800 font-medium italic">
                  "{currentThought.thought}"
                </p>
              </div>

              <div className="flex gap-2 mt-6">
                <button
                  onClick={handleTryAnother}
                  className="flex-1 p-3 border rounded-xl text-gray-600 hover:bg-gray-50 flex items-center justify-center gap-2"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>No, otro</span>
                </button>
                <Button onClick={handleShowReframe} className="flex-1">
                  <span>Sí, ¿qué hago?</span>
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </motion.div>
          )}

          {/* FASE 2: Mostrar el reencuadre */}
          {phase === 'reframe' && (
            <motion.div
              key="reframe"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <div className="text-center mb-4">
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', delay: 0.1 }}
                >
                  <Lightbulb className="w-12 h-12 text-amber-400 mx-auto" />
                </motion.div>
              </div>

              <p className="text-sm text-gray-500 text-center mb-2">
                Otra forma de verlo:
              </p>

              <div className="bg-gradient-to-r from-amber-50 to-yellow-50 border-l-4 border-amber-400 rounded-r-xl p-4 mb-4">
                <p className="text-amber-900 font-medium">
                  {currentThought.response}
                </p>
              </div>

              <div className="bg-purple-50 rounded-xl p-3 mb-4">
                <p className="text-xs text-purple-600 text-center">
                  Este es un patrón llamado <strong>"{getPatternName(currentThought.pattern)}"</strong>.
                  Es muy común y tiene solución.
                </p>
              </div>

              <Button onClick={handleShowAction} className="w-full">
                <span>¿Qué puedo hacer?</span>
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </motion.div>
          )}

          {/* FASE 3: Mostrar la acción sugerida */}
          {phase === 'action' && (
            <motion.div
              key="action"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <div className="text-center mb-4">
                <motion.span
                  className="text-5xl inline-block"
                  animate={{
                    y: [0, -10, 0],
                  }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    ease: 'easeInOut'
                  }}
                >
                  🚀
                </motion.span>
              </div>

              <p className="text-sm text-gray-500 text-center mb-2">
                Tu siguiente paso:
              </p>

              <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl p-4 mb-6">
                <p className="text-green-800 font-semibold text-center text-lg">
                  {currentThought.action}
                </p>
              </div>

              <div className="space-y-3">
                <Button onClick={handleAccept} className="w-full" size="lg">
                  Vamos a intentarlo
                </Button>
                <button
                  onClick={onDismiss}
                  className="w-full p-3 text-gray-500 hover:text-gray-700 text-sm"
                >
                  Lo tendré en cuenta para después
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

// Helper para nombres de patrones en español
function getPatternName(pattern: string): string {
  const names: Record<string, string> = {
    'all_or_nothing': 'Todo o nada',
    'fortune_telling': 'Adivinar el futuro',
    'magnification': 'Magnificación',
    'should_statements': 'Exigencias',
    'emotional_reasoning': 'Razonamiento emocional',
    'mind_reading': 'Leer mentes'
  };
  return names[pattern] || pattern;
}

// ============================================================================
// Componente compacto para mostrar inline en otras pantallas
// ============================================================================

interface CognitiveReframeInlineProps {
  barrier: Barrier;
  onExpand?: () => void;
}

export const CognitiveReframeInline: React.FC<CognitiveReframeInlineProps> = ({
  barrier,
  onExpand
}) => {
  const reframe = getCognitiveReframe(barrier);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-r from-purple-50 to-indigo-50 rounded-xl p-4 border border-purple-100"
    >
      <div className="flex items-start gap-3">
        <div className="p-2 bg-purple-100 rounded-lg">
          <Brain className="w-5 h-5 text-purple-600" />
        </div>
        <div className="flex-1">
          <p className="text-sm text-purple-600 mb-1">
            💭 Quizás estás pensando:
          </p>
          <p className="text-sm text-purple-900 font-medium italic mb-2">
            "{reframe.possibleThought}"
          </p>
          <p className="text-sm text-purple-700">
            ↳ {reframe.reframe}
          </p>
          {onExpand && (
            <button
              onClick={onExpand}
              className="text-xs text-purple-500 hover:text-purple-700 mt-2 flex items-center gap-1"
            >
              <span>Ver más</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
};
