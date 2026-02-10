/**
 * TCCAssistant - Asistente TCC Inteligente
 *
 * Componente que permite al usuario expresar sus problemas, pensamientos
 * o emociones de forma libre y recibe recomendaciones TCC personalizadas.
 */

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  MessageCircle,
  Send,
  Sparkles,
  Heart,
  Brain,
  ChevronRight,
  AlertTriangle,
  X,
  Lightbulb,
  RefreshCw,
} from 'lucide-react';

import {
  analyzeText,
  type TextAnalysisResult,
} from '../../../services/TextAnalysisService';
import { TCC_TECHNIQUES_INFO } from '../../../services/TCCEngine';
import type { TCCTechnique, ThoughtEmotion } from '../../../db/database';

// ============================================================================
// TIPOS
// ============================================================================

interface TCCAssistantProps {
  isOpen: boolean;
  onClose: () => void;
}

// ============================================================================
// CONSTANTES
// ============================================================================

const EMOTION_EMOJI: Record<ThoughtEmotion, string> = {
  anxious: '😰',
  sad: '😢',
  frustrated: '😤',
  guilty: '😔',
  overwhelmed: '🌊',
  angry: '😠',
  hopeless: '💔',
  ashamed: '😳',
};

const PLACEHOLDER_EXAMPLES = [
  'Me siento abrumado con todo lo que tengo que hacer...',
  'No puedo dejar de preocuparme por el futuro...',
  'Me cuesta empezar cualquier tarea, siempre lo postergo...',
  'Siento que nada de lo que hago es suficiente...',
  'Estoy muy ansioso por una situación en el trabajo...',
];

const TECHNIQUE_ROUTES: Record<TCCTechnique, string> = {
  behavioral_activation: '/route/overwhelmed',
  gradual_exposure: '/workshop/exposure',
  cognitive_restructuring: '/library/detective',
  activity_scheduling: '/workshop/schedule',
  functional_analysis: '/library/analysis',
  micro_tasks: '/my-tasks',
  momentum_building: '/route/hardtostart',
  self_compassion: '/library/compassion',
  problem_solving: '/workshop/problem-solving',
  relaxation: '/relax',
};

// ============================================================================
// COMPONENTE PRINCIPAL
// ============================================================================

