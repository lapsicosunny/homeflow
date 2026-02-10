/**
 * ThoughtDetectiveFlow - El Detective de Pensamientos
 *
 * Flujo guiado de reestructuración cognitiva gamificado.
 * El usuario actúa como detective investigando sus propios pensamientos.
 *
 * Fases:
 * 1. La Escena (Situación)
 * 2. La Pista Emocional (Emoción)
 * 3. El Sospechoso (Pensamiento Automático)
 * 4. La Investigación (Cuestionamiento Socrático)
 * 5. El Veredicto (Pensamiento Adaptativo)
 * 6. La Acción (Opcional)
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Search,
  AlertCircle,
  Heart,
  Brain,
  MessageCircle,
  CheckCircle,
  Sparkles,
  HelpCircle,
  ChevronRight,
  Lightbulb,
  Target,
  Flower2,
} from 'lucide-react';
import { Button } from '../../../shared/components/Button';
import { useAppStore } from '../../../shared/store';
import {
  ThoughtEmotion,
  SituationCategory,
  CognitivePattern,
  ThoughtRecord,
} from '../../../db/database';
import {
  createThoughtRecord,
  updateInvestigation,
  completeReframe,
  recordAction,
  detectCognitivePattern,
  COGNITIVE_PATTERNS,
  EMOTIONS_INFO,
  SITUATION_CATEGORIES,
  SOCRATIC_QUESTIONS,
  getBestQuestionsForPattern,
} from '../../../db/operations/thoughtRecords';

// ============================================================================
// TYPES
// ============================================================================

type Phase =
  | 'intro'
  | 'situation'
  | 'emotion'
  | 'thought'
  | 'investigate_1'
  | 'investigate_2'
  | 'investigate_3'
  | 'reframe'
  | 'action'
  | 'complete';

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export const ThoughtDetectiveFlow: React.FC = () => {
  const navigate = useNavigate();
  const userId = useAppStore((state) => state.userId);

  // Current phase
  const [phase, setPhase] = useState<Phase>('intro');

  // Record data
  const [recordId, setRecordId] = useState<number | null>(null);
  const [situation, setSituation] = useState('');
  const [situationCategory, setSituationCategory] = useState<SituationCategory | null>(null);
  const [emotion, setEmotion] = useState<ThoughtEmotion | null>(null);
  const [emotionIntensity, setEmotionIntensity] = useState(5);
  const [automaticThought, setAutomaticThought] = useState('');
  const [detectedPattern, setDetectedPattern] = useState<CognitivePattern | null>(null);

  // Investigation
  const [evidenceFor, setEvidenceFor] = useState('');
  const [evidenceAgainst, setEvidenceAgainst] = useState('');
  const [friendAdvice, setFriendAdvice] = useState('');
  const [currentQuestion, setCurrentQuestion] = useState('');
  const [questions, setQuestions] = useState<string[]>([]);

  // Reframe
  const [adaptiveThought, setAdaptiveThought] = useState('');
  const [emotionIntensityAfter, setEmotionIntensityAfter] = useState(5);

  // Action
  const [actionTaken, setActionTaken] = useState('');

  // ============================================================================
  // EFFECTS
  // ============================================================================

  useEffect(() => {
    if (detectedPattern && userId) {
      loadQuestions();
    }
  }, [detectedPattern, userId]);

  const loadQuestions = async () => {
    if (!detectedPattern || !userId) return;
    const bestQuestions = await getBestQuestionsForPattern(userId, detectedPattern);
    setQuestions(bestQuestions);
    if (bestQuestions.length > 0) {
      setCurrentQuestion(bestQuestions[0]);
    }
  };

  // ============================================================================
  // HANDLERS
  // ============================================================================

  const handleThoughtChange = (text: string) => {
    setAutomaticThought(text);
    const detection = detectCognitivePattern(text);
    if (detection) {
      setDetectedPattern(detection.pattern);
    }
  };

  const handleCreateRecord = async () => {
    if (!userId || !situationCategory || !emotion) return;

    const record = await createThoughtRecord(userId, {
      situation,
      situationCategory,
      emotion,
      emotionIntensityBefore: emotionIntensity,
      automaticThought,
    });

    setRecordId(record.id!);
    setDetectedPattern(record.detectedPattern);
    setPhase('investigate_1');
  };

  const handleSaveInvestigation = async () => {
    if (!recordId) return;

    await updateInvestigation(recordId, {
      evidenceFor,
      evidenceAgainst,
      friendAdvice,
    });

    setPhase('reframe');
  };

  const handleCompleteReframe = async () => {
    if (!recordId) return;

    await completeReframe(recordId, {
      adaptiveThought,
      emotionIntensityAfter,
    });

    setPhase('action');
  };

  const handleCompleteWithAction = async () => {
    if (!recordId) return;

    if (actionTaken) {
      await recordAction(recordId, actionTaken, true);
    }

    setPhase('complete');
  };

  const handleSkipAction = async () => {
    setPhase('complete');
  };

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-orange-50 p-4">
      <div className="max-w-lg mx-auto">
        {/* Header */}
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => {
            if (phase === 'intro') {
              navigate('/dashboard');
            } else if (phase === 'situation') {
              setPhase('intro');
            } else if (phase === 'emotion') {
              setPhase('situation');
            } else if (phase === 'thought') {
              setPhase('emotion');
            } else if (phase.startsWith('investigate')) {
              const num = parseInt(phase.split('_')[1]);
              if (num === 1) setPhase('thought');
              else setPhase(`investigate_${num - 1}` as Phase);
            } else if (phase === 'reframe') {
              setPhase('investigate_3');
            } else if (phase === 'action') {
              setPhase('reframe');
            } else {
              navigate('/library/garden');
            }
          }}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-6 mt-4"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Volver</span>
        </motion.button>

        {/* Progress Bar */}
        {phase !== 'intro' && phase !== 'complete' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mb-6"
          >
            <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
              <span>Progreso de la investigación</span>
              <span>
                {phase === 'situation' && '1/6'}
                {phase === 'emotion' && '2/6'}
                {phase === 'thought' && '3/6'}
                {phase.startsWith('investigate') && '4/6'}
                {phase === 'reframe' && '5/6'}
                {phase === 'action' && '6/6'}
              </span>
            </div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{
                  width:
                    phase === 'situation' ? '16%' :
                    phase === 'emotion' ? '33%' :
                    phase === 'thought' ? '50%' :
                    phase.startsWith('investigate') ? '66%' :
                    phase === 'reframe' ? '83%' :
                    '100%',
                }}
                className="h-full bg-gradient-to-r from-amber-400 to-orange-500 rounded-full"
              />
            </div>
          </motion.div>
        )}

        <AnimatePresence mode="wait">
          {/* ============================================ */}
          {/* INTRO */}
          {/* ============================================ */}
          {phase === 'intro' && (
            <motion.div
              key="intro"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="text-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', delay: 0.2 }}
                className="text-7xl mb-6"
              >
                🔍
              </motion.div>

              <h1 className="text-2xl font-bold text-gray-800 mb-3">
                El Detective de Pensamientos
              </h1>

              <p className="text-gray-600 mb-8 leading-relaxed">
                Cuando tenemos pensamientos negativos, a veces los aceptamos sin cuestionarlos.
                <br /><br />
                Hoy serás detective: investigarás tus pensamientos como si fueran casos por resolver.
              </p>

              <div className="bg-amber-50 rounded-2xl p-4 mb-8 text-left">
                <h3 className="font-semibold text-amber-800 mb-3 flex items-center gap-2">
                  <Search className="w-5 h-5" />
                  Tu misión:
                </h3>
                <ol className="space-y-2 text-amber-700 text-sm">
                  <li className="flex items-start gap-2">
                    <span className="font-bold">1.</span>
                    <span>Encontrar la escena del "crimen" (situación)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="font-bold">2.</span>
                    <span>Identificar la pista emocional</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="font-bold">3.</span>
                    <span>Capturar al sospechoso (pensamiento)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="font-bold">4.</span>
                    <span>Interrogarlo con preguntas clave</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="font-bold">5.</span>
                    <span>Dar el veredicto final</span>
                  </li>
                </ol>
              </div>

              <Button
                onClick={() => setPhase('situation')}
                className="w-full bg-gradient-to-r from-amber-500 to-orange-500"
              >
                <Search className="w-5 h-5 mr-2" />
                Comenzar investigación
              </Button>
            </motion.div>
          )}

          {/* ============================================ */}
          {/* SITUATION - La Escena */}
          {/* ============================================ */}
          {phase === 'situation' && (
            <motion.div
              key="situation"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="bg-white rounded-3xl shadow-xl p-6 mb-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
                    <AlertCircle className="w-5 h-5 text-amber-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-800">La Escena</h2>
                    <p className="text-sm text-gray-500">¿Qué situación te está afectando?</p>
                  </div>
                </div>

                {/* Category Selection */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tipo de situación:
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(Object.entries(SITUATION_CATEGORIES) as [SituationCategory, typeof SITUATION_CATEGORIES[SituationCategory]][])
                      .slice(0, 6)
                      .map(([key, info]) => (
                        <motion.button
                          key={key}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setSituationCategory(key)}
                          className={`p-3 rounded-xl border-2 text-center transition-all ${
                            situationCategory === key
                              ? 'border-amber-400 bg-amber-50'
                              : 'border-gray-200 hover:border-amber-200'
                          }`}
                        >
                          <span className="text-xl">{info.emoji}</span>
                          <p className="text-xs mt-1 text-gray-600">{info.label}</p>
                        </motion.button>
                      ))}
                  </div>
                </div>

                {/* Situation Description */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Describe la situación:
                  </label>
                  <textarea
                    value={situation}
                    onChange={(e) => setSituation(e.target.value)}
                    placeholder="Ej: Vi los platos sucios acumulados..."
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-amber-400 focus:outline-none transition-colors resize-none"
                    rows={3}
                  />
                </div>

                <Button
                  onClick={() => setPhase('emotion')}
                  disabled={!situationCategory || !situation.trim()}
                  className="w-full"
                >
                  Continuar
                  <ChevronRight className="w-5 h-5 ml-2" />
                </Button>
              </div>

              <p className="text-center text-sm text-gray-500">
                💡 Describe solo los hechos, sin juicios
              </p>
            </motion.div>
          )}

          {/* ============================================ */}
          {/* EMOTION - La Pista Emocional */}
          {/* ============================================ */}
          {phase === 'emotion' && (
            <motion.div
              key="emotion"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="bg-white rounded-3xl shadow-xl p-6 mb-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-pink-100 flex items-center justify-center">
                    <Heart className="w-5 h-5 text-pink-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-800">La Pista Emocional</h2>
                    <p className="text-sm text-gray-500">¿Cómo te hace sentir esto?</p>
                  </div>
                </div>

                {/* Emotion Selection */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Elige la emoción principal:
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {(Object.entries(EMOTIONS_INFO) as [ThoughtEmotion, typeof EMOTIONS_INFO[ThoughtEmotion]][]).map(
                      ([key, info]) => (
                        <motion.button
                          key={key}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setEmotion(key)}
                          className={`p-3 rounded-xl border-2 text-center transition-all ${
                            emotion === key
                              ? 'border-pink-400 bg-pink-50'
                              : 'border-gray-200 hover:border-pink-200'
                          }`}
                        >
                          <span className="text-2xl">{info.emoji}</span>
                          <p className="text-xs mt-1 text-gray-600">{info.label}</p>
                        </motion.button>
                      )
                    )}
                  </div>
                </div>

                {/* Intensity Slider */}
                {emotion && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="mb-6"
                  >
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      Intensidad: <span className="text-pink-600 font-bold">{emotionIntensity}/10</span>
                    </label>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      value={emotionIntensity}
                      onChange={(e) => setEmotionIntensity(parseInt(e.target.value))}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-pink-500"
                    />
                    <div className="flex justify-between text-xs text-gray-400 mt-1">
                      <span>Leve</span>
                      <span>Intensa</span>
                    </div>
                  </motion.div>
                )}

                <Button
                  onClick={() => setPhase('thought')}
                  disabled={!emotion}
                  className="w-full"
                >
                  Continuar
                  <ChevronRight className="w-5 h-5 ml-2" />
                </Button>
              </div>
            </motion.div>
          )}

          {/* ============================================ */}
          {/* THOUGHT - El Sospechoso */}
          {/* ============================================ */}
          {phase === 'thought' && (
            <motion.div
              key="thought"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="bg-white rounded-3xl shadow-xl p-6 mb-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                    <Brain className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-800">El Sospechoso</h2>
                    <p className="text-sm text-gray-500">¿Qué pensamiento cruzó por tu mente?</p>
                  </div>
                </div>

                <div className="mb-4">
                  <textarea
                    value={automaticThought}
                    onChange={(e) => handleThoughtChange(e.target.value)}
                    placeholder='Ej: "Nunca voy a poder mantener mi casa limpia"'
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-400 focus:outline-none transition-colors resize-none"
                    rows={3}
                  />
                </div>

                {/* Pattern Detection */}
                {detectedPattern && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-purple-50 rounded-xl p-4 mb-4"
                  >
                    <div className="flex items-start gap-3">
                      <span className="text-2xl">{COGNITIVE_PATTERNS[detectedPattern].emoji}</span>
                      <div>
                        <p className="font-semibold text-purple-800">
                          Patrón detectado: {COGNITIVE_PATTERNS[detectedPattern].name}
                        </p>
                        <p className="text-sm text-purple-600 mt-1">
                          {COGNITIVE_PATTERNS[detectedPattern].description}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}

                <Button
                  onClick={handleCreateRecord}
                  disabled={!automaticThought.trim()}
                  className="w-full"
                >
                  <Search className="w-5 h-5 mr-2" />
                  Iniciar investigación
                </Button>
              </div>

              <p className="text-center text-sm text-gray-500">
                💡 Escribe el pensamiento exacto, entre comillas mentales
              </p>
            </motion.div>
          )}

          {/* ============================================ */}
          {/* INVESTIGATE 1 - Evidencia a Favor */}
          {/* ============================================ */}
          {phase === 'investigate_1' && (
            <motion.div
              key="investigate_1"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="bg-white rounded-3xl shadow-xl p-6 mb-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                    <HelpCircle className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-800">Interrogatorio</h2>
                    <p className="text-sm text-gray-500">Pregunta 1 de 3</p>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-xl p-4 mb-4">
                  <p className="text-gray-600 italic">"{automaticThought}"</p>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    🔍 ¿Qué evidencia hay A FAVOR de este pensamiento?
                  </label>
                  <p className="text-xs text-gray-500 mb-2">
                    (¿Qué hechos concretos lo apoyan?)
                  </p>
                  <textarea
                    value={evidenceFor}
                    onChange={(e) => setEvidenceFor(e.target.value)}
                    placeholder="Ej: Esta semana no he limpiado tanto..."
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-400 focus:outline-none transition-colors resize-none"
                    rows={3}
                  />
                </div>

                <Button
                  onClick={() => setPhase('investigate_2')}
                  className="w-full"
                >
                  Siguiente pregunta
                  <ChevronRight className="w-5 h-5 ml-2" />
                </Button>
              </div>
            </motion.div>
          )}

          {/* ============================================ */}
          {/* INVESTIGATE 2 - Evidencia en Contra */}
          {/* ============================================ */}
          {phase === 'investigate_2' && (
            <motion.div
              key="investigate_2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="bg-white rounded-3xl shadow-xl p-6 mb-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                    <Lightbulb className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-800">Interrogatorio</h2>
                    <p className="text-sm text-gray-500">Pregunta 2 de 3</p>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-xl p-4 mb-4">
                  <p className="text-gray-600 italic">"{automaticThought}"</p>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    ✨ ¿Qué evidencia hay EN CONTRA de este pensamiento?
                  </label>
                  <p className="text-xs text-gray-500 mb-2">
                    (¿Hay algo que lo contradiga?)
                  </p>
                  <textarea
                    value={evidenceAgainst}
                    onChange={(e) => setEvidenceAgainst(e.target.value)}
                    placeholder="Ej: Ayer sí ordené el escritorio, la semana pasada limpié el baño..."
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-green-400 focus:outline-none transition-colors resize-none"
                    rows={3}
                  />
                </div>

                <Button
                  onClick={() => setPhase('investigate_3')}
                  className="w-full"
                >
                  Siguiente pregunta
                  <ChevronRight className="w-5 h-5 ml-2" />
                </Button>
              </div>
            </motion.div>
          )}

          {/* ============================================ */}
          {/* INVESTIGATE 3 - Consejo a un Amigo */}
          {/* ============================================ */}
          {phase === 'investigate_3' && (
            <motion.div
              key="investigate_3"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="bg-white rounded-3xl shadow-xl p-6 mb-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
                    <MessageCircle className="w-5 h-5 text-orange-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-800">Interrogatorio</h2>
                    <p className="text-sm text-gray-500">Pregunta 3 de 3</p>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-xl p-4 mb-4">
                  <p className="text-gray-600 italic">"{automaticThought}"</p>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    💬 Si un amigo pensara esto, ¿qué le dirías?
                  </label>
                  <p className="text-xs text-gray-500 mb-2">
                    (A veces somos más amables con otros que con nosotros mismos)
                  </p>
                  <textarea
                    value={friendAdvice}
                    onChange={(e) => setFriendAdvice(e.target.value)}
                    placeholder="Ej: Le diría que un día malo no significa que siempre sea así..."
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-orange-400 focus:outline-none transition-colors resize-none"
                    rows={3}
                  />
                </div>

                <Button
                  onClick={handleSaveInvestigation}
                  className="w-full"
                >
                  Ver veredicto
                  <Target className="w-5 h-5 ml-2" />
                </Button>
              </div>
            </motion.div>
          )}

          {/* ============================================ */}
          {/* REFRAME - El Veredicto */}
          {/* ============================================ */}
          {phase === 'reframe' && (
            <motion.div
              key="reframe"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="bg-white rounded-3xl shadow-xl p-6 mb-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-800">El Veredicto</h2>
                    <p className="text-sm text-gray-500">Hora de reformular el pensamiento</p>
                  </div>
                </div>

                {/* Summary of Investigation */}
                <div className="bg-gray-50 rounded-xl p-4 mb-4 space-y-2 text-sm">
                  <p><strong>Pensamiento original:</strong> "{automaticThought}"</p>
                  {evidenceFor && <p><strong>A favor:</strong> {evidenceFor}</p>}
                  {evidenceAgainst && <p><strong>En contra:</strong> {evidenceAgainst}</p>}
                  {friendAdvice && <p><strong>Consejo de amigo:</strong> {friendAdvice}</p>}
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    ✨ Nuevo pensamiento más equilibrado:
                  </label>
                  <textarea
                    value={adaptiveThought}
                    onChange={(e) => setAdaptiveThought(e.target.value)}
                    placeholder='Ej: "A veces me cuesta mantener la casa, pero he tenido días buenos y puedo empezar poco a poco"'
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-emerald-400 focus:outline-none transition-colors resize-none"
                    rows={3}
                  />
                </div>

                {/* New Intensity */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    ¿Cómo te sientes ahora? <span className="text-emerald-600 font-bold">{emotionIntensityAfter}/10</span>
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={emotionIntensityAfter}
                    onChange={(e) => setEmotionIntensityAfter(parseInt(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                  />
                  <div className="flex justify-between text-xs text-gray-400 mt-1">
                    <span>Mucho mejor</span>
                    <span>Igual</span>
                  </div>
                </div>

                {emotionIntensity > emotionIntensityAfter && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="bg-emerald-50 rounded-xl p-3 mb-4 text-center"
                  >
                    <span className="text-emerald-700">
                      🎉 ¡Tu malestar bajó de {emotionIntensity} a {emotionIntensityAfter}!
                    </span>
                  </motion.div>
                )}

                <Button
                  onClick={handleCompleteReframe}
                  disabled={!adaptiveThought.trim()}
                  className="w-full"
                >
                  Continuar
                  <ChevronRight className="w-5 h-5 ml-2" />
                </Button>
              </div>
            </motion.div>
          )}

          {/* ============================================ */}
          {/* ACTION */}
          {/* ============================================ */}
          {phase === 'action' && (
            <motion.div
              key="action"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="bg-white rounded-3xl shadow-xl p-6 mb-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                    <Target className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-800">La Acción</h2>
                    <p className="text-sm text-gray-500">Opcional: ¿Hay algo pequeño que puedas hacer?</p>
                  </div>
                </div>

                <p className="text-gray-600 mb-4">
                  A veces, tomar una pequeña acción ayuda a consolidar el nuevo pensamiento.
                </p>

                <div className="mb-4">
                  <textarea
                    value={actionTaken}
                    onChange={(e) => setActionTaken(e.target.value)}
                    placeholder="Ej: Voy a lavar 5 platos ahora mismo"
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-400 focus:outline-none transition-colors resize-none"
                    rows={2}
                  />
                </div>

                <div className="flex gap-3">
                  <Button
                    variant="secondary"
                    onClick={handleSkipAction}
                    className="flex-1"
                  >
                    Omitir
                  </Button>
                  <Button
                    onClick={handleCompleteWithAction}
                    disabled={!actionTaken.trim()}
                    className="flex-1"
                  >
                    <CheckCircle className="w-5 h-5 mr-2" />
                    ¡Lo haré!
                  </Button>
                </div>
              </div>
            </motion.div>
          )}

          {/* ============================================ */}
          {/* COMPLETE */}
          {/* ============================================ */}
          {phase === 'complete' && (
            <motion.div
              key="complete"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="text-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', delay: 0.2 }}
                className="text-7xl mb-6"
              >
                🌸
              </motion.div>

              <h1 className="text-2xl font-bold text-gray-800 mb-3">
                ¡Caso Resuelto!
              </h1>

              <p className="text-gray-600 mb-6">
                Has transformado una "mala hierba" en una semilla que puede florecer en tu jardín mental.
              </p>

              {emotionIntensity > emotionIntensityAfter && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-gradient-to-r from-emerald-100 to-green-100 rounded-2xl p-6 mb-6"
                >
                  <p className="text-lg font-semibold text-emerald-800">
                    Tu malestar bajó {emotionIntensity - emotionIntensityAfter} puntos
                  </p>
                  <div className="flex justify-center items-center gap-4 mt-3">
                    <div className="text-center">
                      <p className="text-3xl">{EMOTIONS_INFO[emotion!]?.emoji}</p>
                      <p className="text-sm text-gray-600">Antes: {emotionIntensity}/10</p>
                    </div>
                    <span className="text-2xl">→</span>
                    <div className="text-center">
                      <p className="text-3xl">😊</p>
                      <p className="text-sm text-gray-600">Después: {emotionIntensityAfter}/10</p>
                    </div>
                  </div>
                </motion.div>
              )}

              <div className="space-y-3">
                <Button
                  onClick={() => navigate('/library/garden')}
                  className="w-full bg-gradient-to-r from-green-500 to-emerald-500"
                >
                  <Flower2 className="w-5 h-5 mr-2" />
                  Ver mi Jardín Mental
                </Button>

                <Button
                  variant="secondary"
                  onClick={() => {
                    // Reset state for new investigation
                    setPhase('intro');
                    setSituation('');
                    setSituationCategory(null);
                    setEmotion(null);
                    setEmotionIntensity(5);
                    setAutomaticThought('');
                    setDetectedPattern(null);
                    setEvidenceFor('');
                    setEvidenceAgainst('');
                    setFriendAdvice('');
                    setAdaptiveThought('');
                    setEmotionIntensityAfter(5);
                    setActionTaken('');
                    setRecordId(null);
                  }}
                  className="w-full"
                >
                  <Search className="w-5 h-5 mr-2" />
                  Investigar otro pensamiento
                </Button>

                <Button
                  variant="secondary"
                  onClick={() => navigate('/dashboard')}
                  className="w-full"
                >
                  Volver al inicio
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default ThoughtDetectiveFlow;
