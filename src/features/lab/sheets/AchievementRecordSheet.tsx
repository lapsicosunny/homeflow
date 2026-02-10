/**
 * AchievementRecordSheet - Registro de Logros
 *
 * Modal para registrar y celebrar logros, por pequeños que sean.
 * Construye autoeficacia y reconoce el progreso.
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Trophy,
  Star,
  Sparkles,
  Heart,
  CheckCircle2,
  Zap,
} from 'lucide-react';

import type { AchievementRecordSheet as AchievementRecordType, RecordSheetProps } from '../types';
import { EMOTION_OPTIONS } from '../types';
import type { ThoughtEmotion } from '../../../db/database';

// ============================================================================
// CONSTANTES
// ============================================================================

const ACHIEVEMENT_CATEGORIES = [
  { value: 'task', label: 'Tarea completada', emoji: '✅' },
  { value: 'social', label: 'Logro social', emoji: '👥' },
  { value: 'self-care', label: 'Autocuidado', emoji: '💆' },
  { value: 'emotional', label: 'Logro emocional', emoji: '💪' },
  { value: 'learning', label: 'Aprendizaje', emoji: '📚' },
  { value: 'other', label: 'Otro', emoji: '⭐' },
] as const;

const EFFORT_LEVELS = [
  { value: 'minimal', label: 'Mínimo', description: 'Casi no requirió esfuerzo' },
  { value: 'moderate', label: 'Moderado', description: 'Requirió algo de esfuerzo' },
  { value: 'significant', label: 'Significativo', description: 'Me costó bastante' },
  { value: 'major', label: 'Mayor', description: 'Fue muy difícil lograrlo' },
] as const;

const SELF_PRAISE_EXAMPLES = [
  '¡Lo lograste! Eso requirió valentía.',
  'Estoy orgulloso/a de haberlo intentado.',
  'Cada pequeño paso cuenta.',
  'Hoy hice algo difícil, y eso importa.',
  'Me merezco reconocer este logro.',
];

// ============================================================================
// COMPONENTE PRINCIPAL
// ============================================================================

export const AchievementRecordSheet: React.FC<RecordSheetProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData,
  mode = 'create',
}) => {
  const [saving, setSaving] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  const [formData, setFormData] = useState<Partial<AchievementRecordType>>({
    achievement: '',
    achievementCategory: 'task',
    difficultyOvercome: '',
    effortRequired: 'moderate',
    whatILearned: '',
    howIFeel: 'frustrated', // Default que cambiará
    whyItMatters: '',
    selfPraise: '',
  });

  useEffect(() => {
    if (isOpen && !initialData) {
      setFormData({
        achievement: '',
        achievementCategory: 'task',
        difficultyOvercome: '',
        effortRequired: 'moderate',
        whatILearned: '',
        howIFeel: 'frustrated',
        whyItMatters: '',
        selfPraise: '',
      });
      setShowConfetti(false);
    }
  }, [isOpen, initialData]);

  const isValid = () => {
    return formData.achievement && formData.achievement.length >= 5 &&
           formData.difficultyOvercome && formData.difficultyOvercome.length >= 5;
  };

  const handleSave = async () => {
    setSaving(true);
    setShowConfetti(true);
    try {
      const record: AchievementRecordType = {
        ...formData as AchievementRecordType,
        oderId: 'default-user',
        timestamp: new Date(),
      };
      await onSave(record);
      // Mantener confetti visible un momento
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (error) {
      console.error('Error saving achievement record:', error);
      setShowConfetti(false);
    } finally {
      setSaving(false);
    }
  };

  const selectRandomPraise = () => {
    const random = SELF_PRAISE_EXAMPLES[Math.floor(Math.random() * SELF_PRAISE_EXAMPLES.length)];
    setFormData(prev => ({ ...prev, selfPraise: random }));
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
          className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl max-h-[90vh] overflow-hidden flex flex-col relative"
        >
          {/* Confetti overlay */}
          {showConfetti && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute inset-0 z-10 flex items-center justify-center bg-white/90"
            >
              <div className="text-center">
                <motion.div
                  animate={{ scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 0.5, repeat: 2 }}
                  className="text-6xl mb-4"
                >
                  🎉
                </motion.div>
                <h3 className="text-2xl font-bold text-gray-800">¡Felicitaciones!</h3>
                <p className="text-gray-600">Tu logro ha sido guardado</p>
              </div>
            </motion.div>
          )}

          {/* Header */}
          <div className="bg-gradient-to-r from-rose-500 to-pink-600 p-4 text-white">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-2xl">🏆</span>
                <h2 className="text-lg font-bold">Registro de Logros</h2>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-white/90 text-sm">
              Celebra tus victorias, por pequeñas que sean
            </p>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-4 space-y-5">
            {/* Motivación */}
            <div className="bg-rose-50 border border-rose-100 rounded-xl p-3">
              <p className="text-rose-800 text-sm">
                <Trophy className="w-4 h-4 inline mr-1" />
                Reconocer tus logros, incluso los pequeños, construye confianza y motivación.
              </p>
            </div>

            {/* Categoría */}
            <div>
              <label className="block text-gray-700 font-medium mb-2">
                Tipo de logro
              </label>
              <div className="flex flex-wrap gap-2">
                {ACHIEVEMENT_CATEGORIES.map((cat) => (
                  <button
                    key={cat.value}
                    onClick={() => setFormData(prev => ({ ...prev, achievementCategory: cat.value }))}
                    className={`px-3 py-2 rounded-full text-sm font-medium transition-all ${
                      formData.achievementCategory === cat.value
                        ? 'bg-rose-500 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {cat.emoji} {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* El logro */}
            <div>
              <label className="block text-gray-700 font-medium mb-2">
                ¿Qué lograste?
              </label>
              <textarea
                value={formData.achievement || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, achievement: e.target.value }))}
                placeholder="Describe tu logro, por pequeño que sea..."
                rows={2}
                className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-rose-300"
              />
            </div>

            {/* Dificultad superada */}
            <div>
              <label className="block text-gray-700 font-medium mb-2">
                ¿Qué dificultad superaste?
              </label>
              <textarea
                value={formData.difficultyOvercome || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, difficultyOvercome: e.target.value }))}
                placeholder="¿Qué obstáculo enfrentaste para lograrlo?"
                rows={2}
                className="w-full p-3 border rounded-xl"
              />
            </div>

            {/* Nivel de esfuerzo */}
            <div>
              <label className="block text-gray-700 font-medium mb-2">
                ¿Cuánto esfuerzo requirió?
              </label>
              <div className="grid grid-cols-2 gap-2">
                {EFFORT_LEVELS.map((level) => (
                  <button
                    key={level.value}
                    onClick={() => setFormData(prev => ({ ...prev, effortRequired: level.value }))}
                    className={`p-3 rounded-xl border-2 text-left ${
                      formData.effortRequired === level.value
                        ? 'border-rose-500 bg-rose-50'
                        : 'border-gray-200'
                    }`}
                  >
                    <p className="font-medium text-sm">{level.label}</p>
                    <p className="text-xs text-gray-500">{level.description}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Cómo me siento */}
            <div>
              <label className="block text-gray-700 font-medium mb-2">
                ¿Cómo te sientes al lograrlo?
              </label>
              <div className="flex flex-wrap gap-2">
                {[
                  { value: 'proud', label: 'Orgulloso/a', emoji: '😊' },
                  { value: 'relieved', label: 'Aliviado/a', emoji: '😌' },
                  { value: 'happy', label: 'Feliz', emoji: '😄' },
                  { value: 'surprised', label: 'Sorprendido/a', emoji: '😮' },
                  { value: 'motivated', label: 'Motivado/a', emoji: '💪' },
                  { value: 'grateful', label: 'Agradecido/a', emoji: '🙏' },
                ].map((emotion) => (
                  <button
                    key={emotion.value}
                    onClick={() => setFormData(prev => ({ ...prev, howIFeel: emotion.value as ThoughtEmotion }))}
                    className={`px-3 py-2 rounded-full text-sm ${
                      formData.howIFeel === emotion.value
                        ? 'bg-rose-500 text-white'
                        : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {emotion.emoji} {emotion.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Aprendizaje */}
            <div>
              <label className="block text-gray-700 font-medium mb-2">
                ¿Qué aprendiste?
              </label>
              <textarea
                value={formData.whatILearned || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, whatILearned: e.target.value }))}
                placeholder="¿Qué te enseñó esta experiencia?"
                rows={2}
                className="w-full p-3 border rounded-xl"
              />
            </div>

            {/* Por qué importa */}
            <div>
              <label className="block text-gray-700 font-medium mb-2">
                ¿Por qué es importante para ti?
              </label>
              <textarea
                value={formData.whyItMatters || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, whyItMatters: e.target.value }))}
                placeholder="¿Qué significa este logro para ti?"
                rows={2}
                className="w-full p-3 border rounded-xl"
              />
            </div>

            {/* Auto-elogio */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-gray-700 font-medium">
                  <Heart className="w-4 h-4 inline mr-1 text-rose-500" />
                  Dite algo amable
                </label>
                <button
                  onClick={selectRandomPraise}
                  className="text-rose-600 text-sm flex items-center gap-1 hover:underline"
                >
                  <Sparkles className="w-3 h-3" />
                  Sugerencia
                </button>
              </div>
              <textarea
                value={formData.selfPraise || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, selfPraise: e.target.value }))}
                placeholder="¿Qué te dirías a ti mismo/a para celebrar?"
                rows={2}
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
                  ? 'bg-gradient-to-r from-rose-500 to-pink-600 text-white'
                  : 'bg-gray-200 text-gray-400'
              }`}
            >
              {saving ? (
                'Guardando...'
              ) : (
                <>
                  <Trophy className="w-5 h-5" />
                  Celebrar mi logro
                </>
              )}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default AchievementRecordSheet;