export const TCCAssistant: React.FC<TCCAssistantProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [inputText, setInputText] = useState('');
  const [analysis, setAnalysis] = useState<TextAnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [placeholder, setPlaceholder] = useState(PLACEHOLDER_EXAMPLES[0]);
  const [showResults, setShowResults] = useState(false);

  // Rotar placeholder
  useEffect(() => {
    const interval = setInterval(() => {
      setPlaceholder(PLACEHOLDER_EXAMPLES[Math.floor(Math.random() * PLACEHOLDER_EXAMPLES.length)]);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Focus en textarea al abrir
  useEffect(() => {
    if (isOpen && textareaRef.current) {
      setTimeout(() => textareaRef.current?.focus(), 300);
    }
  }, [isOpen]);

  const handleAnalyze = () => {
    if (inputText.trim().length < 10) return;

    setIsAnalyzing(true);

    // Simular un pequeño delay para UX
    setTimeout(() => {
      const result = analyzeText(inputText);
      setAnalysis(result);
      setIsAnalyzing(false);
      setShowResults(true);
    }, 800);
  };

  const handleTechniqueSelect = (technique: TCCTechnique) => {
    const route = TECHNIQUE_ROUTES[technique];
    onClose();
    navigate(route);
  };

  const handleReset = () => {
    setInputText('');
    setAnalysis(null);
    setShowResults(false);
    textareaRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      handleAnalyze();
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center"
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '100%', opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl max-h-[90vh] overflow-hidden flex flex-col"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-600 to-indigo-600 px-5 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                <MessageCircle className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-white font-bold text-lg">Asistente TCC</h2>
                <p className="text-white/80 text-xs">Cuéntame qué te pasa</p>
              </div>
            </div>
            <motion.button
              onClick={onClose}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center"
            >
              <X className="w-5 h-5 text-white" />
            </motion.button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-5">
            <AnimatePresence mode="wait">
              {!showResults ? (
                // Input View
                <motion.div
                  key="input"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <p className="text-gray-600 mb-4 text-sm">
                    Escribe lo que te preocupa, cómo te sientes, o qué situación te está
                    afectando. Analizaré tu texto y te sugeriré las mejores técnicas TCC.
                  </p>

                  <div className="relative mb-4">
                    <textarea
                      ref={textareaRef}
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder={placeholder}
                      className="w-full h-40 p-4 border-2 border-gray-200 rounded-2xl resize-none
                        focus:border-purple-400 focus:ring-4 focus:ring-purple-100 outline-none
                        text-gray-700 placeholder-gray-400 transition-all"
                    />
                    <span className="absolute bottom-3 right-3 text-xs text-gray-400">
                      {inputText.length} caracteres
                    </span>
                  </div>

                  <motion.button
                    onClick={handleAnalyze}
                    disabled={inputText.trim().length < 10 || isAnalyzing}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className={`
                      w-full py-4 rounded-xl font-semibold flex items-center justify-center gap-2
                      transition-all
                      ${inputText.trim().length < 10
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        : 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg'
                      }
                    `}
                  >
                    {isAnalyzing ? (
                      <>
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        >
                          <RefreshCw className="w-5 h-5" />
                        </motion.div>
                        Analizando...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-5 h-5" />
                        Analizar y recomendar
                      </>
                    )}
                  </motion.button>

                  <p className="text-center text-xs text-gray-400 mt-3">
                    Presiona Ctrl+Enter para enviar
                  </p>
                </motion.div>
              ) : (
                // Results View
                <motion.div
                  key="results"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  {/* Safety Warning */}
                  {analysis?.safetyFlags.needsSupport && (
                    <motion.div
                      initial={{ scale: 0.95 }}
                      animate={{ scale: 1 }}
                      className="bg-red-50 border-2 border-red-200 rounded-xl p-4"
                    >
                      <div className="flex items-start gap-3">
                        <AlertTriangle className="w-6 h-6 text-red-500 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-red-700">Mensaje importante</p>
                          <p className="text-red-600 text-sm mt-1">
                            Parece que estás pasando por un momento muy difícil.
                            Te recomiendo hablar con un profesional de salud mental.
                            No tienes que pasar por esto solo/a.
                          </p>
                          <p className="text-red-500 text-xs mt-2">
                            Línea de crisis: 024 (España) | Teléfono de la Esperanza: 717 003 717
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* Validation Message */}
                  <div className="bg-gradient-to-r from-purple-50 to-indigo-50 rounded-xl p-4">
                    <div className="flex items-start gap-3">
                      <Heart className="w-5 h-5 text-purple-500 flex-shrink-0 mt-0.5" />
                      <p className="text-purple-800 text-sm leading-relaxed">
                        {analysis?.validationMessage}
                      </p>
                    </div>
                  </div>

                  {/* Detected Emotions */}
                  {analysis && analysis.emotions.length > 0 && (
                    <div>
                      <h3 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                        <Lightbulb className="w-4 h-4 text-yellow-500" />
                        He detectado estas emociones
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {analysis.emotions.slice(0, 3).map(({ emotion, confidence }) => (
                          <span
                            key={emotion}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 rounded-full text-sm"
                          >
                            <span>{EMOTION_EMOJI[emotion]}</span>
                            <span className="text-gray-700 capitalize">{emotion}</span>
                            <span className="text-gray-400 text-xs">
                              {Math.round(confidence * 100)}%
                            </span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Cognitive Patterns */}
                  {analysis && analysis.cognitivePatterns.length > 0 && (
                    <div>
                      <h3 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                        <Brain className="w-4 h-4 text-indigo-500" />
                        Patrones de pensamiento identificados
                      </h3>
                      <div className="space-y-2">
                        {analysis.cognitivePatterns.slice(0, 2).map(({ pattern, evidence }) => (
                          <div
                            key={pattern}
                            className="bg-indigo-50 rounded-lg p-3"
                          >
                            <p className="font-medium text-indigo-800 text-sm capitalize">
                              {pattern.replace(/_/g, ' ')}
                            </p>
                            <p className="text-indigo-600 text-xs mt-1">
                              Detectado por: "{evidence.slice(0, 2).join('", "')}"
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Recommended Techniques */}
                  {analysis && analysis.recommendedTechniques.length > 0 && (
                    <div>
                      <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-purple-500" />
                        Técnicas TCC recomendadas para ti
                      </h3>
                      <div className="space-y-2">
                        {analysis.recommendedTechniques.map((rec, index) => {
                          const techInfo = TCC_TECHNIQUES_INFO[rec.technique];
                          return (
                            <motion.button
                              key={rec.technique}
                              onClick={() => handleTechniqueSelect(rec.technique)}
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: index * 0.1 }}
                              whileHover={{ scale: 1.02, x: 5 }}
                              className={`
                                w-full p-4 rounded-xl text-left flex items-center gap-4
                                transition-all
                                ${index === 0
                                  ? 'bg-gradient-to-r from-purple-500 to-indigo-500 text-white shadow-lg'
                                  : 'bg-gray-50 hover:bg-gray-100'
                                }
                              `}
                            >
                              <span className="text-3xl">{techInfo?.emoji}</span>
                              <div className="flex-1">
                                <p className={`font-semibold ${index === 0 ? 'text-white' : 'text-gray-800'}`}>
                                  {techInfo?.name}
                                </p>
                                <p className={`text-sm ${index === 0 ? 'text-white/80' : 'text-gray-500'}`}>
                                  {rec.reason}
                                </p>
                                <p className={`text-xs mt-1 ${index === 0 ? 'text-white/60' : 'text-gray-400'}`}>
                                  ~{rec.estimatedMinutes} minutos
                                </p>
                              </div>
                              <ChevronRight className={`w-5 h-5 ${index === 0 ? 'text-white' : 'text-gray-400'}`} />
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Follow-up Questions */}
                  {analysis && analysis.followUpQuestions.length > 0 && (
                    <div className="bg-yellow-50 rounded-xl p-4">
                      <h3 className="text-sm font-semibold text-yellow-800 mb-2">
                        💭 Preguntas para reflexionar
                      </h3>
                      <ul className="space-y-2">
                        {analysis.followUpQuestions.map((question, i) => (
                          <li key={i} className="text-yellow-700 text-sm">
                            • {question}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Reset Button */}
                  <motion.button
                    onClick={handleReset}
                    whileHover={{ scale: 1.02 }}
                    className="w-full py-3 border-2 border-gray-200 rounded-xl text-gray-600 font-medium
                      hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Escribir algo nuevo
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default TCCAssistant;
