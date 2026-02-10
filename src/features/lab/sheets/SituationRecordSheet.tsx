/**
 * SituationRecordSheet - Registro de Situaciones Difíciles
 *
 * Modal para registrar y analizar momentos de alta intensidad emocional.
 * Útil para crisis o situaciones que generaron reacciones fuertes.
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ChevronRight,
  ChevronLeft,
  AlertTriangle,
  Zap,
  Target,
  MessageCircle,
  CheckCircle2,
  ThumbsUp,
  ThumbsDown,
} from 'lucide-react';

import type { SituationRecordSheet as SituationRecordType, EmotionIntensity, RecordSheetProps } from '../types';
import { EMOTION_OPTIONS, INTENSITY_LABELS } from '../types';
import type { ThoughtEmotion } from '../../../db/database';

// ============================================================================
// CONSTANTES
// ============================================================================

const STEPS = [
  { id: 'situation', title: 'La Situación', icon: AlertTriangle },
  { id: 'reaction', title: 'Mi Reacción', icon: Zap },
  { id: 'action', title: 'Lo que Hice', icon: Target },
  { id: 'learning', title: 'Aprendizaje', icon: MessageCircle },
];

const COPING_STRATEGIES = [
  { value: 'breathing', label: 'Respiración', emoji: '🌬️' },
  { value: 'grounding', label: 'Anclaje', emoji: '🦶' },
  { value: 'distraction', label: 'Distracción', emoji: '🎮' },
  { value: 'social_support', label: 'Apoyo social', emoji: '👥' },
  { value: 'physical', label: 'Movimiento', emoji: '🏃' },
  { value: 'self_talk', label: 'Auto-diálogo', emoji: '💬' },
  { value: 'acceptance', label: 'Aceptación', emoji: '🙏' },
  { value: 'problem_solving', label: 'Resolver', emoji: '🧩' },
  { value: 'none', label: 'Ninguna', emoji: '❌' },
] as const;

// ============================================================================
// COMPONENTE PRINCIPAL
// ============================================================================

export const SituationRecordSheet: React.FC<RecordSheetProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData,
  mode = 'create',
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState<Partial<SituationRecordType>>({
    situation: '',
    difficultyLevel: 7,
    initialReaction: {
      thought: '',
      emotion: 'anxious',
      physicalSensation: '',
      urge: '',
    },
    actualBehavior: '',
    wasHelpful: false,
    outcome: '',
    lessonLearned: '',
    whatWouldDoDifferently: '',
    copingStrategyUsed: '',
  });

  useEffect(() => {
    if (isOpen && !initialData) {
      setFormData({
        situation: '',
        difficultyLevel: 7,
        initialReaction: {
          thought: '',
          emotion: 'anxious',
          physicalSensation: '',
          urge: '',
        },
        actualBehavior: '',
        wasHelpful: false,
        outcome: '',
        lessonLearned: '',
        whatWouldDoDifferently: '',
        copingStrategyUsed: '',
      });
      setCurrentStep(0);
    }
  }, [isOpen, initialData]);

  const isStepValid = (step: number): boolean => {
    switch (step) {
      case 0: return !!(formData.situation && formData.situation.length >= 10);
      case 1: return !!(formData.initialReaction?.thought && formData.initialReaction?.urge);
      case 2: return !!(formData.actualBehavior && formData.outcome);
      case 3: return true;
      default: return true;
    }
  };

  const handleNext = () => {
    if (currentStep < STEPS.length - 1) setCurrentStep(currentStep + 1);
  };

  const handleBack = () => {
    if (currentStep > 0) setCurrentStep(currentStep - 1);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const record: SituationRecordType = {
        ...formData as SituationRecordType,
        oderId: 'default-user',
        timestamp: new Date(),
      };
      await onSave(record);
      onClose();
    } catch (error) {
      console.error('Error saving situation record:', error);
    } finally {
      setSaving(false);
    }
  };

  const updateReaction = (updates: Partial<SituationRecordType['initialReaction']>) => {
    setFormData(prev => ({
      ...prev,
      initialReaction: { ...prev.initialReaction!, ...updates },
    }));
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
          className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl max-h-[90vh] overflow-hidden flex flex-col"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-amber-500 to-orange-600 p-4 text-white">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="text-2xl">⚡</span>
                <h2 className="text-lg font-bold">Situación Difícil</h2>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Progress */}
            <div className="flex items-center gap-1">
              {STEPS.map((step, index) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.id}
                    className={`flex-1 flex items-center gap-1 ${
                      index <= currentStep ? 'opacity-100' : 'opacity-50'
                    }`}
                  >
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center ${
                        index < currentStep
                          ? 'bg-green-400'
                          : index === currentStep
                          ? 'bg-white text-amber-600'
                          : 'bg-white/30'
                      }`}
                    >
                      {index < currentStep ? (
                        <CheckCircle2 className="w-4 h-4 text-white" />
                      ) : (
                        <Icon className={`w-3 h-3 ${index === currentStep ? '' : 'text-white'}`} />
                      )}
                    </div>
                    {index < STEPS.length - 1 && (
                      <div className={`flex-1 h-0.5 ${index < currentStep ? 'bg-green-400' : 'bg-white/30'}`} />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                {currentStep === 0 && (
                  <StepSituation
                    formData={formData}
                    updateFormData={(updates) => setFormData(prev => ({ ...prev, ...updates }))}
                  />
                )}
                {currentStep === 1 && (
                  <StepReaction
                    data={formData.initialReaction!}
                    updateData={updateReaction}
                  />
                )}
                {currentStep === 2 && (
                  <StepAction
                    formData={formData}
                    updateFormData={(updates) => setFormData(prev => ({ ...prev, ...updates }))}
                  />
                )}
                {currentStep === 3 && (
                  <StepLearning
                    formData={formData}
                    updateFormData={(updates) => setFormData(prev => ({ ...prev, ...updates }))}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Footer */}
          <div className="border-t p-4 flex items-center justify-between gap-3">
            <button
              onClick={handleBack}
              disabled={currentStep === 0}
              className={`flex items-center gap-1 px-4 py-2 rounded-xl font-medium ${
                currentStep === 0 ? 'text-gray-300' : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
              Atrás
            </button>

            {currentStep < STEPS.length - 1 ? (
              <button
                onClick={handleNext}
                disabled={!isStepValid(currentStep)}
                className={`flex items-center gap-1 px-6 py-2 rounded-xl font-semibold ${
                  isStepValid(currentStep)
                    ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white'
                    : 'bg-gray-200 text-gray-400'
                }`}
              >
                Siguiente
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 px-6 py-2 rounded-xl font-semibold bg-gradient-to-r from-green-500 to-emerald-600 text-white"
              >
                {saving ? 'Guardando...' : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    Guardar
                  </>
                )}
              </button>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

// ============================================================================
// PASOS
// ============================================================================

const StepSituation: React.FC<{
  formData: Partial<SituationRecordType>;
  updateFormData: (updates: Partial<SituationRecordType>) => void;
}> = ({ formData, updateFormData }) => (
  <div className="space-y-5">
    <div className="bg-amber-50 border border-amber-100 rounded-xl p-3">
      <p className="text-amber-800 text-sm">
        <AlertTriangle className="w-4 h-4 inline mr-1" />
        Describe la situación difícil que enfrentaste.
      </p>
    </div>

    <div>
      <label className="block text-gray-700 font-medium mb-2">
        ¿Qué pasó?
      </label>
      <textarea
        value={formData.situation || ''}
        onChange={(e) => updateFormData({ situation: e.target.value })}
        placeholder="Describe la situación con detalle: ¿dónde? ¿cuándo? ¿quién estaba?"
        rows={4}
        className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-amber-300"
      />
    </div>

    <div>
      <label className="block text-gray-700 font-medium mb-2">
        ¿Qué tan difícil fue? ({formData.difficultyLevel}/10)
      </label>
      <input
        type="range"
        min={1}
        max={10}
        value={formData.difficultyLevel}
        onChange={(e) => updateFormData({ difficultyLevel: Number(e.target.value) as EmotionIntensity })}
        className="w-full h-3 bg-gradient-to-r from-yellow-300 via-orange-400 to-red-500 rounded-full appearance-none"
      />
      <div className="flex justify-between text-xs text-gray-500 mt-1">
        <span>Manejable</span>
        <span>Muy difícil</span>
      </div>
    </div>
  </div>
);

const StepReaction: React.FC<{
  data: SituationRecordType['initialReaction'];
  updateData: (updates: Partial<SituationRecordType['initialReaction']>) => void;
}> = ({ data, updateData }) => (
  <div className="space-y-5">
    <div className="bg-orange-50 border border-orange-100 rounded-xl p-3">
      <p className="text-orange-800 text-sm">
        <Zap className="w-4 h-4 inline mr-1" />
        ¿Cuál fue tu reacción inicial?
      </p>
    </div>

    <div>
      <label className="block text-gray-700 font-medium mb-2">
        ¿Qué pensaste?
      </label>
      <textarea
        value={data.thought}
        onChange={(e) => updateData({ thought: e.target.value })}
        placeholder="El primer pensamiento que te vino..."
        rows={2}
        className="w-full p-3 border rounded-xl"
      />
    </div>

    <div>
      <label className="block text-gray-700 font-medium mb-2">¿Qué emoción sentiste?</label>
      <div className="flex flex-wrap gap-2">
        {EMOTION_OPTIONS.map((emotion) => (
          <button
            key={emotion.value}
            onClick={() => updateData({ emotion: emotion.value })}
            className={`px-3 py-2 rounded-full text-sm ${
              data.emotion === emotion.value
                ? 'bg-orange-500 text-white'
                : 'bg-gray-100 text-gray-700'
            }`}
          >
            {emotion.emoji} {emotion.label}
          </button>
        ))}
      </div>
    </div>

    <div>
      <label className="block text-gray-700 font-medium mb-2">
        ¿Sentiste algo en tu cuerpo? (opcional)
      </label>
      <input
        type="text"
        value={data.physicalSensation || ''}
        onChange={(e) => updateData({ physicalSensation: e.target.value })}
        placeholder="Ej: corazón acelerado, tensión en el cuello..."
        className="w-full p-3 border rounded-xl"
      />
    </div>

    <div>
      <label className="block text-gray-700 font-medium mb-2">
        ¿Qué QUERÍAS hacer? (el impulso)
      </label>
      <textarea
        value={data.urge}
        onChange={(e) => updateData({ urge: e.target.value })}
        placeholder="¿Qué ganas tenías de hacer en ese momento?"
        rows={2}
        className="w-full p-3 border rounded-xl"
      />
    </div>
  </div>
);

const StepAction: React.FC<{
  formData: Partial<SituationRecordType>;
  updateFormData: (updates: Partial<SituationRecordType>) => void;
}> = ({ formData, updateFormData }) => (
  <div className="space-y-5">
    <div className="bg-amber-50 border border-amber-100 rounded-xl p-3">
      <p className="text-amber-800 text-sm">
        <Target className="w-4 h-4 inline mr-1" />
        ¿Qué hiciste finalmente y qué resultado tuvo?
      </p>
    </div>

    <div>
      <label className="block text-gray-700 font-medium mb-2">
        ¿Qué hiciste realmente?
      </label>
      <textarea
        value={formData.actualBehavior || ''}
        onChange={(e) => updateFormData({ actualBehavior: e.target.value })}
        placeholder="Describe lo que hiciste (puede ser igual o diferente al impulso)"
        rows={3}
        className="w-full p-3 border rounded-xl"
      />
    </div>

    <div>
      <label className="block text-gray-700 font-medium mb-3">
        ¿Te ayudó lo que hiciste?
      </label>
      <div className="flex gap-3">
        <button
          onClick={() => updateFormData({ wasHelpful: true })}
          className={`flex-1 p-4 rounded-xl border-2 flex flex-col items-center gap-2 ${
            formData.wasHelpful === true
              ? 'border-green-500 bg-green-50'
              : 'border-gray-200'
          }`}
        >
          <ThumbsUp className={`w-6 h-6 ${formData.wasHelpful === true ? 'text-green-600' : 'text-gray-400'}`} />
          <span className="font-medium">Sí, me ayudó</span>
        </button>
        <button
          onClick={() => updateFormData({ wasHelpful: false })}
          className={`flex-1 p-4 rounded-xl border-2 flex flex-col items-center gap-2 ${
            formData.wasHelpful === false
              ? 'border-red-500 bg-red-50'
              : 'border-gray-200'
          }`}
        >
          <ThumbsDown className={`w-6 h-6 ${formData.wasHelpful === false ? 'text-red-600' : 'text-gray-400'}`} />
          <span className="font-medium">No, no ayudó</span>
        </button>
      </div>
    </div>

    <div>
      <label className="block text-gray-700 font-medium mb-2">
        ¿Cuál fue el resultado?
      </label>
      <textarea
        value={formData.outcome || ''}
        onChange={(e) => updateFormData({ outcome: e.target.value })}
        placeholder="¿Qué pasó después de tu acción?"
        rows={2}
        className="w-full p-3 border rounded-xl"
      />
    </div>

    <div>
      <label className="block text-gray-700 font-medium mb-2">
        ¿Usaste alguna estrategia de afrontamiento?
      </label>
      <div className="flex flex-wrap gap-2">
        {COPING_STRATEGIES.map((strategy) => (
          <button
            key={strategy.value}
            onClick={() => updateFormData({ copingStrategyUsed: strategy.value })}
            className={`px-3 py-1.5 rounded-full text-sm ${
              formData.copingStrategyUsed === strategy.value
                ? 'bg-amber-500 text-white'
                : 'bg-gray-100 text-gray-700'
            }`}
          >
            {strategy.emoji} {strategy.label}
          </button>
        ))}
      </div>
    </div>
  </div>
);

const StepLearning: React.FC<{
  formData: Partial<SituationRecordType>;
  updateFormData: (updates: Partial<SituationRecordType>) => void;
}> = ({ formData, updateFormData }) => (
  <div className="space-y-5">
    <div className="bg-green-50 border border-green-100 rounded-xl p-3">
      <p className="text-green-800 text-sm">
        <MessageCircle className="w-4 h-4 inline mr-1" />
        Cada situación difícil es una oportunidad de aprendizaje.
      </p>
    </div>

    {/* Resumen visual */}
    <div className="bg-gray-50 rounded-xl p-4">
      <h4 className="font-medium text-gray-700 mb-2">Resumen de la situación:</h4>
      <p className="text-sm text-gray-600 mb-2">
        <span className="font-medium">Situación:</span> {formData.situation?.slice(0, 50)}...
      </p>
      <p className="text-sm text-gray-600 mb-2">
        <span className="font-medium">Reacción:</span> {formData.initialReaction?.thought?.slice(0, 50)}...
      </p>
      <p className="text-sm text-gray-600">
        <span className="font-medium">Resultado:</span>{' '}
        <span className={formData.wasHelpful ? 'text-green-600' : 'text-amber-600'}>
          {formData.wasHelpful ? 'Ayudó' : 'No ayudó'}
        </span>
      </p>
    </div>

    <div>
      <label className="block text-gray-700 font-medium mb-2">
        ¿Qué aprendiste de esta experiencia?
      </label>
      <textarea
        value={formData.lessonLearned || ''}
        onChange={(e) => updateFormData({ lessonLearned: e.target.value })}
        placeholder="¿Qué te enseñó esta situación sobre ti o sobre cómo manejar las cosas?"
        rows={3}
        className="w-full p-3 border rounded-xl"
      />
    </div>

    <div>
      <label className="block text-gray-700 font-medium mb-2">
        La próxima vez, ¿qué harías diferente?
      </label>
      <textarea
        value={formData.whatWouldDoDifferently || ''}
        onChange={(e) => updateFormData({ whatWouldDoDifferently: e.target.value })}
        placeholder="Si pudieras volver atrás, ¿qué cambiarías?"
        rows={3}
        className="w-full p-3 border rounded-xl"
      />
    </div>

    <div className="bg-purple-50 border border-purple-100 rounded-xl p-3">
      <p className="text-purple-800 text-sm">
        <CheckCircle2 className="w-4 h-4 inline mr-1" />
        <span className="font-semibold">Recuerda:</span> No existe respuesta perfecta.
        Lo importante es reflexionar y aprender para la próxima vez.
      </p>
    </div>
  </div>
);

export default SituationRecordSheet;
