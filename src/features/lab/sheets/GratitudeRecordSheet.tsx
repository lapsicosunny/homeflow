/**
 * GratitudeRecordSheet - Diario de Gratitud
 *
 * Modal para registrar 3 cosas buenas del día.
 * Basado en el ejercicio "Three Good Things" de psicología positiva.
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Star,
  Sparkles,
  Heart,
  Sun,
  Plus,
  CheckCircle2,
  Trash2,
} from 'lucide-react';

import type { GratitudeRecordSheet as GratitudeRecordType, RecordSheetProps } from '../types';
import type { MoodLevel } from '../../../db/database';

// ============================================================================
// CONSTANTES
// ============================================================================

const MOOD_OPTIONS: Array<{ value: MoodLevel; emoji: string; label: string }> = [
  { value: 'very_bad', emoji: '😔', label: 'Muy mal' },
  { value: 'bad', emoji: '😕', label: 'Mal' },
  { value: 'neutral', emoji: '😐', label: 'Normal' },
  { value: 'good', emoji: '🙂', label: 'Bien' },
  { value: 'very_good', emoji: '😊', label: 'Muy bien' },
];

const EXAMPLE_PROMPTS = [
  'Algo que me hizo sonreír hoy...',
  'Un pequeño momento de paz...',
  'Alguien que me ayudó hoy...',
  'Algo que salió mejor de lo esperado...',
  'Un logro, por pequeño que sea...',
  'Algo bonito que vi o escuché...',
];

// ============================================================================
// COMPONENTE PRINCIPAL
// ============================================================================

export const GratitudeRecordSheet: React.FC<RecordSheetProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData,
  mode = 'create',
}) => {
  const [saving, setSaving] = useState(false);
  const [currentPrompt, setCurrentPrompt] = useState(0);

  const [formData, setFormData] = useState<Partial<GratitudeRecordType>>({
    date: new Date().toISOString().split('T')[0],
    goodThings: [
      { description: '', whyItHappened: '', howItMakesYouFeel: '' },
      { description: '', whyItHappened: '', howItMakesYouFeel: '' },
      { description: '', whyItHappened: '', howItMakesYouFeel: '' },
    ],
    overallMood: 'neutral',
    lookingForwardTo: '',
  });

  useEffect(() => {
    if (isOpen && !initialData) {
      setFormData({
        date: new Date().toISOString().split('T')[0],
        goodThings: [
          { description: '', whyItHappened: '', howItMakesYouFeel: '' },
          { description: '', whyItHappened: '', howItMakesYouFeel: '' },
          { description: '', whyItHappened: '', howItMakesYouFeel: '' },
        ],
        overallMood: 'neutral',
        lookingForwardTo: '',
      });
    }
  }, [isOpen, initialData]);

  // Rotar prompts cada 5 segundos
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentPrompt(prev => (prev + 1) % EXAMPLE_PROMPTS.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const updateGoodThing = (index: number, field: keyof GratitudeRecordType['goodThings'][0], value: string) => {
    setFormData(prev => {
      const newGoodThings = [...(prev.goodThings || [])];
      newGoodThings[index] = { ...newGoodThings[index], [field]: value };
      return { ...prev, goodThings: newGoodThings };
    });
  };

  const isValid = () => {
    return formData.goodThings?.some(gt => gt.description.length >= 5);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const record: GratitudeRecordType = {
        ...formData as GratitudeRecordType,
        oderId: 'default-user',
        timestamp: new Date(),
      };
      await onSave(record);
      onClose();
    } catch (error) {
      console.error('Error saving gratitude record:', error);
    } finally {
      setSaving(false);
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
          className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl max-h-[90vh] overflow-hidden flex flex-col"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-emerald-500 to-teal-600 p-4 text-white">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-2xl">🌟</span>
                <h2 className="text-lg font-bold">Diario de Gratitud</h2>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-white/90 text-sm">
              3 cosas buenas de hoy, por pequeñas que sean
            </p>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {/* Prompt inspirador */}
            <motion.div
              key={currentPrompt}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-emerald-50 border border-emerald-100 rounded-xl p-3 text-center"
            >
              <Sparkles className="w-5 h-5 text-emerald-500 mx-auto mb-1" />
              <p className="text-emerald-700 text-sm italic">
                "{EXAMPLE_PROMPTS[currentPrompt]}"
              </p>
            </motion.div>

            {/* Las 3 cosas buenas */}
            {[0, 1, 2].map((index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm"
              >
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center text-white font-bold">
                    {index + 1}
                  </div>
                  <h3 className="font-medium text-gray-700">Cosa buena #{index + 1}</h3>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-gray-600 text-sm mb-1">
                      ¿Qué pasó?
                    </label>
                    <input
                      type="text"
                      value={formData.goodThings?.[index]?.description || ''}
                      onChange={(e) => updateGoodThing(index, 'description', e.target.value)}
                      placeholder="Describe algo bueno de hoy..."
                      className="w-full p-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-300"
                    />
                  </div>

                  {formData.goodThings?.[index]?.description && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="space-y-3"
                    >
                      <div>
                        <label className="block text-gray-600 text-sm mb-1">
                          ¿Por qué crees que pasó?
                        </label>
                        <input
                          type="text"
                          value={formData.goodThings?.[index]?.whyItHappened || ''}
                          onChange={(e) => updateGoodThing(index, 'whyItHappened', e.target.value)}
                          placeholder="¿Qué lo hizo posible?"
                          className="w-full p-2 border rounded-lg text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-gray-600 text-sm mb-1">
                          ¿Cómo te hace sentir?
                        </label>
                        <input
                          type="text"
                          value={formData.goodThings?.[index]?.howItMakesYouFeel || ''}
                          onChange={(e) => updateGoodThing(index, 'howItMakesYouFeel', e.target.value)}
                          placeholder="Ej: agradecido, feliz, aliviado..."
                          className="w-full p-2 border rounded-lg text-sm"
                        />
                      </div>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            ))}

            {/* Estado de ánimo general */}
            <div className="bg-gray-50 rounded-xl p-4">
              <label className="block text-gray-700 font-medium mb-3">
                ¿Cómo te sientes en general hoy?
              </label>
              <div className="flex justify-center gap-2">
                {MOOD_OPTIONS.map((mood) => (
                  <button
                    key={mood.value}
                    onClick={() => setFormData(prev => ({ ...prev, overallMood: mood.value }))}
                    className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl transition-all ${
                      formData.overallMood === mood.value
                        ? 'bg-emerald-100 ring-2 ring-emerald-500 scale-110'
                        : 'bg-white hover:bg-gray-100'
                    }`}
                    title={mood.label}
                  >
                    {mood.emoji}
                  </button>
                ))}
              </div>
            </div>

            {/* Algo que esperas */}
            <div>
              <label className="block text-gray-700 font-medium mb-2">
                <Sun className="w-4 h-4 inline mr-1 text-amber-500" />
                ¿Hay algo que esperas con ganas mañana? (opcional)
              </label>
              <input
                type="text"
                value={formData.lookingForwardTo || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, lookingForwardTo: e.target.value }))}
                placeholder="Algo pequeño que te ilusiona..."
                className="w-full p-3 border rounded-xl"
              />
            </div>
          </div>

          {/* Footer */}
          <div className="border-t p-4">
            <button
              onClick={handleSave}
              disabled={!isValid() || saving}
              className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold ${
                isValid() && !saving
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white'
                  : 'bg-gray-200 text-gray-400'
              }`}
            >
              {saving ? (
                'Guardando...'
              ) : (
                <>
                  <Heart className="w-5 h-5" />
                  Guardar mi gratitud
                </>
              )}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default GratitudeRecordSheet;
