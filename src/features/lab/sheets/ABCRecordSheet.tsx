/**
 * ABCRecordSheet - Análisis Funcional Rápido
 *
 * Modal simplificado para análisis ABC:
 * A - Antecedente (situación)
 * B - Behavior (comportamiento)
 * C - Consecuencia
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ChevronRight,
  ChevronLeft,
  Zap,
  User,
  ArrowRight,
  CheckCircle2,
  Lightbulb,
} from 'lucide-react';

import type { ABCRecordSheet as ABCRecordType, EmotionIntensity, RecordSheetProps } from '../types';
import { EMOTION_OPTIONS, INTENSITY_LABELS } from '../types';
import type { ThoughtEmotion } from '../../../db/database';

// ============================================================================
// CONSTANTES
// ============================================================================

const STEPS = [
  { id: 'antecedent', title: 'A - Antecedente', color: 'from-cyan-500 to-blue-600' },
  { id: 'behavior', title: 'B - Comportamiento', color: 'from-blue-500 to-indigo-600' },
  { id: 'consequence', title: 'C - Consecuencia', color: 'from-indigo-500 to-purple-600' },
  { id: 'reflection', title: 'Reflexión', color: 'from-purple-500 to-pink-600' },
];

const BEHAVIOR_TYPES = [
  { value: 'avoidance', label: 'Evitación', emoji: '🙈', description: 'No enfrenté la situación' },
  { value: 'procrastination', label: 'Procrastinación', emoji: '⏰', description: 'Lo dejé para después' },
  { value: 'escape', label: 'Escape', emoji: '🚪', description: 'Me fui de la situación' },
  { value: 'compulsion', label: 'Compulsión', emoji: '🔄', description: 'Repetí algo para sentirme mejor' },
  { value: 'healthy', label: 'Saludable', emoji: '✨', description: 'Respondí de forma adaptativa' },
  { value: 'other', label: 'Otro', emoji: '❓', description: 'Otro tipo de comportamiento' },
] as const;

const REINFORCEMENT_TYPES = [
  { value: 'positive', label: 'Refuerzo Positivo', description: 'Obtuve algo agradable' },
  { value: 'negative', label: 'Refuerzo Negativo', description: 'Evité algo desagradable' },
  { value: 'punishment', label: 'Castigo', description: 'Tuve consecuencias negativas' },
  { value: 'none', label: 'Ninguno claro', description: 'No hay patrón claro' },
] as const;

// ============================================================================
// COMPONENTE PRINCIPAL
// ============================================================================

export const ABCRecordSheet: React.FC<RecordSheetProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData,
  mode = 'create',
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState<Partial<ABCRecordType>>({
    antecedent: {
      situation: '',
      internalTrigger: '',
      externalTrigger: '',
    },
    behavior: {
      description: '',
      type: 'other',
      intensity: 5,
    },
    consequence: {
      immediate: '',
      emotionAfter: 'anxious',
      intensityAfter: 5,
      reinforcementType: undefined,
      longTermEffect: '',
    },
    functionOfBehavior: '',
    alternativeBehavior: '',
  });

  useEffect(() => {
    if (isOpen && !initialData) {
      setFormData({
        antecedent: { situation: '', internalTrigger: '', externalTrigger: '' },
        behavior: { description: '', type: 'other', intensity: 5 },
        consequence: { immediate: '', emotionAfter: 'anxious', intensityAfter: 5 },
        functionOfBehavior: '',
        alternativeBehavior: '',
      });
      setCurrentStep(0);
    }
  }, [isOpen, initialData]);

  const isStepValid = (step: number): boolean => {
    switch (step) {
      case 0: return !!(formData.antecedent?.situation && formData.antecedent.situation.length >= 10);
      case 1: return !!(formData.behavior?.description && formData.behavior.description.length >= 5);
      case 2: return !!(formData.consequence?.immediate && formData.consequence.immediate.length >= 5);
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
      const record: ABCRecordType = {
        ...formData as ABCRecordType,
        oderId: 'default-user',
        timestamp: new Date(),
      };
      await onSave(record);
      onClose();
    } catch (error) {
      console.error('Error saving ABC record:', error);
    } finally {
      setSaving(false);
    }
  };

  const updateAntecedent = (updates: Partial<ABCRecordType['antecedent']>) => {
    setFormData(prev => ({
      ...prev,
      antecedent: { ...prev.antecedent!, ...updates },
    }));
  };

  const updateBehavior = (updates: Partial<ABCRecordType['behavior']>) => {
    setFormData(prev => ({
      ...prev,
      behavior: { ...prev.behavior!, ...updates },
    }));
  };

  const updateConsequence = (updates: Partial<ABCRecordType['consequence']>) => {
    setFormData(prev => ({
      ...prev,
      consequence: { ...prev.consequence!, ...updates },
    }));
  };

  if (!isOpen) return null;

  const currentColor = STEPS[currentStep].color;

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
          <div className={`bg-gradient-to-r ${currentColor} p-4 text-white`}>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="text-2xl">🔬</span>
                <h2 className="text-lg font-bold">Análisis ABC</h2>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Visual ABC */}
            <div className="flex items-center justify-center gap-2 mb-2">
              {['A', 'B', 'C', '💡'].map((letter, index) => (
                <React.Fragment key={letter}>
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg ${
                      index <= currentStep ? 'bg-white text-indigo-600' : 'bg-white/30 text-white'
                    }`}
                  >
                    {letter}
                  </div>
                  {index < 3 && (
                    <ArrowRight className={`w-4 h-4 ${index < currentStep ? 'text-white' : 'text-white/50'}`} />
                  )}
                </React.Fragment>
              ))}
            </div>
            <p className="text-center text-white/90 text-sm">{STEPS[currentStep].title}</p>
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
                  <StepAntecedent
                    data={formData.antecedent!}
                    updateData={updateAntecedent}
                  />
                )}
                {currentStep === 1 && (
                  <StepBehavior
                    data={formData.behavior!}
                    updateData={updateBehavior}
                  />
                )}
                {currentStep === 2 && (
                  <StepConsequence
                    data={formData.consequence!}
                    updateData={updateConsequence}
                  />
                )}
                {currentStep === 3 && (
                  <StepReflection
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
                    ? `bg-gradient-to-r ${currentColor} text-white`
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
                    Guardar Análisis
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

const StepAntecedent: React.FC<{
  data: ABCRecordType['antecedent'];
  updateData: (updates: Partial<ABCRecordType['antecedent']>) => void;
}> = ({ data, updateData }) => (
  <div className="space-y-5">
    <div className="bg-cyan-50 border border-cyan-100 rounded-xl p-3">
      <p className="text-cyan-800 text-sm">
        <Zap className="w-4 h-4 inline mr-1" />
        <span className="font-semibold">Antecedente:</span> ¿Qué pasó justo ANTES del comportamiento?
      </p>
    </div>

    <div>
      <label className="block text-gray-700 font-medium mb-2">
        Describe la situación
      </label>
      <textarea
        value={data.situation}
        onChange={(e) => updateData({ situation: e.target.value })}
        placeholder="¿Dónde estabas? ¿Qué estaba pasando? ¿Quién estaba?"
        rows={3}
        className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-cyan-300"
      />
    </div>

    <div>
      <label className="block text-gray-700 font-medium mb-2">
        Disparador interno (pensamiento, emoción, sensación)
      </label>
      <textarea
        value={data.internalTrigger || ''}
        onChange={(e) => updateData({ internalTrigger: e.target.value })}
        placeholder="¿Qué pensaste o sentiste justo antes?"
        rows={2}
        className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-cyan-300"
      />
    </div>

    <div>
      <label className="block text-gray-700 font-medium mb-2">
        Disparador externo (evento, persona, lugar)
      </label>
      <textarea
        value={data.externalTrigger || ''}
        onChange={(e) => updateData({ externalTrigger: e.target.value })}
        placeholder="¿Qué pasó afuera que activó esto?"
        rows={2}
        className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-cyan-300"
      />
    </div>
  </div>
);

const StepBehavior: React.FC<{
  data: ABCRecordType['behavior'];
  updateData: (updates: Partial<ABCRecordType['behavior']>) => void;
}> = ({ data, updateData }) => (
  <div className="space-y-5">
    <div className="bg-blue-50 border border-blue-100 rounded-xl p-3">
      <p className="text-blue-800 text-sm">
        <User className="w-4 h-4 inline mr-1" />
        <span className="font-semibold">Comportamiento:</span> ¿Qué HICISTE?
      </p>
    </div>

    <div>
      <label className="block text-gray-700 font-medium mb-2">Tipo de comportamiento</label>
      <div className="grid grid-cols-2 gap-2">
        {BEHAVIOR_TYPES.map((type) => (
          <button
            key={type.value}
            onClick={() => updateData({ type: type.value })}
            className={`p-3 rounded-xl border-2 text-left ${
              data.type === type.value
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <span className="text-xl">{type.emoji}</span>
            <p className="text-sm font-medium mt-1">{type.label}</p>
            <p className="text-xs text-gray-500">{type.description}</p>
          </button>
        ))}
      </div>
    </div>

    <div>
      <label className="block text-gray-700 font-medium mb-2">
        Describe exactamente lo que hiciste
      </label>
      <textarea
        value={data.description}
        onChange={(e) => updateData({ description: e.target.value })}
        placeholder="Sé específico: ¿qué acciones tomaste?"
        rows={3}
        className="w-full p-3 border rounded-xl"
      />
    </div>

    <div>
      <label className="block text-gray-700 font-medium mb-2">
        Intensidad del impulso: {data.intensity}/10
      </label>
      <input
        type="range"
        min={1}
        max={10}
        value={data.intensity}
        onChange={(e) => updateData({ intensity: Number(e.target.value) as EmotionIntensity })}
        className="w-full"
      />
    </div>
  </div>
);

