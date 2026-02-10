/**
 * ProblemSolvingFlow - Taller de Soluciones
 *
 * Flujo guiado de 6 fases para resolución de problemas con TCC:
 * 1. Definir problema
 * 2. Ganar perspectiva
 * 3. Meta SMART
 * 4. Lluvia de ideas
 * 5. Evaluar opciones
 * 6. Plan de acción
 */

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Lightbulb,
  Target,
  Brain,
  ListChecks,
  Scale,
  Rocket,
  CheckCircle,
  Plus,
  Trash2,
  Star,
  Clock,
  AlertCircle,
  Sparkles,
  ChevronRight,
} from 'lucide-react';
import { Button } from '../../../shared/components/Button';
import { useAppStore } from '../../../shared/store';
import {
  PROBLEM_CATEGORIES,
  PERSPECTIVE_QUESTIONS,
  BRAINSTORM_PROMPTS,
  ACTION_TIMING_INFO,
  validateSMARTGoal,
  type ProblemCategory,
  type ProblemSolvingPhase,
  type SolutionIdea,
  type ActionTiming,
  type SMARTValidation,
} from '../types/problemSolving';
import {
  startProblemSolvingSession,
  updateProblemSolvingSession,
  completePerspectivePhase,
  saveSMARTGoal,
  saveBrainstormIdeas,
  saveChosenSolution,
  saveActionPlan,
  markFirstStepStarted,
  getProblemSolvingSession,
} from '../../../db/operations/problemSolving';

// ============================================================================
// CONSTANTES
// ============================================================================

const PHASES: { phase: ProblemSolvingPhase; label: string; icon: React.ReactNode }[] = [
  { phase: 'define', label: 'Definir', icon: <Target className="w-4 h-4" /> },
  { phase: 'perspective', label: 'Perspectiva', icon: <Brain className="w-4 h-4" /> },
  { phase: 'goal', label: 'Meta', icon: <Lightbulb className="w-4 h-4" /> },
  { phase: 'brainstorm', label: 'Ideas', icon: <Sparkles className="w-4 h-4" /> },
  { phase: 'evaluate', label: 'Evaluar', icon: <Scale className="w-4 h-4" /> },
  { phase: 'plan', label: 'Plan', icon: <Rocket className="w-4 h-4" /> },
];

// ============================================================================
// COMPONENTE PRINCIPAL
// ============================================================================

