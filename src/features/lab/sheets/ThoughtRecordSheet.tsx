/**
 * ThoughtRecordSheet - Hoja de Registro de Pensamientos Automáticos
 *
 * Modal para registrar y examinar pensamientos automáticos.
 *
 * Campos:
 * 1. Situación
 * 2. Pensamiento automático + credibilidad
 * 3. Emoción resultante
 * 4. Evidencia a favor/en contra
 * 5. Pensamiento alternativo
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ChevronRight,
  ChevronLeft,
  MessageSquare,
  Brain,
  Heart,
  Scale,
  Lightbulb,
  CheckCircle2,
  HelpCircle,
} from 'lucide-react';

import type { ThoughtRecordSheet as ThoughtRecordType, EmotionIntensity, RecordSheetProps } from '../types';
import { EMOTION_OPTIONS, INTENSITY_LABELS } from '../types';
import type { ThoughtEmotion, CognitivePattern } from '../../../db/database';

// ============================================================================
// CONSTANTES
// ============================================================================

const STEPS = [
  { id: 'situation', title: 'Situación', icon: MessageSquare },
  { id: 'thought', title: 'Pensamiento', icon: Brain },
  { id: 'emotion', title: 'Emoción', icon: Heart },
  { id: 'evidence', title: 'Evidencia', icon: Scale },
  { id: 'alternative', title: 'Alternativa', icon: Lightbulb },
];

const SITUATION_CATEGORIES = [
  { value: 'work', label: 'Trabajo', emoji: '💼' },
  { value: 'family', label: 'Familia', emoji: '👨‍👩‍👧' },
  { value: 'social', label: 'Social', emoji: '👥' },
  { value: 'health', label: 'Salud', emoji: '🏥' },
  { value: 'home', label: 'Hogar', emoji: '🏠' },
  { value: 'other', label: 'Otro', emoji: '📝' },
] as const;

const COGNITIVE_PATTERNS_INFO: Record<CognitivePattern, { name: string; description: string; emoji: string }> = {
  all_or_nothing: {
    name: 'Todo o Nada',
    description: 'Ver las cosas en blanco o negro, sin matices',
    emoji: '⚫⚪',
  },
  fortune_telling: {
    name: 'Adivinación',
    description: 'Predecir que las cosas saldrán mal',
    emoji: '🔮',
  },
  magnification: {
    name: 'Magnificación',
    description: 'Exagerar la importancia de los problemas',
    emoji: '🔍',
  },
  should_statements: {
    name: 'Debería',
    description: 'Reglas rígidas sobre cómo deberían ser las cosas',
    emoji: '📋',
  },
  emotional_reasoning: {
    name: 'Razonamiento Emocional',
    description: 'Creer algo porque lo siento así',
    emoji: '💭',
  },
  mind_reading: {
    name: 'Lectura de Mente',
    description: 'Asumir que sé lo que otros piensan',
    emoji: '🧠',
  },
  mental_filter: {
    name: 'Filtro Mental',
    description: 'Enfocarse solo en lo negativo',
    emoji: '🕶️',
  },
  disqualifying_positive: {
    name: 'Descalificar lo Positivo',
    description: 'Restar importancia a lo bueno',
    emoji: '❌',
  },
  personalization: {
    name: 'Personalización',
    description: 'Asumir culpa excesiva',
    emoji: '👆',
  },
  labeling: {
    name: 'Etiquetado',
    description: 'Ponerse etiquetas negativas globales',
    emoji: '🏷️',
  },
  overgeneralization: {
    name: 'Sobregeneralización',
    description: 'Un evento negativo = patrón permanente',
    emoji: '🔄',
  },
};

// ============================================================================
// COMPONENTE PRINCIPAL
// ============================================================================

export const ThoughtRecordSheet: React.FC<RecordSheetProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData,
  mode = 'create',
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [showPatternHelp, setShowPatternHelp] = useState(false);

  const [formData, setFormData] = useState<Partial<ThoughtRecordType>>({
    situation: '',
    situationCategory: 'other',
    automaticThought: '',
    believability: 7,
    emotion: undefined,
    emotionIntensity: 5,
    cognitivePattern: undefined,
    evidenceFor: '',
    evidenceAgainst: '',
    alternativeThought: '',
    newBelievability: undefined,
    newEmotionIntensity: undefined,
    isComplete: false,
  });

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setFormData(initialData);
      } else {
        setFormData({
          situation: '',
          situationCategory: 'other',
          automaticThought: '',
          believability: 7,
          emotion: undefined,
          emotionIntensity: 5,
          cognitivePattern: undefined,
          evidenceFor: '',
          evidenceAgainst: '',
          alternativeThought: '',
          newBelievability: undefined,
          newEmotionIntensity: undefined,
          isComplete: false,
        });
      }
      setCurrentStep(0);
    }
  }, [isOpen, initialData]);

  const isStepValid = (step: number): boolean => {
    switch (step) {
      case 0: return !!formData.situation && formData.situation.length >= 10;
      case 1: return !!formData.automaticThought && formData.automaticThought.length >= 5;
      case 2: return !!formData.emotion;
      case 3: return true; // Evidencia es opcional
      case 4: return true; // Alternativa es opcional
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
      const record: ThoughtRecordType = {
        ...formData as ThoughtRecordType,
        oderId: 'default-user',
        timestamp: new Date(),
        isComplete: !!(formData.alternativeThought && formData.evidenceAgainst),
      };
      await onSave(record);
      onClose();
    } catch (error) {
      console.error('Error saving thought record:', error);
    } finally {
      setSaving(false);
    }
  };

  const updateFormData = (updates: Partial<ThoughtRecordType>) => {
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
          <div className="bg-gradient-to-r from-indigo-600 to-blue-600 p-4 text-white">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="text-2xl">💭</span>
                <h2 className="text-lg font-bold">Registro de Pensamientos</h2>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Progress */}
            <div className="flex items-center gap-1">
              {STEPS.map((step, index) => (
                <div
                  key={step.id}
                  className={`flex-1 h-1.5 rounded-full transition-colors ${
                    index <= currentStep ? 'bg-white' : 'bg-white/30'
                  }`}
                />
              ))}
            </div>
            <p className="text-white/80 text-sm mt-2 text-center">
              {STEPS[currentStep].title} ({currentStep + 1}/{STEPS.length})
            </p>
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
                  <StepSituation formData={formData} updateFormData={updateFormData} />
                )}
                {currentStep === 1 && (
                  <StepThought
                    formData={formData}
                    updateFormData={updateFormData}
                    showPatternHelp={showPatternHelp}
                    setShowPatternHelp={setShowPatternHelp}
                  />
                )}
                {currentStep === 2 && (
                  <StepEmotion formData={formData} updateFormData={updateFormData} />
                )}
                {currentStep === 3 && (
                  <StepEvidence formData={formData} updateFormData={updateFormData} />
                )}
                {currentStep === 4 && (
                  <StepAlternative formData={formData} updateFormData={updateFormData} />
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
                    ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white'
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
  formData: Partial<ThoughtRecordType>;
  updateFormData: (updates: Partial<ThoughtRecordType>) => void;
}> = ({ formData, updateFormData }) => (
  <div className="space-y-5">
    <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-3">
      <p className="text-indigo-800 text-sm">
        <span className="font-semibold">Paso 1:</span> Describe la situación donde surgió el pensamiento.
      </p>
    </div>

    <div>
      <label className="block text-gray-700 font-medium mb-2">Categoría</label>
      <div className="flex flex-wrap gap-2">
        {SITUATION_CATEGORIES.map((cat) => (
          <button
            key={cat.value}
            onClick={() => updateFormData({ situationCategory: cat.value })}
            className={`px-3 py-2 rounded-full text-sm font-medium transition-all ${
              formData.situationCategory === cat.value
                ? 'bg-indigo-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {cat.emoji} {cat.label}
          </button>
        ))}
      </div>
    </div>

    <div>
      <label className="block text-gray-700 font-medium mb-2">¿Qué estaba pasando?</label>
      <textarea
        value={formData.situation || ''}
        onChange={(e) => updateFormData({ situation: e.target.value })}
        placeholder="Describe el momento: ¿dónde estabas? ¿qué hacías? ¿quién estaba?"
        rows={4}
        className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-indigo-300"
      />
    </div>
  </div>
);

const StepThought: React.FC<{
  formData: Partial<ThoughtRecordType>;
  updateFormData: (updates: Partial<ThoughtRecordType>) => void;
  showPatternHelp: boolean;
  setShowPatternHelp: (show: boolean) => void;
}> = ({ formData, updateFormData, showPatternHelp, setShowPatternHelp }) => (
  <div className="space-y-5">
    <div>
      <label className="block text-gray-700 font-medium mb-2">
        ¿Qué pensamiento te vino a la mente?
      </label>
      <textarea
        value={formData.automaticThought || ''}
        onChange={(e) => updateFormData({ automaticThought: e.target.value })}
        placeholder="Escribe el pensamiento exacto, tal como apareció..."
        rows={3}
        className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-indigo-300"
      />
    </div>

    <div>
      <label className="block text-gray-700 font-medium mb-2">
        ¿Cuánto crees este pensamiento? ({formData.believability}/10)
      </label>
      <input
        type="range"
        min={1}
        max={10}
        value={formData.believability}
        onChange={(e) => updateFormData({ believability: Number(e.target.value) as EmotionIntensity })}
        className="w-full h-2 bg-gray-200 rounded-full appearance-none cursor-pointer"
      />
      <div className="flex justify-between text-xs text-gray-500 mt-1">
        <span>No lo creo</span>
        <span>Totalmente</span>
      </div>
    </div>

    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="text-gray-700 font-medium">¿Detectas algún patrón? (opcional)</label>
        <button
          onClick={() => setShowPatternHelp(!showPatternHelp)}
          className="text-indigo-600 text-sm flex items-center gap-1"
        >
          <HelpCircle className="w-4 h-4" />
          Ayuda
        </button>
      </div>

      {showPatternHelp && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="bg-gray-50 rounded-xl p-3 mb-3 max-h-40 overflow-y-auto"
        >
          {Object.entries(COGNITIVE_PATTERNS_INFO).map(([key, info]) => (
            <div key={key} className="text-xs mb-2">
              <span className="font-medium">{info.emoji} {info.name}:</span>{' '}
              <span className="text-gray-600">{info.description}</span>
            </div>
          ))}
        </motion.div>
      )}

      <div className="grid grid-cols-2 gap-2 max-h-32 overflow-y-auto">
        {Object.entries(COGNITIVE_PATTERNS_INFO).slice(0, 6).map(([key, info]) => (
          <button
            key={key}
            onClick={() => updateFormData({
              cognitivePattern: formData.cognitivePattern === key ? undefined : key as CognitivePattern
            })}
            className={`p-2 rounded-lg text-left text-xs transition-all ${
              formData.cognitivePattern === key
                ? 'bg-indigo-100 border-2 border-indigo-500'
                : 'bg-gray-50 border border-gray-200'
            }`}
          >
            <span>{info.emoji}</span> {info.name}
          </button>
        ))}
      </div>
    </div>
  </div>
);

const StepEmotion: React.FC<{
  formData: Partial<ThoughtRecordType>;
  updateFormData: (updates: Partial<ThoughtRecordType>) => void;
}> = ({ formData, updateFormData }) => (
  <div className="space-y-5">
    <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-3">
      <p className="text-indigo-800 text-sm">
        ¿Qué emoción surgió con ese pensamiento?
      </p>
    </div>

    <div className="grid grid-cols-2 gap-2">
      {EMOTION_OPTIONS.map((emotion) => (
        <button
          key={emotion.value}
          onClick={() => updateFormData({ emotion: emotion.value })}
          className={`p-3 rounded-xl border-2 text-left ${
            formData.emotion === emotion.value
              ? 'border-indigo-500 bg-indigo-50'
              : 'border-gray-200 hover:border-gray-300'
          }`}
        >
          <span className="text-2xl">{emotion.emoji}</span>
          <p className="text-sm font-medium mt-1">{emotion.label}</p>
        </button>
      ))}
    </div>

    {formData.emotion && (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <label className="block text-gray-700 font-medium mb-2">
          Intensidad: {formData.emotionIntensity}/10
        </label>
        <input
          type="range"
          min={1}
          max={10}
          value={formData.emotionIntensity}
          onChange={(e) => updateFormData({ emotionIntensity: Number(e.target.value) as EmotionIntensity })}
          className="w-full"
        />
      </motion.div>
    )}
  </div>
);

const StepEvidence: React.FC<{
  formData: Partial<ThoughtRecordType>;
  updateFormData: (updates: Partial<ThoughtRecordType>) => void;
}> = ({ formData, updateFormData }) => (
  <div className="space-y-5">
    <div className="bg-amber-50 border border-amber-100 rounded-xl p-3">
      <p className="text-amber-800 text-sm">
        <Scale className="w-4 h-4 inline mr-1" />
        Examinemos la evidencia como un científico examina los datos.
      </p>
    </div>

    <div>
      <label className="block text-gray-700 font-medium mb-2">
        Evidencia A FAVOR del pensamiento
      </label>
      <textarea
        value={formData.evidenceFor || ''}
        onChange={(e) => updateFormData({ evidenceFor: e.target.value })}
        placeholder="¿Qué hechos apoyan este pensamiento?"
        rows={3}
        className="w-full p-3 border rounded-xl"
      />
    </div>

    <div>
      <label className="block text-gray-700 font-medium mb-2">
        Evidencia EN CONTRA del pensamiento
      </label>
      <textarea
        value={formData.evidenceAgainst || ''}
        onChange={(e) => updateFormData({ evidenceAgainst: e.target.value })}
        placeholder="¿Qué hechos contradicen este pensamiento?"
        rows={3}
        className="w-full p-3 border rounded-xl"
      />
    </div>
  </div>
);

const StepAlternative: React.FC<{
  formData: Partial<ThoughtRecordType>;
  updateFormData: (updates: Partial<ThoughtRecordType>) => void;
}> = ({ formData, updateFormData }) => (
  <div className="space-y-5">
    <div className="bg-green-50 border border-green-100 rounded-xl p-3">
      <p className="text-green-800 text-sm">
        <Lightbulb className="w-4 h-4 inline mr-1" />
        Considerando toda la evidencia, ¿hay una forma más equilibrada de ver esto?
      </p>
    </div>

    <div>
      <label className="block text-gray-700 font-medium mb-2">
        Pensamiento alternativo o más equilibrado
      </label>
      <textarea
        value={formData.alternativeThought || ''}
        onChange={(e) => updateFormData({ alternativeThought: e.target.value })}
        placeholder="¿Cómo podrías reformular el pensamiento original?"
        rows={3}
        className="w-full p-3 border rounded-xl"
      />
    </div>

    {formData.alternativeThought && (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
        <div>
          <label className="block text-gray-700 font-medium mb-2">
            ¿Cuánto crees ahora el pensamiento original? ({formData.newBelievability || formData.believability}/10)
          </label>
          <input
            type="range"
            min={1}
            max={10}
            value={formData.newBelievability || formData.believability}
            onChange={(e) => updateFormData({ newBelievability: Number(e.target.value) as EmotionIntensity })}
            className="w-full"
          />
        </div>

        <div>
          <label className="block text-gray-700 font-medium mb-2">
            ¿Cómo está tu emoción ahora? ({formData.newEmotionIntensity || formData.emotionIntensity}/10)
          </label>
          <input
            type="range"
            min={1}
            max={10}
            value={formData.newEmotionIntensity || formData.emotionIntensity}
            onChange={(e) => updateFormData({ newEmotionIntensity: Number(e.target.value) as EmotionIntensity })}
            className="w-full"
          />
        </div>

        {(formData.newBelievability || 0) < (formData.believability || 0) && (
          <div className="bg-green-100 rounded-xl p-3 text-center">
            <span className="text-green-700 font-medium">
              La credibilidad bajó {(formData.believability || 0) - (formData.newBelievability || 0)} puntos
            </span>
          </div>
        )}
      </motion.div>
    )}
  </div>
);

export default ThoughtRecordSheet;