const StepConsequence: React.FC<{
  data: ABCRecordType['consequence'];
  updateData: (updates: Partial<ABCRecordType['consequence']>) => void;
}> = ({ data, updateData }) => (
  <div className="space-y-5">
    <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-3">
      <p className="text-indigo-800 text-sm">
        <ArrowRight className="w-4 h-4 inline mr-1" />
        <span className="font-semibold">Consecuencia:</span> ¿Qué pasó DESPUÉS?
      </p>
    </div>

    <div>
      <label className="block text-gray-700 font-medium mb-2">
        Resultado inmediato
      </label>
      <textarea
        value={data.immediate}
        onChange={(e) => updateData({ immediate: e.target.value })}
        placeholder="¿Qué pasó justo después de tu comportamiento?"
        rows={2}
        className="w-full p-3 border rounded-xl"
      />
    </div>

    <div>
      <label className="block text-gray-700 font-medium mb-2">¿Cómo te sentiste después?</label>
      <div className="flex flex-wrap gap-2">
        {EMOTION_OPTIONS.slice(0, 6).map((emotion) => (
          <button
            key={emotion.value}
            onClick={() => updateData({ emotionAfter: emotion.value })}
            className={`px-3 py-2 rounded-full text-sm ${
              data.emotionAfter === emotion.value
                ? 'bg-indigo-600 text-white'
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
        Intensidad emocional: {data.intensityAfter}/10
      </label>
      <input
        type="range"
        min={1}
        max={10}
        value={data.intensityAfter}
        onChange={(e) => updateData({ intensityAfter: Number(e.target.value) as EmotionIntensity })}
        className="w-full"
      />
    </div>

    <div>
      <label className="block text-gray-700 font-medium mb-2">Tipo de refuerzo</label>
      <div className="space-y-2">
        {REINFORCEMENT_TYPES.map((type) => (
          <button
            key={type.value}
            onClick={() => updateData({ reinforcementType: type.value })}
            className={`w-full p-3 rounded-xl border-2 text-left ${
              data.reinforcementType === type.value
                ? 'border-indigo-500 bg-indigo-50'
                : 'border-gray-200'
            }`}
          >
            <p className="font-medium text-sm">{type.label}</p>
            <p className="text-xs text-gray-500">{type.description}</p>
          </button>
        ))}
      </div>
    </div>

    <div>
      <label className="block text-gray-700 font-medium mb-2">
        ¿A largo plazo, esto ayuda o empeora el problema?
      </label>
      <textarea
        value={data.longTermEffect || ''}
        onChange={(e) => updateData({ longTermEffect: e.target.value })}
        placeholder="Reflexiona sobre el efecto a largo plazo..."
        rows={2}
        className="w-full p-3 border rounded-xl"
      />
    </div>
  </div>
);

const StepReflection: React.FC<{
  formData: Partial<ABCRecordType>;
  updateFormData: (updates: Partial<ABCRecordType>) => void;
}> = ({ formData, updateFormData }) => (
  <div className="space-y-5">
    <div className="bg-purple-50 border border-purple-100 rounded-xl p-3">
      <p className="text-purple-800 text-sm">
        <Lightbulb className="w-4 h-4 inline mr-1" />
        <span className="font-semibold">Reflexión:</span> ¿Qué puedes aprender de este análisis?
      </p>
    </div>

    {/* Resumen visual */}
    <div className="bg-gray-50 rounded-xl p-4 space-y-3">
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 bg-cyan-500 rounded-full flex items-center justify-center text-white font-bold">A</div>
        <p className="text-sm text-gray-700 flex-1">{formData.antecedent?.situation || '...'}</p>
      </div>
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">B</div>
        <p className="text-sm text-gray-700 flex-1">{formData.behavior?.description || '...'}</p>
      </div>
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 bg-indigo-500 rounded-full flex items-center justify-center text-white font-bold">C</div>
        <p className="text-sm text-gray-700 flex-1">{formData.consequence?.immediate || '...'}</p>
      </div>
    </div>

    <div>
      <label className="block text-gray-700 font-medium mb-2">
        ¿Para qué te sirvió este comportamiento?
      </label>
      <textarea
        value={formData.functionOfBehavior || ''}
        onChange={(e) => updateFormData({ functionOfBehavior: e.target.value })}
        placeholder="Ej: Me ayudó a evitar la ansiedad momentáneamente..."
        rows={2}
        className="w-full p-3 border rounded-xl"
      />
    </div>

    <div>
      <label className="block text-gray-700 font-medium mb-2">
        ¿Qué podrías hacer diferente la próxima vez?
      </label>
      <textarea
        value={formData.alternativeBehavior || ''}
        onChange={(e) => updateFormData({ alternativeBehavior: e.target.value })}
        placeholder="Un comportamiento alternativo más adaptativo..."
        rows={2}
        className="w-full p-3 border rounded-xl"
      />
    </div>

    <div className="bg-green-50 border border-green-100 rounded-xl p-3">
      <p className="text-green-800 text-sm">
        <CheckCircle2 className="w-4 h-4 inline mr-1" />
        <span className="font-semibold">Excelente análisis.</span> Entender el ciclo A→B→C
        es el primer paso para cambiarlo.
      </p>
    </div>
  </div>
);

export default ABCRecordSheet;