export const ProblemSolvingFlow: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const userId = useAppStore((state) => state.userId);

  // Parámetros de URL (para integración con ABC/ThoughtRecord)
  const linkedThoughtRecordId = searchParams.get('fromThought');
  const linkedFunctionalAnalysisId = searchParams.get('fromABC');

  // Estado del flujo
  const [currentPhase, setCurrentPhase] = useState<ProblemSolvingPhase>('intro');
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [startTime] = useState(Date.now());

  // Datos del problema
  const [problemDescription, setProblemDescription] = useState('');
  const [category, setCategory] = useState<ProblemCategory>('other');
  const [severityBefore, setSeverityBefore] = useState(5);

  // Perspectiva
  const [oneYearImportance, setOneYearImportance] = useState(5);
  const [isSolvable, setIsSolvable] = useState<'yes' | 'partially' | 'no'>('yes');
  const [whatIfNothing, setWhatIfNothing] = useState('');

  // Meta SMART
  const [smartGoal, setSmartGoal] = useState('');
  const [smartValidation, setSmartValidation] = useState<SMARTValidation | null>(null);

  // Brainstorming
  const [ideas, setIdeas] = useState<SolutionIdea[]>([]);
  const [newIdeaText, setNewIdeaText] = useState('');

  // Evaluación
  const [chosenSolutionIndex, setChosenSolutionIndex] = useState(-1);
  const [potentialObstacle, setPotentialObstacle] = useState('');
  const [planB, setPlanB] = useState('');

  // Plan de acción
  const [firstStep, setFirstStep] = useState('');
  const [scheduledFor, setScheduledFor] = useState<ActionTiming>('today');

  // ============================================================================
  // HANDLERS
  // ============================================================================

  const handleStartSession = async () => {
    if (!userId || !problemDescription.trim()) return;

    try {
      const id = await startProblemSolvingSession(
        userId,
        problemDescription,
        category,
        severityBefore,
        linkedThoughtRecordId ? parseInt(linkedThoughtRecordId) : undefined,
        linkedFunctionalAnalysisId ? parseInt(linkedFunctionalAnalysisId) : undefined
      );
      setSessionId(id);
      setCurrentPhase('perspective');
    } catch (error) {
      console.error('Error starting session:', error);
    }
  };

  const handleSavePerspective = async () => {
    if (!sessionId) return;

    try {
      await completePerspectivePhase(sessionId, {
        oneYearImportance,
        isSolvable,
        whatIfNothing,
      });
      setCurrentPhase('goal');
    } catch (error) {
      console.error('Error saving perspective:', error);
    }
  };

  const handleSaveGoal = async () => {
    if (!sessionId || !smartGoal.trim()) return;

    try {
      await saveSMARTGoal(sessionId, smartGoal);
      setCurrentPhase('brainstorm');
    } catch (error) {
      console.error('Error saving goal:', error);
    }
  };

  const handleAddIdea = () => {
    if (!newIdeaText.trim()) return;

    const newIdea: SolutionIdea = {
      id: `idea-${Date.now()}`,
      text: newIdeaText,
      feasibility: 3,
      effectiveness: 3,
      score: 9,
    };

    setIdeas([...ideas, newIdea]);
    setNewIdeaText('');
  };

  const handleUpdateIdeaRating = (
    ideaId: string,
    field: 'feasibility' | 'effectiveness',
    value: number
  ) => {
    setIdeas(
      ideas.map((idea) => {
        if (idea.id === ideaId) {
          const updated = { ...idea, [field]: value };
          updated.score = updated.feasibility * updated.effectiveness;
          return updated;
        }
        return idea;
      })
    );
  };

  const handleRemoveIdea = (ideaId: string) => {
    setIdeas(ideas.filter((idea) => idea.id !== ideaId));
  };

  const handleSaveIdeas = async () => {
    if (!sessionId || ideas.length < 3) return;

    try {
      await saveBrainstormIdeas(sessionId, ideas);
      setCurrentPhase('evaluate');
    } catch (error) {
      console.error('Error saving ideas:', error);
    }
  };

  const handleSaveEvaluation = async () => {
    if (!sessionId || chosenSolutionIndex < 0) return;

    try {
      await saveChosenSolution(sessionId, {
        chosenSolution: ideas[chosenSolutionIndex].text,
        chosenSolutionIndex,
        potentialObstacle,
        planB,
      });
      setCurrentPhase('plan');
    } catch (error) {
      console.error('Error saving evaluation:', error);
    }
  };

  const handleSaveActionPlan = async () => {
    if (!sessionId || !firstStep.trim()) return;

    try {
      const timeSpent = Math.round((Date.now() - startTime) / 1000);
      await updateProblemSolvingSession(sessionId, { timeSpentSeconds: timeSpent });
      await saveActionPlan(sessionId, {
        firstStep,
        scheduledFor,
      });

      // Si eligió "ahora", marcar como iniciado
      if (scheduledFor === 'now') {
        await markFirstStepStarted(sessionId);
      }

      setCurrentPhase('complete');
    } catch (error) {
      console.error('Error saving action plan:', error);
    }
  };

  // Validación SMART en tiempo real
  useEffect(() => {
    if (smartGoal.length > 5) {
      setSmartValidation(validateSMARTGoal(smartGoal));
    } else {
      setSmartValidation(null);
    }
  }, [smartGoal]);

  // Ordenar ideas por puntuación
  const sortedIdeas = [...ideas].sort((a, b) => b.score - a.score);

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 to-purple-50">
      {/* Header */}
      <div className="bg-white border-b border-indigo-100 sticky top-0 z-10">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-indigo-50 rounded-full transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-indigo-600" />
          </button>

          <h1 className="text-lg font-semibold text-indigo-900">
            Taller de Soluciones
          </h1>

          <div className="w-9" />
        </div>

        {/* Progress bar */}
        {currentPhase !== 'intro' && currentPhase !== 'complete' && (
          <div className="px-4 pb-3">
            <div className="flex gap-1">
              {PHASES.map((p, i) => {
                const currentIndex = PHASES.findIndex((ph) => ph.phase === currentPhase);
                const isActive = i === currentIndex;
                const isCompleted = i < currentIndex;

                return (
                  <div
                    key={p.phase}
                    className={`flex-1 h-1.5 rounded-full transition-colors ${
                      isCompleted
                        ? 'bg-indigo-500'
                        : isActive
                        ? 'bg-indigo-300'
                        : 'bg-indigo-100'
                    }`}
                  />
                );
              })}
            </div>
            <div className="mt-2 flex justify-between text-xs text-indigo-500">
              {PHASES.map((p, i) => {
                const currentIndex = PHASES.findIndex((ph) => ph.phase === currentPhase);
                const isActive = i === currentIndex;

                return (
                  <span
                    key={p.phase}
                    className={`flex items-center gap-1 ${
                      isActive ? 'text-indigo-700 font-medium' : ''
                    }`}
                  >
                    {p.icon}
                    <span className="hidden sm:inline">{p.label}</span>
                  </span>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="max-w-lg mx-auto px-4 py-6">
        <AnimatePresence mode="wait">
          {/* INTRO */}
          {currentPhase === 'intro' && (
            <PhaseIntro onStart={() => setCurrentPhase('define')} />
          )}

          {/* FASE 1: DEFINIR */}
          {currentPhase === 'define' && (
            <PhaseDefine
              problemDescription={problemDescription}
              setProblemDescription={setProblemDescription}
              category={category}
              setCategory={setCategory}
              severityBefore={severityBefore}
              setSeverityBefore={setSeverityBefore}
              onNext={handleStartSession}
            />
          )}

          {/* FASE 2: PERSPECTIVA */}
          {currentPhase === 'perspective' && (
            <PhasePerspective
              oneYearImportance={oneYearImportance}
              setOneYearImportance={setOneYearImportance}
              isSolvable={isSolvable}
              setIsSolvable={setIsSolvable}
              whatIfNothing={whatIfNothing}
              setWhatIfNothing={setWhatIfNothing}
              onNext={handleSavePerspective}
            />
          )}

          {/* FASE 3: META SMART */}
          {currentPhase === 'goal' && (
            <PhaseGoal
              smartGoal={smartGoal}
              setSmartGoal={setSmartGoal}
              validation={smartValidation}
              problemDescription={problemDescription}
              onNext={handleSaveGoal}
            />
          )}

          {/* FASE 4: BRAINSTORM */}
          {currentPhase === 'brainstorm' && (
            <PhaseBrainstorm
              ideas={ideas}
              newIdeaText={newIdeaText}
              setNewIdeaText={setNewIdeaText}
              onAddIdea={handleAddIdea}
              onRemoveIdea={handleRemoveIdea}
              onUpdateRating={handleUpdateIdeaRating}
              onNext={handleSaveIdeas}
            />
          )}

          {/* FASE 5: EVALUAR */}
          {currentPhase === 'evaluate' && (
            <PhaseEvaluate
              sortedIdeas={sortedIdeas}
              chosenIndex={chosenSolutionIndex}
              setChosenIndex={setChosenSolutionIndex}
              potentialObstacle={potentialObstacle}
              setPotentialObstacle={setPotentialObstacle}
              planB={planB}
              setPlanB={setPlanB}
              onNext={handleSaveEvaluation}
            />
          )}

          {/* FASE 6: PLAN */}
          {currentPhase === 'plan' && (
            <PhasePlan
              chosenSolution={ideas[chosenSolutionIndex]?.text || ''}
              firstStep={firstStep}
              setFirstStep={setFirstStep}
              scheduledFor={scheduledFor}
              setScheduledFor={setScheduledFor}
              onComplete={handleSaveActionPlan}
            />
          )}

          {/* COMPLETADO */}
          {currentPhase === 'complete' && (
            <PhaseComplete
              scheduledFor={scheduledFor}
              firstStep={firstStep}
              onFinish={() => navigate('/wellness')}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

// ============================================================================
// SUB-COMPONENTES DE FASES
// ============================================================================

interface PhaseIntroProps {
  onStart: () => void;
}

const PhaseIntro: React.FC<PhaseIntroProps> = ({ onStart }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -20 }}
    className="text-center space-y-6"
  >
    <div className="w-20 h-20 mx-auto bg-gradient-to-br from-indigo-400 to-purple-500 rounded-full flex items-center justify-center">
      <Lightbulb className="w-10 h-10 text-white" />
    </div>

    <div>
      <h2 className="text-2xl font-bold text-indigo-900 mb-2">
        Taller de Soluciones
      </h2>
      <p className="text-indigo-600">
        Vamos a resolver ese problema paso a paso
      </p>
    </div>

    <div className="bg-white rounded-xl p-6 shadow-sm border border-indigo-100 text-left">
      <h3 className="font-medium text-indigo-900 mb-3">En este taller vas a:</h3>
      <ul className="space-y-2 text-sm text-indigo-700">
        <li className="flex items-start gap-2">
          <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
          Definir claramente el problema
        </li>
        <li className="flex items-start gap-2">
          <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
          Ganar perspectiva sobre su importancia
        </li>
        <li className="flex items-start gap-2">
          <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
          Establecer una meta clara y alcanzable
        </li>
        <li className="flex items-start gap-2">
          <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
          Generar múltiples ideas de solución
        </li>
        <li className="flex items-start gap-2">
          <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
          Crear un plan de acción concreto
        </li>
      </ul>
    </div>

    <p className="text-sm text-indigo-500">
      Tiempo estimado: 10-15 minutos
    </p>

    <Button onClick={onStart} className="w-full">
      Comenzar
      <ArrowRight className="w-4 h-4 ml-2" />
    </Button>
  </motion.div>
);

interface PhaseDefineProps {
  problemDescription: string;
  setProblemDescription: (v: string) => void;
  category: ProblemCategory;
  setCategory: (v: ProblemCategory) => void;
  severityBefore: number;
  setSeverityBefore: (v: number) => void;
  onNext: () => void;
}

const PhaseDefine: React.FC<PhaseDefineProps> = ({
  problemDescription,
  setProblemDescription,
  category,
  setCategory,
  severityBefore,
  setSeverityBefore,
  onNext,
}) => (
  <motion.div
    initial={{ opacity: 0, x: 50 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: -50 }}
    className="space-y-6"
  >
    <div className="text-center">
      <div className="w-12 h-12 mx-auto bg-indigo-100 rounded-full flex items-center justify-center mb-3">
        <Target className="w-6 h-6 text-indigo-600" />
      </div>
      <h2 className="text-xl font-semibold text-indigo-900">
        Paso 1: Definir el problema
      </h2>
      <p className="text-sm text-indigo-600 mt-1">
        Describe lo que te preocupa con el mayor detalle posible
      </p>
    </div>

    {/* Descripción del problema */}
    <div className="bg-white rounded-xl p-4 shadow-sm border border-indigo-100">
      <label className="block text-sm font-medium text-indigo-900 mb-2">
        ¿Cuál es el problema?
      </label>
      <textarea
        value={problemDescription}
        onChange={(e) => setProblemDescription(e.target.value)}
        placeholder="Describe la situación que quieres resolver..."
        className="w-full h-32 px-3 py-2 border border-indigo-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none text-indigo-900"
      />
    </div>

    {/* Categoría */}
    <div className="bg-white rounded-xl p-4 shadow-sm border border-indigo-100">
      <label className="block text-sm font-medium text-indigo-900 mb-3">
        Categoría del problema
      </label>
      <div className="grid grid-cols-3 gap-2">
        {(Object.entries(PROBLEM_CATEGORIES) as [ProblemCategory, typeof PROBLEM_CATEGORIES[ProblemCategory]][]).map(
          ([key, cat]) => (
            <button
              key={key}
              onClick={() => setCategory(key)}
              className={`p-3 rounded-lg border-2 transition-all ${
                category === key
                  ? 'border-indigo-500 bg-indigo-50'
                  : 'border-gray-200 hover:border-indigo-300'
              }`}
            >
              <span className="text-xl block mb-1">{cat.emoji}</span>
              <span className="text-xs text-indigo-700">{cat.name}</span>
            </button>
          )
        )}
      </div>
    </div>

    {/* Severidad */}
    <div className="bg-white rounded-xl p-4 shadow-sm border border-indigo-100">
      <label className="block text-sm font-medium text-indigo-900 mb-3">
        ¿Qué tanto te afecta ahora? ({severityBefore}/10)
      </label>
      <input
        type="range"
        min="1"
        max="10"
        value={severityBefore}
        onChange={(e) => setSeverityBefore(parseInt(e.target.value))}
        className="w-full accent-indigo-600"
      />
      <div className="flex justify-between text-xs text-indigo-500 mt-1">
        <span>Poco</span>
        <span>Mucho</span>
      </div>
    </div>

    <Button
      onClick={onNext}
      disabled={!problemDescription.trim() || problemDescription.length < 10}
      className="w-full"
    >
      Continuar
      <ArrowRight className="w-4 h-4 ml-2" />
    </Button>
  </motion.div>
);

interface PhasePerspectiveProps {
  oneYearImportance: number;
  setOneYearImportance: (v: number) => void;
  isSolvable: 'yes' | 'partially' | 'no';
  setIsSolvable: (v: 'yes' | 'partially' | 'no') => void;
  whatIfNothing: string;
  setWhatIfNothing: (v: string) => void;
  onNext: () => void;
}

const PhasePerspective: React.FC<PhasePerspectiveProps> = ({
  oneYearImportance,
  setOneYearImportance,
  isSolvable,
  setIsSolvable,
  whatIfNothing,
  setWhatIfNothing,
  onNext,
}) => (
  <motion.div
    initial={{ opacity: 0, x: 50 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: -50 }}
    className="space-y-6"
  >
    <div className="text-center">
      <div className="w-12 h-12 mx-auto bg-purple-100 rounded-full flex items-center justify-center mb-3">
        <Brain className="w-6 h-6 text-purple-600" />
      </div>
      <h2 className="text-xl font-semibold text-indigo-900">
        Paso 2: Ganar perspectiva
      </h2>
      <p className="text-sm text-indigo-600 mt-1">
        Veamos el problema desde otra óptica
      </p>
    </div>

    {/* Importancia en 1 año */}
    <div className="bg-white rounded-xl p-4 shadow-sm border border-purple-100">
      <label className="block text-sm font-medium text-purple-900 mb-3">
        ¿Qué tan importante será esto en 1 año? ({oneYearImportance}/10)
      </label>
      <input
        type="range"
        min="1"
        max="10"
        value={oneYearImportance}
        onChange={(e) => setOneYearImportance(parseInt(e.target.value))}
        className="w-full accent-purple-600"
      />
      <div className="flex justify-between text-xs text-purple-500 mt-1">
        <span>Nada importante</span>
        <span>Muy importante</span>
      </div>
    </div>

    {/* ¿Es solucionable? */}
    <div className="bg-white rounded-xl p-4 shadow-sm border border-purple-100">
      <label className="block text-sm font-medium text-purple-900 mb-3">
        ¿Este problema es solucionable?
      </label>
      <div className="flex gap-2">
        {(['yes', 'partially', 'no'] as const).map((opt) => (
          <button
            key={opt}
            onClick={() => setIsSolvable(opt)}
            className={`flex-1 py-2 rounded-lg border-2 transition-all text-sm ${
              isSolvable === opt
                ? 'border-purple-500 bg-purple-50 text-purple-700'
                : 'border-gray-200 text-gray-600 hover:border-purple-300'
            }`}
          >
            {opt === 'yes' ? 'Sí' : opt === 'partially' ? 'Parcialmente' : 'No'}
          </button>
        ))}
      </div>
    </div>

    {/* ¿Qué pasa si no hago nada? */}
    <div className="bg-white rounded-xl p-4 shadow-sm border border-purple-100">
      <label className="block text-sm font-medium text-purple-900 mb-2">
        ¿Qué pasaría si no hicieras nada?
      </label>
      <textarea
        value={whatIfNothing}
        onChange={(e) => setWhatIfNothing(e.target.value)}
        placeholder="Piensa en las consecuencias de no actuar..."
        className="w-full h-20 px-3 py-2 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none text-purple-900"
      />
    </div>

    {/* Mensaje de reestructuración */}
    {oneYearImportance <= 3 && (
      <div className="bg-green-50 border border-green-200 rounded-xl p-4">
        <p className="text-sm text-green-700">
          <Sparkles className="w-4 h-4 inline mr-1" />
          Si en un año esto no será tan importante, quizás puedas enfocarte en lo esencial y no preocuparte tanto por los detalles.
        </p>
      </div>
    )}

    <Button onClick={onNext} className="w-full">
      Continuar
      <ArrowRight className="w-4 h-4 ml-2" />
    </Button>
  </motion.div>
);

interface PhaseGoalProps {
  smartGoal: string;
  setSmartGoal: (v: string) => void;
  validation: SMARTValidation | null;
  problemDescription: string;
  onNext: () => void;
}

const PhaseGoal: React.FC<PhaseGoalProps> = ({
  smartGoal,
  setSmartGoal,
  validation,
  problemDescription,
  onNext,
}) => (
  <motion.div
    initial={{ opacity: 0, x: 50 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: -50 }}
    className="space-y-6"
  >
    <div className="text-center">
      <div className="w-12 h-12 mx-auto bg-amber-100 rounded-full flex items-center justify-center mb-3">
        <Lightbulb className="w-6 h-6 text-amber-600" />
      </div>
      <h2 className="text-xl font-semibold text-indigo-900">
        Paso 3: Definir tu meta
      </h2>
      <p className="text-sm text-indigo-600 mt-1">
        Convierte el problema en un objetivo concreto
      </p>
    </div>

    {/* Recordatorio del problema */}
    <div className="bg-gray-50 rounded-xl p-3 border border-gray-200">
      <p className="text-xs text-gray-500 mb-1">Tu problema:</p>
      <p className="text-sm text-gray-700">{problemDescription}</p>
    </div>

    {/* Meta SMART */}
    <div className="bg-white rounded-xl p-4 shadow-sm border border-amber-100">
      <label className="block text-sm font-medium text-amber-900 mb-2">
        ¿Qué resultado quieres lograr?
      </label>
      <p className="text-xs text-amber-600 mb-3">
        Intenta que sea específico, medible y con un plazo
      </p>
      <textarea
        value={smartGoal}
        onChange={(e) => setSmartGoal(e.target.value)}
        placeholder="Ej: Quiero organizar mi escritorio en los próximos 30 minutos..."
        className="w-full h-24 px-3 py-2 border border-amber-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent resize-none text-amber-900"
      />

      {/* Validación SMART */}
      {validation && (
        <div className="mt-3 space-y-2">
          <div className="flex items-center gap-2">
            <div
              className={`w-2 h-2 rounded-full ${
                validation.score >= 4 ? 'bg-green-500' : 'bg-amber-400'
              }`}
            />
            <span className="text-xs text-gray-600">
              Puntuación SMART: {validation.score}/5
            </span>
          </div>
          {validation.suggestions.length > 0 && (
            <ul className="text-xs text-amber-600 space-y-1">
              {validation.suggestions.map((s, i) => (
                <li key={i}>• {s}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>

    <Button
      onClick={onNext}
      disabled={!smartGoal.trim() || smartGoal.length < 10}
      className="w-full"
    >
      Continuar
      <ArrowRight className="w-4 h-4 ml-2" />
    </Button>
  </motion.div>
);

interface PhaseBrainstormProps {
  ideas: SolutionIdea[];
  newIdeaText: string;
  setNewIdeaText: (v: string) => void;
  onAddIdea: () => void;
  onRemoveIdea: (id: string) => void;
  onUpdateRating: (id: string, field: 'feasibility' | 'effectiveness', value: number) => void;
  onNext: () => void;
}

const PhaseBrainstorm: React.FC<PhaseBrainstormProps> = ({
  ideas,
  newIdeaText,
  setNewIdeaText,
  onAddIdea,
  onRemoveIdea,
  onUpdateRating,
  onNext,
}) => {
  const [showPrompts, setShowPrompts] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      className="space-y-6"
    >
      <div className="text-center">
        <div className="w-12 h-12 mx-auto bg-emerald-100 rounded-full flex items-center justify-center mb-3">
          <Sparkles className="w-6 h-6 text-emerald-600" />
        </div>
        <h2 className="text-xl font-semibold text-indigo-900">
          Paso 4: Lluvia de ideas
        </h2>
        <p className="text-sm text-indigo-600 mt-1">
          Genera todas las soluciones posibles (mínimo 3)
        </p>
      </div>

      {/* Agregar idea */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-emerald-100">
        <div className="flex gap-2">
          <input
            type="text"
            value={newIdeaText}
            onChange={(e) => setNewIdeaText(e.target.value)}
            placeholder="Escribe una idea..."
            className="flex-1 px-3 py-2 border border-emerald-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-emerald-900"
            onKeyPress={(e) => e.key === 'Enter' && onAddIdea()}
          />
          <Button onClick={onAddIdea} disabled={!newIdeaText.trim()}>
            <Plus className="w-4 h-4" />
          </Button>
        </div>

        {/* Prompts de ayuda */}
        <button
          onClick={() => setShowPrompts(!showPrompts)}
          className="mt-3 text-xs text-emerald-600 flex items-center gap-1"
        >
          <Lightbulb className="w-3 h-3" />
          {showPrompts ? 'Ocultar ideas' : '¿Necesitas inspiración?'}
        </button>

        <AnimatePresence>
          {showPrompts && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="mt-3 grid grid-cols-2 gap-2">
                {BRAINSTORM_PROMPTS.map((prompt, i) => (
                  <button
                    key={i}
                    onClick={() => setNewIdeaText(prompt.text)}
                    className="text-left p-2 bg-emerald-50 rounded-lg text-xs text-emerald-700 hover:bg-emerald-100 transition-colors"
                  >
                    <span className="mr-1">{prompt.emoji}</span>
                    {prompt.text}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Lista de ideas */}
      {ideas.length > 0 && (
        <div className="space-y-3">
          <p className="text-sm font-medium text-indigo-900">
            Tus ideas ({ideas.length}):
          </p>
          {ideas.map((idea, index) => (
            <motion.div
              key={idea.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-xl p-4 shadow-sm border border-gray-200"
            >
              <div className="flex justify-between items-start mb-3">
                <p className="text-sm text-gray-800 flex-1">{idea.text}</p>
                <button
                  onClick={() => onRemoveIdea(idea.id)}
                  className="p-1 text-gray-400 hover:text-red-500"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-500 block mb-1">
                    Factibilidad: {idea.feasibility}
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    value={idea.feasibility}
                    onChange={(e) =>
                      onUpdateRating(idea.id, 'feasibility', parseInt(e.target.value))
                    }
                    className="w-full accent-emerald-600"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500 block mb-1">
                    Efectividad: {idea.effectiveness}
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    value={idea.effectiveness}
                    onChange={(e) =>
                      onUpdateRating(idea.id, 'effectiveness', parseInt(e.target.value))
                    }
                    className="w-full accent-emerald-600"
                  />
                </div>
              </div>

              <div className="mt-2 flex items-center gap-1 text-xs text-gray-500">
                <Star className="w-3 h-3 text-amber-500" />
                Puntuación: {idea.score}/25
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <Button onClick={onNext} disabled={ideas.length < 3} className="w-full">
        Continuar ({ideas.length}/3 mínimo)
        <ArrowRight className="w-4 h-4 ml-2" />
      </Button>
    </motion.div>
  );
};

interface PhaseEvaluateProps {
  sortedIdeas: SolutionIdea[];
  chosenIndex: number;
  setChosenIndex: (v: number) => void;
  potentialObstacle: string;
  setPotentialObstacle: (v: string) => void;
  planB: string;
  setPlanB: (v: string) => void;
  onNext: () => void;
}

const PhaseEvaluate: React.FC<PhaseEvaluateProps> = ({
  sortedIdeas,
  chosenIndex,
  setChosenIndex,
  potentialObstacle,
  setPotentialObstacle,
  planB,
  setPlanB,
  onNext,
}) => (
  <motion.div
    initial={{ opacity: 0, x: 50 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: -50 }}
    className="space-y-6"
  >
    <div className="text-center">
      <div className="w-12 h-12 mx-auto bg-blue-100 rounded-full flex items-center justify-center mb-3">
        <Scale className="w-6 h-6 text-blue-600" />
      </div>
      <h2 className="text-xl font-semibold text-indigo-900">
        Paso 5: Elegir la mejor opción
      </h2>
      <p className="text-sm text-indigo-600 mt-1">
        Basándote en las puntuaciones, elige tu solución
      </p>
    </div>

    {/* Ideas ordenadas */}
    <div className="space-y-2">
      {sortedIdeas.map((idea, index) => (
        <button
          key={idea.id}
          onClick={() => setChosenIndex(sortedIdeas.indexOf(idea))}
          className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
            chosenIndex === sortedIdeas.indexOf(idea)
              ? 'border-blue-500 bg-blue-50'
              : 'border-gray-200 hover:border-blue-300 bg-white'
          }`}
        >
          <div className="flex items-start gap-3">
            <div
              className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                index === 0
                  ? 'bg-amber-400 text-white'
                  : index === 1
                  ? 'bg-gray-300 text-gray-700'
                  : 'bg-amber-600 text-white'
              }`}
            >
              {index + 1}
            </div>
            <div className="flex-1">
              <p className="text-sm text-gray-800">{idea.text}</p>
              <p className="text-xs text-gray-500 mt-1">
                Puntuación: {idea.score}/25
              </p>
            </div>
            {chosenIndex === sortedIdeas.indexOf(idea) && (
              <CheckCircle className="w-5 h-5 text-blue-500" />
            )}
          </div>
        </button>
      ))}
    </div>

    {/* Obstáculo potencial */}
    {chosenIndex >= 0 && (
      <>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-blue-100">
          <label className="block text-sm font-medium text-blue-900 mb-2">
            <AlertCircle className="w-4 h-4 inline mr-1" />
            ¿Qué podría salir mal?
          </label>
          <input
            type="text"
            value={potentialObstacle}
            onChange={(e) => setPotentialObstacle(e.target.value)}
            placeholder="Piensa en un posible obstáculo..."
            className="w-full px-3 py-2 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-blue-900"
          />
        </div>

        {potentialObstacle && (
          <div className="bg-white rounded-xl p-4 shadow-sm border border-blue-100">
            <label className="block text-sm font-medium text-blue-900 mb-2">
              ¿Cuál sería tu Plan B?
            </label>
            <input
              type="text"
              value={planB}
              onChange={(e) => setPlanB(e.target.value)}
              placeholder="Si eso pasa, entonces..."
              className="w-full px-3 py-2 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-blue-900"
            />
          </div>
        )}
      </>
    )}

    <Button onClick={onNext} disabled={chosenIndex < 0} className="w-full">
      Continuar
      <ArrowRight className="w-4 h-4 ml-2" />
    </Button>
  </motion.div>
);

interface PhasePlanProps {
  chosenSolution: string;
  firstStep: string;
  setFirstStep: (v: string) => void;
  scheduledFor: ActionTiming;
  setScheduledFor: (v: ActionTiming) => void;
  onComplete: () => void;
}

const PhasePlan: React.FC<PhasePlanProps> = ({
  chosenSolution,
  firstStep,
  setFirstStep,
  scheduledFor,
  setScheduledFor,
  onComplete,
}) => (
  <motion.div
    initial={{ opacity: 0, x: 50 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: -50 }}
    className="space-y-6"
  >
    <div className="text-center">
      <div className="w-12 h-12 mx-auto bg-rose-100 rounded-full flex items-center justify-center mb-3">
        <Rocket className="w-6 h-6 text-rose-600" />
      </div>
      <h2 className="text-xl font-semibold text-indigo-900">
        Paso 6: Plan de Acción
      </h2>
      <p className="text-sm text-indigo-600 mt-1">
        Define tu primer paso concreto
      </p>
    </div>

    {/* Solución elegida */}
    <div className="bg-gradient-to-r from-indigo-500 to-purple-500 rounded-xl p-4 text-white">
      <p className="text-xs opacity-80 mb-1">Tu solución:</p>
      <p className="font-medium">{chosenSolution}</p>
    </div>

    {/* Primer paso */}
    <div className="bg-white rounded-xl p-4 shadow-sm border border-rose-100">
      <label className="block text-sm font-medium text-rose-900 mb-2">
        ¿Cuál es el primer paso más pequeño?
      </label>
      <p className="text-xs text-rose-600 mb-3">
        Algo que puedas hacer en los próximos minutos
      </p>
      <input
        type="text"
        value={firstStep}
        onChange={(e) => setFirstStep(e.target.value)}
        placeholder="Ej: Buscar los materiales que necesito..."
        className="w-full px-3 py-2 border border-rose-200 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent text-rose-900"
      />
    </div>

    {/* Cuándo */}
    <div className="bg-white rounded-xl p-4 shadow-sm border border-rose-100">
      <label className="block text-sm font-medium text-rose-900 mb-3">
        <Clock className="w-4 h-4 inline mr-1" />
        ¿Cuándo lo harás?
      </label>
      <div className="grid grid-cols-2 gap-2">
        {(Object.entries(ACTION_TIMING_INFO) as [ActionTiming, typeof ACTION_TIMING_INFO[ActionTiming]][]).map(
          ([key, info]) => (
            <button
              key={key}
              onClick={() => setScheduledFor(key)}
              className={`p-3 rounded-lg border-2 transition-all text-left ${
                scheduledFor === key
                  ? 'border-rose-500 bg-rose-50'
                  : 'border-gray-200 hover:border-rose-300'
              }`}
            >
              <span className="text-xl block mb-1">{info.emoji}</span>
              <span className="text-sm font-medium text-gray-800 block">
                {info.label}
              </span>
              {info.bonusPoints > 0 && (
                <span className="text-xs text-green-600">
                  +{info.bonusPoints} pts bonus
                </span>
              )}
            </button>
          )
        )}
      </div>
    </div>

    <Button onClick={onComplete} disabled={!firstStep.trim()} className="w-full">
      Completar Plan
      <CheckCircle className="w-4 h-4 ml-2" />
    </Button>
  </motion.div>
);

interface PhaseCompleteProps {
  scheduledFor: ActionTiming;
  firstStep: string;
  onFinish: () => void;
}

const PhaseComplete: React.FC<PhaseCompleteProps> = ({
  scheduledFor,
  firstStep,
  onFinish,
}) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.9 }}
    animate={{ opacity: 1, scale: 1 }}
    className="text-center space-y-6"
  >
    <motion.div
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ type: 'spring', delay: 0.2 }}
      className="w-24 h-24 mx-auto bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center"
    >
      <CheckCircle className="w-12 h-12 text-white" />
    </motion.div>

    <div>
      <h2 className="text-2xl font-bold text-indigo-900 mb-2">
        ¡Plan Creado!
      </h2>
      <p className="text-indigo-600">
        Tienes una estrategia clara para resolver tu problema
      </p>
    </div>

    <div className="bg-white rounded-xl p-6 shadow-sm border border-green-200">
      <p className="text-sm text-gray-500 mb-2">Tu primer paso:</p>
      <p className="text-lg font-medium text-gray-800 mb-4">{firstStep}</p>

      <div className="flex items-center justify-center gap-2 text-sm">
        <Clock className="w-4 h-4 text-indigo-500" />
        <span className="text-indigo-600">
          {ACTION_TIMING_INFO[scheduledFor].emoji}{' '}
          {ACTION_TIMING_INFO[scheduledFor].label}
        </span>
      </div>
    </div>

    {scheduledFor === 'now' && (
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
        <p className="text-sm text-amber-700">
          <Sparkles className="w-4 h-4 inline mr-1" />
          ¡Elegiste empezar ahora! Eso te da +15 puntos bonus cuando completes el primer paso.
        </p>
      </div>
    )}

    <div className="space-y-3">
      <Button onClick={onFinish} className="w-full">
        Volver al Inicio
        <ChevronRight className="w-4 h-4 ml-2" />
      </Button>
    </div>
  </motion.div>
);

export default ProblemSolvingFlow;
