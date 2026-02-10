/**
 * EmotionRecordSheet - Hoja de Registro de Emociones
 *
 * Modal interactivo para registrar emociones en el momento.
 *
 * Campos:
 * 1. Emoción (con intensidad)
 * 2. Evento desencadenante (situación o pensamiento)
 * 3. Comportamiento (lo que hice)
 * 4. Consecuencias
 *
 * "Cuando sienta una emoción fuerte, anótela y reflexione sobre ella"
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ChevronRight,
  ChevronLeft,
  Heart,
  Sparkles,
  Brain,
  CheckCircle2,
  AlertCircle,
  Clock,
  MapPin,
} from 'lucide-react';

import type { EmotionRecord, EmotionIntensity, RecordSheetProps } from '../types';
import { EMOTION_OPTIONS, INTENSITY_LABELS } from '../types';
import type { ThoughtEmotion } from '../../../db/database';

// ============================================================================
// CONSTANTES
// ============================================================================

const STEPS = [
  { id: 'emotion', title: 'Emoción', icon: Heart, description: '¿Qué estás sintiendo?' },
  { id: 'trigger', title: 'Desencadenante', icon: Sparkles, description: '¿Qué lo provocó?' },
  { id: 'behavior', title: 'Comportamiento', icon: Brain, description: '¿Qué hiciste?' },
  { id: 'consequences', title: 'Consecuencias', icon: CheckCircle2, description: '¿Qué pasó después?' },
];

const TRIGGER_TYPES = [
  { value: 'situation', label: 'Una situación', emoji: '🎬' },
  { value: 'thought', label: 'Un pensamiento', emoji: '💭' },
  { value: 'physical', label: 'Sensación física', emoji: '🫀' },
  { value: 'memory', label: 'Un recuerdo', emoji: '📷' },
  { value: 'other', label: 'Otro', emoji: '❓' },
] as const;

const BEHAVIOR_TYPES = [
  { value: 'action', label: 'Actué/Hice algo', emoji: '🏃' },
  { value: 'avoidance', label: 'Evité algo', emoji: '🙈' },
  { value: 'escape', label: 'Me fui/Escapé', emoji: '🚪' },
  { value: 'freeze', label: 'Me paralicé', emoji: '🧊' },
  { value: 'other', label: 'Otro', emoji: '❓' },
] as const;

const TIME_OPTIONS = [
  { value: 'morning', label: 'Mañana', emoji: '🌅' },
  { value: 'afternoon', label: 'Tarde', emoji: '☀️' },
  { value: 'evening', label: 'Noche', emoji: '🌆' },
  { value: 'night', label: 'Madrugada', emoji: '🌙' },
] as const;

// ============================================================================
// COMPONENTE PRINCIPAL
// ============================================================================

export const EmotionRecordSheet: React.FC<RecordSheetProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData,
  mode = 'create',
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [saving, setSaving] = useState(false);

  // Estado del formulario
  const [formData, setFormData] = useState<Partial<EmotionRecord>>({
    emotion: undefined,
    emotionIntensity: 5,
    secondaryEmotions: [],
    triggerEvent: '',
    triggerType: 'situation',
    behavior: '',
    behaviorType: 'action',
    consequences: {
      immediate: '',
      shortTerm: '',
      thoughtAfter: '',
    },
    reflection: '',
    timeOfDay: getCurrentTimeOfDay(),
    location: '',
  });

  // Reset al abrir
  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setFormData(initialData);
      } else {
        setFormData({
          emotion: undefined,
          emotionIntensity: 5,
          secondaryEmotions: [],
          triggerEvent: '',
          triggerType: 'situation',
          behavior: '',
          behaviorType: 'action',
          consequences: {
            immediate: '',
            shortTerm: '',
            thoughtAfter: '',
          },
          reflection: '',
          timeOfDay: getCurrentTimeOfDay(),
          location: '',
        });
      }
      setCurrentStep(0);
    }
  }, [isOpen, initialData]);

  // Validación por paso
  const isStepValid = (step: number): boolean => {
    switch (step) {
      case 0: // Emoción
        return !!formData.emotion && !!formData.emotionIntensity;
      case 1: // Desencadenante
        return !!formData.triggerEvent && formData.triggerEvent.length >= 10;
      case 2: // Comportamiento
        return !!formData.behavior && formData.behavior.length >= 5;
      case 3: // Consecuencias
        return !!formData.consequences?.immediate && formData.consequences.immediate.length >= 5;
      default:
        return true;
    }
  };

  const handleNext = () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const record: EmotionRecord = {
        ...formData as EmotionRecord,
        oderId: 'default-user', // TODO: Obtener de contexto
        timestamp: new Date(),
        intensityAfterRecording: formData.emotionIntensity,
      };
      await onSave(record);
      onClose();
    } catch (error) {
      console.error('Error saving emotion record:', error);
    } finally {
      setSaving(false);
    }
  };

  const updateFormData = (updates: Partial<EmotionRecord>) => {
    setFormData(prev => ({ ...prev, ...updates }));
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
          className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl max-h-[90vh] overflow-hidden flex flex-col"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-600 to-indigo-600 p-4 text-white">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="text-2xl">💜</span>
                <h2 className="text-lg font-bold">Registro de Emociones</h2>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-white/20 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Progress Steps */}
            <div className="flex items-center justify-between">
              {STEPS.map((step, index) => {
                const Icon = step.icon;
                const isActive = index === currentStep;
                const isComplete = index < currentStep;
                return (
                  <div
                    key={step.id}
                    className={`flex flex-col items-center ${
                      isActive ? 'opacity-100' : 'opacity-60'
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center mb-1 ${
                        isComplete
                          ? 'bg-green-400'
                          : isActive
                          ? 'bg-white text-purple-600'
                          : 'bg-white/30'
                      }`}
                    >
                      {isComplete ? (
                        <CheckCircle2 className="w-5 h-5 text-white" />
                      ) : (
                        <Icon className={`w-4 h-4 ${isActive ? '' : 'text-white'}`} />
                      )}
                    </div>
                    <span className="text-xs">{step.title}</span>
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
                transition={{ duration: 0.2 }}
              >
                {currentStep === 0 && (
                  <StepEmotion
                    formData={formData}
                    updateFormData={updateFormData}
                  />
                )}
                {currentStep === 1 && (
                  <StepTrigger
                    formData={formData}
                    updateFormData={updateFormData}
                  />
                )}
                {currentStep === 2 && (
                  <StepBehavior
                    formData={formData}
                    updateFormData={updateFormData}
                  />
                )}
                {currentStep === 3 && (
                  <StepConsequences
                    formData={formData}
                    updateFormData={updateFormData}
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
              className={`flex items-center gap-1 px-4 py-2 rounded-xl font-medium transition-colors ${
                currentStep === 0
                  ? 'text-gray-300 cursor-not-allowed'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
              Atrás
            </button>

            {currentStep < STEPS.length - 1 ? (
              <button
                onClick={handleNext}
                disabled={!isStepValid(currentStep)}
                className={`flex items-center gap-1 px-6 py-2 rounded-xl font-semibold transition-all ${
                  isStepValid(currentStep)
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:shadow-lg'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                Siguiente
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleSave}
                disabled={!isStepValid(currentStep) || saving}
                className={`flex items-center gap-2 px-6 py-2 rounded-xl font-semibold transition-all ${
                  isStepValid(currentStep) && !saving
                    ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:shadow-lg'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                {saving ? (
                  <>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                    />
                    Guardando...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    Guardar Registro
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
// PASO 1: EMOCIÓN
// ============================================================================

const StepEmotion: React.FC<{
  formData: Partial<EmotionRecord>;
  updateFormData: (updates: Partial<EmotionRecord>) => void;
}> = ({ formData, updateFormData }) => {
  return (
    <div className="space-y-6">
      {/* Instrucción */}
      <div className="bg-purple-50 border border-purple-100 rounded-xl p-3">
        <p className="text-purple-800 text-sm">
          <span className="font-semibold">Cuando sientas una emoción fuerte</span>, anótala aquí.
          No la juzgues, solo obsérvala.
        </p>
      </div>

      {/* Selector de emoción principal */}
      <div>
        <label className="block text-gray-700 font-medium mb-3">
          ¿Qué emoción estás sintiendo ahora?
        </label>
        <div className="grid grid-cols-2 gap-2">
          {EMOTION_OPTIONS.map((emotion) => (
            <motion.button
              key={emotion.value}
              onClick={() => updateFormData({ emotion: emotion.value })}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`p-3 rounded-xl border-2 text-left transition-all ${
                formData.emotion === emotion.value
                  ? 'border-purple-500 bg-purple-50 shadow-md'
                  : 'border-gray-200 hover:border-gray-300 bg-white'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="text-2xl">{emotion.emoji}</span>
                <span className="font-medium text-gray-800">{emotion.label}</span>
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Slider de intensidad */}
      {formData.emotion && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <label className="block text-gray-700 font-medium mb-3">
            ¿Qué tan intensa es? ({formData.emotionIntensity}/10)
          </label>
          <div className="relative">
            <input
              type="range"
              min={1}
              max={10}
              value={formData.emotionIntensity}
              onChange={(e) => updateFormData({ emotionIntensity: Number(e.target.value) as EmotionIntensity })}
              className="w-full h-3 bg-gradient-to-r from-green-300 via-yellow-300 to-red-400 rounded-full appearance-none cursor-pointer"
              style={{
                background: `linear-gradient(to right, #86efac 0%, #fde047 50%, #f87171 100%)`,
              }}
            />
            <div className="flex justify-between mt-2 text-xs text-gray-500">
              <span>Leve</span>
              <span>Moderada</span>
              <span>Intensa</span>
            </div>
          </div>
          <p className="text-center mt-2 text-sm text-gray-600">
            {INTENSITY_LABELS[formData.emotionIntensity as EmotionIntensity]}
          </p>
        </motion.div>
      )}

      {/* Contexto rápido */}
      {formData.emotion && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex gap-3"
        >
          <div className="flex-1">
            <label className="block text-gray-600 text-sm mb-1">
              <Clock className="w-3 h-3 inline mr-1" />
              Momento
            </label>
            <select
              value={formData.timeOfDay}
              onChange={(e) => updateFormData({ timeOfDay: e.target.value as any })}
              className="w-full p-2 border rounded-lg text-sm"
            >
              {TIME_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.emoji} {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex-1">
            <label className="block text-gray-600 text-sm mb-1">
              <MapPin className="w-3 h-3 inline mr-1" />
              Lugar (opcional)
            </label>
            <input
              type="text"
              value={formData.location || ''}
              onChange={(e) => updateFormData({ location: e.target.value })}
              placeholder="Casa, trabajo..."
              className="w-full p-2 border rounded-lg text-sm"
            />
          </div>
        </motion.div>
      )}
    </div>
  );
};

// ============================================================================
// PASO 2: DESENCADENANTE
// ============================================================================

const StepTrigger: React.FC<{
  formData: Partial<EmotionRecord>;
  updateFormData: (updates: Partial<EmotionRecord>) => void;
}> = ({ formData, updateFormData }) => {
  const selectedEmotion = EMOTION_OPTIONS.find(e => e.value === formData.emotion);

  return (
    <div className="space-y-5">
      {/* Resumen de emoción */}
      <div className="bg-gray-50 rounded-xl p-3 flex items-center gap-3">
        <span className="text-3xl">{selectedEmotion?.emoji}</span>
        <div>
          <p className="font-medium text-gray-800">{selectedEmotion?.label}</p>
          <p className="text-sm text-gray-500">Intensidad: {formData.emotionIntensity}/10</p>
        </div>
      </div>

      {/* Tipo de desencadenante */}
      <div>
        <label className="block text-gray-700 font-medium mb-2">
          ¿Qué provocó esta emoción?
        </label>
        <div className="flex flex-wrap gap-2">
          {TRIGGER_TYPES.map((trigger) => (
            <button
              key={trigger.value}
              onClick={() => updateFormData({ triggerType: trigger.value })}
              className={`px-3 py-2 rounded-full text-sm font-medium transition-all ${
                formData.triggerType === trigger.value
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {trigger.emoji} {trigger.label}
            </button>
          ))}
        </div>
      </div>

      {/* Descripción del desencadenante */}
      <div>
        <label className="block text-gray-700 font-medium mb-2">
          Describe el evento desencadenante
        </label>
        <textarea
          value={formData.triggerEvent || ''}
          onChange={(e) => updateFormData({ triggerEvent: e.target.value })}
          placeholder={
            formData.triggerType === 'situation'
              ? "¿Qué estaba pasando? ¿Dónde estabas? ¿Quién estaba?"
              : formData.triggerType === 'thought'
              ? "¿Qué pensamiento te vino a la mente?"
              : formData.triggerType === 'physical'
              ? "¿Qué sensación física sentiste? ¿Dónde en tu cuerpo?"
              : formData.triggerType === 'memory'
              ? "¿Qué recuerdo te vino? ¿Qué lo activó?"
              : "Describe lo que pasó..."
          }
          rows={4}
          className="w-full p-3 border rounded-xl text-gray-800 placeholder-gray-400 focus:ring-2 focus:ring-purple-300 focus:border-purple-400"
        />
        <p className="text-xs text-gray-500 mt-1">
          {formData.triggerEvent?.length || 0}/10 caracteres mínimo
        </p>
      </div>

      {/* Tip */}
      <div className="bg-blue-50 border border-blue-100 rounded-xl p-3">
        <p className="text-blue-800 text-sm">
          <AlertCircle className="w-4 h-4 inline mr-1" />
          <span className="font-medium">Tip:</span> Sé específico. En lugar de "me sentí mal",
          describe exactamente qué pasó.
        </p>
      </div>
    </div>
  );
};

// ============================================================================
// PASO 3: COMPORTAMIENTO
// ============================================================================

const StepBehavior: React.FC<{
  formData: Partial<EmotionRecord>;
  updateFormData: (updates: Partial<EmotionRecord>) => void;
}> = ({ formData, updateFormData }) => {
  return (
    <div className="space-y-5">
      {/* Tipo de comportamiento */}
      <div>
        <label className="block text-gray-700 font-medium mb-2">
          ¿Cómo reaccionaste?
        </label>
        <div className="grid grid-cols-2 gap-2">
          {BEHAVIOR_TYPES.map((behavior) => (
            <button
              key={behavior.value}
              onClick={() => updateFormData({ behaviorType: behavior.value })}
              className={`p-3 rounded-xl border-2 text-left transition-all ${
                formData.behaviorType === behavior.value
                  ? 'border-purple-500 bg-purple-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <span className="text-xl">{behavior.emoji}</span>
              <p className="text-sm font-medium text-gray-700 mt-1">{behavior.label}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Descripción del comportamiento */}
      <div>
        <label className="block text-gray-700 font-medium mb-2">
          ¿Qué hiciste exactamente?
        </label>
        <textarea
          value={formData.behavior || ''}
          onChange={(e) => updateFormData({ behavior: e.target.value })}
          placeholder={
            formData.behaviorType === 'action'
              ? "¿Qué acción tomaste? ¿Qué dijiste o hiciste?"
              : formData.behaviorType === 'avoidance'
              ? "¿Qué evitaste hacer? ¿Cómo lo evitaste?"
              : formData.behaviorType === 'escape'
              ? "¿De qué o de quién te fuiste? ¿Cómo?"
              : formData.behaviorType === 'freeze'
              ? "¿Cómo se sintió la parálisis? ¿Cuánto duró?"
              : "Describe tu comportamiento..."
          }
          rows={3}
          className="w-full p-3 border rounded-xl text-gray-800 placeholder-gray-400 focus:ring-2 focus:ring-purple-300 focus:border-purple-400"
        />
      </div>

      {/* Reflexión sobre el comportamiento */}
      <div className="bg-amber-50 border border-amber-100 rounded-xl p-3">
        <p className="text-amber-800 text-sm">
          <span className="font-semibold">Recuerda:</span> No hay comportamientos "malos".
          Estamos observando para entender, no para juzgar.
        </p>
      </div>
    </div>
  );
};

// ============================================================================
// PASO 4: CONSECUENCIAS
// ============================================================================

const StepConsequences: React.FC<{
  formData: Partial<EmotionRecord>;
  updateFormData: (updates: Partial<EmotionRecord>) => void;
}> = ({ formData, updateFormData }) => {
  const updateConsequences = (key: keyof NonNullable<EmotionRecord['consequences']>, value: string) => {
    updateFormData({
      consequences: {
        ...formData.consequences,
        immediate: formData.consequences?.immediate || '',
        shortTerm: formData.consequences?.shortTerm || '',
        [key]: value,
      },
    });
  };

  return (
    <div className="space-y-5">
      {/* Consecuencia inmediata */}
      <div>
        <label className="block text-gray-700 font-medium mb-2">
          ¿Qué pasó justo después?
        </label>
        <textarea
          value={formData.consequences?.immediate || ''}
          onChange={(e) => updateConsequences('immediate', e.target.value)}
          placeholder="¿Qué ocurrió inmediatamente después de tu comportamiento?"
          rows={2}
          className="w-full p-3 border rounded-xl text-gray-800 placeholder-gray-400 focus:ring-2 focus:ring-purple-300 focus:border-purple-400"
        />
      </div>

      {/* Consecuencia a corto plazo */}
      <div>
        <label className="block text-gray-700 font-medium mb-2">
          ¿Cómo te sentiste después? (corto plazo)
        </label>
        <textarea
          value={formData.consequences?.shortTerm || ''}
          onChange={(e) => updateConsequences('shortTerm', e.target.value)}
          placeholder="En las siguientes horas, ¿cómo te sentiste?"
          rows={2}
          className="w-full p-3 border rounded-xl text-gray-800 placeholder-gray-400 focus:ring-2 focus:ring-purple-300 focus:border-purple-400"
        />
      </div>

      {/* Pensamiento después */}
      <div>
        <label className="block text-gray-700 font-medium mb-2">
          ¿Qué pensaste después? (opcional)
        </label>
        <textarea
          value={formData.consequences?.thoughtAfter || ''}
          onChange={(e) => updateConsequences('thoughtAfter', e.target.value)}
          placeholder="¿Tuviste algún pensamiento sobre lo que pasó?"
          rows={2}
          className="w-full p-3 border rounded-xl text-gray-800 placeholder-gray-400 focus:ring-2 focus:ring-purple-300 focus:border-purple-400"
        />
      </div>

      {/* Reflexión final */}
      <div>
        <label className="block text-gray-700 font-medium mb-2">
          Reflexión (opcional)
        </label>
        <textarea
          value={formData.reflection || ''}
          onChange={(e) => updateFormData({ reflection: e.target.value })}
          placeholder="¿Hay algo que aprendiste o notaste al escribir esto?"
          rows={2}
          className="w-full p-3 border rounded-xl text-gray-800 placeholder-gray-400 focus:ring-2 focus:ring-purple-300 focus:border-purple-400"
        />
      </div>

      {/* Mensaje de cierre */}
      <div className="bg-green-50 border border-green-100 rounded-xl p-3">
        <p className="text-green-800 text-sm">
          <CheckCircle2 className="w-4 h-4 inline mr-1" />
          <span className="font-semibold">Excelente trabajo.</span> El simple acto de escribir
          esto ya está ayudando a tu cerebro a procesar la emoción de forma más lógica.
        </p>
      </div>
    </div>
  );
};

// ============================================================================
// HELPERS
// ============================================================================

function getCurrentTimeOfDay(): 'morning' | 'afternoon' | 'evening' | 'night' {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 21) return 'evening';
  return 'night';
}

export default EmotionRecordSheet;
