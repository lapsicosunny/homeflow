/**
 * ActivitySchedulingFlow - Planificación Estructurada de Actividades (TCC)
 *
 * Componente principal para crear y gestionar planificaciones diarias.
 * Integrado con UserPatterns para sugerencias inteligentes basadas en
 * el comportamiento histórico del usuario.
 *
 * Principios TCC aplicados:
 * - Predicción vs Realidad (anticipar ánimo/dificultad)
 * - Planificación por bloques de energía
 * - Refuerzo positivo al completar
 * - Aprendizaje de patrones exitosos
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Plus,
  Check,
  ChevronRight,
  Sun,
  Sunrise,
  Sunset,
  Moon,
  Sparkles,
  Trash2,
  Play,
  Zap,
  Target,
  Brain,
} from 'lucide-react';
import { Button } from '../../../shared/components/Button';
import { useAppStore } from '../../../shared/store';
import {
  TimeSlot,
  EnergyLevel,
  ScheduledActivity,
  TIME_SLOT_RANGES,
  MoodLevel,
} from '../../../db/database';
import {
  getOrCreateTodaySchedule,
  addActivityToSchedule,
  completeActivity,
  skipActivity,
  removeActivityFromSchedule,
  getSuggestedTimeSlot,
  getSuggestedDuration,
  getActivitySuggestions,
  getScheduleStats,
} from '../../../db/operations/schedules';

// ============================================================================
// TYPES & CONSTANTS
// ============================================================================

type Phase = 'overview' | 'add_activity' | 'select_time' | 'predict' | 'execute' | 'complete';

const TIME_SLOT_INFO: Record<TimeSlot, { icon: React.ReactNode; label: string; emoji: string }> = {
  early_morning: { icon: <Sunrise className="w-5 h-5" />, label: 'Madrugada', emoji: '🌅' },
  morning: { icon: <Sun className="w-5 h-5" />, label: 'Mañana', emoji: '☀️' },
  midday: { icon: <Sun className="w-5 h-5" />, label: 'Mediodía', emoji: '🌤️' },
  afternoon: { icon: <Sunset className="w-5 h-5" />, label: 'Tarde', emoji: '🌇' },
  evening: { icon: <Moon className="w-5 h-5" />, label: 'Noche', emoji: '🌙' },
  night: { icon: <Moon className="w-5 h-5" />, label: 'Noche tardía', emoji: '🌑' },
};

const ENERGY_LEVELS: { level: EnergyLevel; emoji: string; label: string; color: string }[] = [
  { level: 'very_low', emoji: '😴', label: 'Muy baja', color: 'bg-red-100 text-red-700' },
  { level: 'low', emoji: '😔', label: 'Baja', color: 'bg-orange-100 text-orange-700' },
  { level: 'medium', emoji: '😊', label: 'Normal', color: 'bg-yellow-100 text-yellow-700' },
  { level: 'high', emoji: '😄', label: 'Alta', color: 'bg-green-100 text-green-700' },
  { level: 'very_high', emoji: '🚀', label: 'Muy alta', color: 'bg-blue-100 text-blue-700' },
];

const MOOD_OPTIONS: { mood: MoodLevel; emoji: string; label: string }[] = [
  { mood: 'very_bad', emoji: '😞', label: 'Muy mal' },
  { mood: 'bad', emoji: '😕', label: 'Mal' },
  { mood: 'neutral', emoji: '😐', label: 'Normal' },
  { mood: 'good', emoji: '🙂', label: 'Bien' },
  { mood: 'very_good', emoji: '😊', label: 'Muy bien' },
];

const ACTIVITY_TYPES: {
  type: ScheduledActivity['activityType'];
  icon: string;
  label: string;
  description: string;
}[] = [
  { type: 'task', icon: '🧹', label: 'Tarea del hogar', description: 'Limpieza, orden, etc.' },
  { type: 'self_care', icon: '💆', label: 'Autocuidado', description: 'Higiene, descanso, etc.' },
  { type: 'exercise', icon: '🏃', label: 'Ejercicio', description: 'Movimiento físico' },
  { type: 'social', icon: '👥', label: 'Social', description: 'Interacción con otros' },
  { type: 'rest', icon: '😌', label: 'Descanso', description: 'Pausa activa' },
  { type: 'custom', icon: '✨', label: 'Personalizada', description: 'Otra actividad' },
];

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export const ActivitySchedulingFlow: React.FC = () => {
  const navigate = useNavigate();
  const userId = useAppStore((state) => state.userId);

  // State
  const [phase, setPhase] = useState<Phase>('overview');
  const [scheduleId, setScheduleId] = useState<number | null>(null);
  const [activities, setActivities] = useState<ScheduledActivity[]>([]);
  const [loading, setLoading] = useState(true);

  // New activity state
  const [newActivity, setNewActivity] = useState<Partial<ScheduledActivity>>({});
  const [suggestedSlot, setSuggestedSlot] = useState<{ suggested: TimeSlot; reason: string } | null>(null);
  const [suggestedDuration, setSuggestedDuration] = useState<{ suggested: number; reason: string } | null>(null);
  const [activitySuggestions, setActivitySuggestions] = useState<any[]>([]);

  // Stats
  const [stats, setStats] = useState<any>(null);

  // Current activity for execution
  const [currentActivity, setCurrentActivity] = useState<ScheduledActivity | null>(null);

  // ============================================================================
  // EFFECTS
  // ============================================================================

  useEffect(() => {
    loadSchedule();
    loadSuggestions();
    loadStats();
  }, [userId]);

  const loadSchedule = async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const schedule = await getOrCreateTodaySchedule(userId);
      setScheduleId(schedule.id!);
      setActivities(schedule.activities);
    } catch (error) {
      console.error('Error loading schedule:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadSuggestions = async () => {
    if (!userId) return;
    try {
      const [slotSuggestion, durationSuggestion, suggestions] = await Promise.all([
        getSuggestedTimeSlot(userId),
        getSuggestedDuration(userId),
        getActivitySuggestions(userId),
      ]);
      setSuggestedSlot(slotSuggestion);
      setSuggestedDuration(durationSuggestion);
      setActivitySuggestions(suggestions);
    } catch (error) {
      console.error('Error loading suggestions:', error);
    }
  };

  const loadStats = async () => {
    if (!userId) return;
    try {
      const statsData = await getScheduleStats(userId);
      setStats(statsData);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  // ============================================================================
  // HANDLERS
  // ============================================================================

  const handleAddActivity = async () => {
    if (!scheduleId || !newActivity.title || !newActivity.timeSlot) return;

    try {
      const activity = await addActivityToSchedule(scheduleId, {
        title: newActivity.title,
        description: newActivity.description,
        timeSlot: newActivity.timeSlot,
        estimatedMinutes: newActivity.estimatedMinutes || 15,
        activityType: newActivity.activityType || 'task',
        requiredEnergy: newActivity.requiredEnergy || 'medium',
        predictedMood: newActivity.predictedMood,
        predictedDifficulty: newActivity.predictedDifficulty,
      });

      setActivities((prev) => [...prev, activity]);
      setNewActivity({});
      setPhase('overview');
    } catch (error) {
      console.error('Error adding activity:', error);
    }
  };

  const handleCompleteActivity = async (
    activityId: string,
    actualMinutes: number,
    actualMood?: MoodLevel,
    actualDifficulty?: number
  ) => {
    if (!scheduleId) return;

    try {
      await completeActivity(scheduleId, activityId, actualMinutes, actualMood, actualDifficulty);
      setActivities((prev) =>
        prev.map((a) =>
          a.id === activityId
            ? { ...a, status: 'completed', actualMinutes, actualMood, actualDifficulty }
            : a
        )
      );
      setCurrentActivity(null);
      setPhase('overview');
    } catch (error) {
      console.error('Error completing activity:', error);
    }
  };

  const handleSkipActivity = async (activityId: string, reason?: string) => {
    if (!scheduleId) return;

    try {
      await skipActivity(scheduleId, activityId, reason);
      setActivities((prev) =>
        prev.map((a) =>
          a.id === activityId ? { ...a, status: 'skipped', skipReason: reason } : a
        )
      );
    } catch (error) {
      console.error('Error skipping activity:', error);
    }
  };

  const handleRemoveActivity = async (activityId: string) => {
    if (!scheduleId) return;

    try {
      await removeActivityFromSchedule(scheduleId, activityId);
      setActivities((prev) => prev.filter((a) => a.id !== activityId));
    } catch (error) {
      console.error('Error removing activity:', error);
    }
  };

  const handleUseSuggestion = (suggestion: any) => {
    setNewActivity({
      title: suggestion.title,
      description: suggestion.description,
      estimatedMinutes: suggestion.estimatedMinutes,
      activityType: suggestion.activityType,
      requiredEnergy: suggestion.requiredEnergy,
    });
    setPhase('select_time');
  };

  const startActivity = (activity: ScheduledActivity) => {
    setCurrentActivity(activity);
    setPhase('execute');
  };

  // ============================================================================
  // RENDER HELPERS
  // ============================================================================

  const getCompletedCount = () => activities.filter((a) => a.status === 'completed').length;
  const getPendingCount = () => activities.filter((a) => a.status === 'planned').length;

  // ============================================================================
  // RENDER
  // ============================================================================

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 p-4">
      <div className="max-w-lg mx-auto">
        {/* Header */}
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => (phase === 'overview' ? navigate('/dashboard') : setPhase('overview'))}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-6 mt-4"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Volver</span>
        </motion.button>

        <AnimatePresence mode="wait">
          {/* ============================================ */}
          {/* PHASE: OVERVIEW */}
          {/* ============================================ */}
          {phase === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              {/* Header */}
              <div className="text-center mb-6">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', delay: 0.1 }}
                  className="text-5xl mb-3"
                >
                  📅
                </motion.div>
                <h1 className="text-2xl font-bold text-gray-800 mb-1">Mi Plan del Día</h1>
                <p className="text-gray-600">
                  {new Date().toLocaleDateString('es-ES', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                  })}
                </p>
              </div>

              {/* Progress Summary */}
              {activities.length > 0 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-white rounded-2xl shadow-sm p-4 mb-4"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-gray-600">Progreso del día</span>
                    <span className="font-bold text-indigo-600">
                      {getCompletedCount()}/{activities.length}
                    </span>
                  </div>
                  <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{
                        width: `${(getCompletedCount() / activities.length) * 100}%`,
                      }}
                      className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"
                    />
                  </div>
                </motion.div>
              )}

              {/* Activities List */}
              {activities.length > 0 ? (
                <div className="space-y-3 mb-6">
                  {activities
                    .sort((a, b) => {
                      const order: TimeSlot[] = [
                        'early_morning',
                        'morning',
                        'midday',
                        'afternoon',
                        'evening',
                        'night',
                      ];
                      return order.indexOf(a.timeSlot) - order.indexOf(b.timeSlot);
                    })
                    .map((activity, index) => (
                      <motion.div
                        key={activity.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className={`bg-white rounded-xl p-4 shadow-sm border-2 transition-all ${
                          activity.status === 'completed'
                            ? 'border-green-200 bg-green-50'
                            : activity.status === 'skipped'
                              ? 'border-gray-200 bg-gray-50 opacity-60'
                              : 'border-gray-100 hover:border-indigo-200'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className={`text-2xl ${activity.status === 'completed' ? 'grayscale-0' : ''}`}
                          >
                            {TIME_SLOT_INFO[activity.timeSlot].emoji}
                          </div>

                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <h3
                                className={`font-semibold ${
                                  activity.status === 'completed'
                                    ? 'text-green-700 line-through'
                                    : 'text-gray-800'
                                }`}
                              >
                                {activity.title}
                              </h3>
                              {activity.status === 'completed' && (
                                <Check className="w-4 h-4 text-green-500" />
                              )}
                            </div>

                            <p className="text-sm text-gray-500">
                              {TIME_SLOT_INFO[activity.timeSlot].label} •{' '}
                              {activity.estimatedMinutes} min
                            </p>

                            {activity.predictedMood && activity.status === 'planned' && (
                              <p className="text-xs text-indigo-500 mt-1">
                                Predicción: {MOOD_OPTIONS.find((m) => m.mood === activity.predictedMood)?.emoji}
                              </p>
                            )}
                          </div>

                          {activity.status === 'planned' && (
                            <div className="flex gap-2">
                              <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={() => startActivity(activity)}
                                className="p-2 bg-indigo-100 rounded-full text-indigo-600"
                              >
                                <Play className="w-4 h-4" />
                              </motion.button>
                              <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={() => handleRemoveActivity(activity.id)}
                                className="p-2 bg-red-100 rounded-full text-red-600"
                              >
                                <Trash2 className="w-4 h-4" />
                              </motion.button>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    ))}
                </div>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-white rounded-2xl shadow-sm p-8 text-center mb-6"
                >
                  <div className="text-5xl mb-4">🌱</div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">
                    Tu día está vacío
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Planificar reduce la carga mental y aumenta la probabilidad de éxito
                  </p>
                </motion.div>
              )}

              {/* Suggestions */}
              {activitySuggestions.length > 0 && activities.length < 5 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-2xl p-4 mb-6"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles className="w-5 h-5 text-indigo-600" />
                    <span className="font-semibold text-indigo-800">Sugerencias para ti</span>
                  </div>
                  <div className="space-y-2">
                    {activitySuggestions.slice(0, 2).map((suggestion, index) => (
                      <motion.button
                        key={index}
                        whileHover={{ x: 5 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleUseSuggestion(suggestion)}
                        className="w-full bg-white rounded-xl p-3 text-left flex items-center gap-3 shadow-sm"
                      >
                        <span className="text-xl">
                          {ACTIVITY_TYPES.find((t) => t.type === suggestion.activityType)?.icon}
                        </span>
                        <div className="flex-1">
                          <p className="font-medium text-gray-800">{suggestion.title}</p>
                          <p className="text-xs text-gray-500">{suggestion.reason}</p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-gray-400" />
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Stats Card */}
              {stats && stats.totalSchedules > 0 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-white rounded-2xl shadow-sm p-4 mb-6"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <Target className="w-5 h-5 text-purple-600" />
                    <span className="font-semibold text-gray-800">Tu rendimiento</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-purple-50 rounded-xl p-3 text-center">
                      <p className="text-2xl font-bold text-purple-600">
                        {stats.averageCompletionRate}%
                      </p>
                      <p className="text-xs text-purple-700">Tasa de éxito</p>
                    </div>
                    <div className="bg-indigo-50 rounded-xl p-3 text-center">
                      <p className="text-2xl font-bold text-indigo-600">
                        {stats.totalActivitiesCompleted}
                      </p>
                      <p className="text-xs text-indigo-700">Completadas</p>
                    </div>
                  </div>
                  {stats.mostProductiveTimeSlot && (
                    <p className="text-sm text-gray-600 mt-3 text-center">
                      {TIME_SLOT_INFO[stats.mostProductiveTimeSlot as TimeSlot].emoji} Tu mejor momento:{' '}
                      {TIME_SLOT_INFO[stats.mostProductiveTimeSlot as TimeSlot].label}
                    </p>
                  )}
                </motion.div>
              )}

              {/* Add Activity Button */}
              <Button
                onClick={() => setPhase('add_activity')}
                className="w-full bg-gradient-to-r from-indigo-500 to-purple-500"
              >
                <Plus className="w-5 h-5 mr-2" />
                Agregar actividad
              </Button>
            </motion.div>
          )}

          {/* ============================================ */}
          {/* PHASE: ADD ACTIVITY */}
          {/* ============================================ */}
          {phase === 'add_activity' && (
            <motion.div
              key="add_activity"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="bg-white rounded-3xl shadow-xl p-6 mb-6">
                <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                  <Plus className="w-6 h-6 text-indigo-500" />
                  Nueva actividad
                </h2>

                {/* Activity Type */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Tipo de actividad
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {ACTIVITY_TYPES.map((type) => (
                      <motion.button
                        key={type.type}
                        whileTap={{ scale: 0.95 }}
                        onClick={() =>
                          setNewActivity((prev) => ({ ...prev, activityType: type.type }))
                        }
                        className={`p-3 rounded-xl border-2 transition-all text-center ${
                          newActivity.activityType === type.type
                            ? 'border-indigo-400 bg-indigo-50'
                            : 'border-gray-200 hover:border-indigo-200'
                        }`}
                      >
                        <span className="text-2xl">{type.icon}</span>
                        <p className="text-xs font-medium text-gray-700 mt-1">{type.label}</p>
                      </motion.button>
                    ))}
                  </div>
                </div>

                {/* Title */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    ¿Qué vas a hacer?
                  </label>
                  <input
                    type="text"
                    value={newActivity.title || ''}
                    onChange={(e) =>
                      setNewActivity((prev) => ({ ...prev, title: e.target.value }))
                    }
                    placeholder="Ej: Ordenar escritorio"
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-indigo-400 focus:outline-none transition-colors"
                  />
                </div>

                {/* Duration */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Duración estimada
                  </label>
                  <div className="flex gap-2">
                    {[5, 10, 15, 25, 45].map((mins) => (
                      <motion.button
                        key={mins}
                        whileTap={{ scale: 0.95 }}
                        onClick={() =>
                          setNewActivity((prev) => ({ ...prev, estimatedMinutes: mins }))
                        }
                        className={`flex-1 py-3 rounded-xl border-2 font-medium transition-all ${
                          newActivity.estimatedMinutes === mins
                            ? 'border-indigo-400 bg-indigo-50 text-indigo-700'
                            : 'border-gray-200 hover:border-indigo-200 text-gray-600'
                        }`}
                      >
                        {mins}'
                      </motion.button>
                    ))}
                  </div>
                  {suggestedDuration && (
                    <p className="text-xs text-indigo-600 mt-2 flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      Sugerido: {suggestedDuration.suggested} min - {suggestedDuration.reason}
                    </p>
                  )}
                </div>

                {/* Energy Required */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Energía necesaria
                  </label>
                  <div className="flex gap-2">
                    {ENERGY_LEVELS.slice(0, 4).map((energy) => (
                      <motion.button
                        key={energy.level}
                        whileTap={{ scale: 0.95 }}
                        onClick={() =>
                          setNewActivity((prev) => ({ ...prev, requiredEnergy: energy.level }))
                        }
                        className={`flex-1 py-2 rounded-xl border-2 transition-all ${
                          newActivity.requiredEnergy === energy.level
                            ? `border-indigo-400 ${energy.color}`
                            : 'border-gray-200 hover:border-indigo-200'
                        }`}
                      >
                        <span className="text-lg">{energy.emoji}</span>
                      </motion.button>
                    ))}
                  </div>
                </div>

                <Button
                  onClick={() => setPhase('select_time')}
                  disabled={!newActivity.title || !newActivity.activityType}
                  className="w-full"
                >
                  Continuar
                  <ChevronRight className="w-5 h-5 ml-2" />
                </Button>
              </div>
            </motion.div>
          )}

          {/* ============================================ */}
          {/* PHASE: SELECT TIME */}
          {/* ============================================ */}
          {phase === 'select_time' && (
            <motion.div
              key="select_time"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="bg-white rounded-3xl shadow-xl p-6 mb-6">
                <h2 className="text-xl font-bold text-gray-800 mb-2 flex items-center gap-2">
                  <Clock className="w-6 h-6 text-indigo-500" />
                  ¿Cuándo lo harás?
                </h2>

                {suggestedSlot && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="bg-indigo-50 rounded-xl p-3 mb-4"
                  >
                    <p className="text-sm text-indigo-700 flex items-center gap-2">
                      <Sparkles className="w-4 h-4" />
                      Sugerido: {TIME_SLOT_INFO[suggestedSlot.suggested].label}
                    </p>
                    <p className="text-xs text-indigo-600 mt-1">{suggestedSlot.reason}</p>
                  </motion.div>
                )}

                <div className="space-y-3 mb-6">
                  {(Object.keys(TIME_SLOT_INFO) as TimeSlot[]).map((slot) => (
                    <motion.button
                      key={slot}
                      whileHover={{ x: 5 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setNewActivity((prev) => ({ ...prev, timeSlot: slot }))}
                      className={`w-full p-4 rounded-xl border-2 flex items-center gap-4 transition-all ${
                        newActivity.timeSlot === slot
                          ? 'border-indigo-400 bg-indigo-50'
                          : 'border-gray-200 hover:border-indigo-200'
                      }`}
                    >
                      <span className="text-2xl">{TIME_SLOT_INFO[slot].emoji}</span>
                      <div className="text-left flex-1">
                        <p className="font-medium text-gray-800">
                          {TIME_SLOT_INFO[slot].label}
                        </p>
                        <p className="text-sm text-gray-500">
                          {TIME_SLOT_RANGES[slot].label}
                        </p>
                      </div>
                      {newActivity.timeSlot === slot && (
                        <Check className="w-5 h-5 text-indigo-500" />
                      )}
                      {suggestedSlot?.suggested === slot && newActivity.timeSlot !== slot && (
                        <span className="text-xs bg-indigo-100 text-indigo-600 px-2 py-1 rounded-full">
                          Recomendado
                        </span>
                      )}
                    </motion.button>
                  ))}
                </div>

                <Button
                  onClick={() => setPhase('predict')}
                  disabled={!newActivity.timeSlot}
                  className="w-full"
                >
                  Continuar
                  <ChevronRight className="w-5 h-5 ml-2" />
                </Button>
              </div>
            </motion.div>
          )}

          {/* ============================================ */}
          {/* PHASE: PREDICT (TCC) */}
          {/* ============================================ */}
          {phase === 'predict' && (
            <motion.div
              key="predict"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="bg-white rounded-3xl shadow-xl p-6 mb-6">
                <h2 className="text-xl font-bold text-gray-800 mb-2 flex items-center gap-2">
                  <Brain className="w-6 h-6 text-purple-500" />
                  Predicción TCC
                </h2>
                <p className="text-gray-600 mb-6">
                  ¿Cómo crees que te sentirás después de hacerlo?
                </p>

                {/* Mood Prediction */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Ánimo esperado después
                  </label>
                  <div className="flex justify-between">
                    {MOOD_OPTIONS.map((mood) => (
                      <motion.button
                        key={mood.mood}
                        whileTap={{ scale: 0.95 }}
                        onClick={() =>
                          setNewActivity((prev) => ({ ...prev, predictedMood: mood.mood }))
                        }
                        className={`p-3 rounded-xl transition-all ${
                          newActivity.predictedMood === mood.mood
                            ? 'bg-purple-100 scale-110'
                            : 'hover:bg-gray-100'
                        }`}
                      >
                        <span className="text-2xl">{mood.emoji}</span>
                      </motion.button>
                    ))}
                  </div>
                </div>

                {/* Difficulty Prediction */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    ¿Qué tan difícil crees que será? (1-10)
                  </label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((level) => (
                      <motion.button
                        key={level}
                        whileTap={{ scale: 0.95 }}
                        onClick={() =>
                          setNewActivity((prev) => ({ ...prev, predictedDifficulty: level }))
                        }
                        className={`w-8 h-8 rounded-full text-sm font-medium transition-all ${
                          newActivity.predictedDifficulty === level
                            ? 'bg-purple-500 text-white'
                            : 'bg-gray-100 text-gray-600 hover:bg-purple-100'
                        }`}
                      >
                        {level}
                      </motion.button>
                    ))}
                  </div>
                </div>

                <div className="bg-purple-50 rounded-xl p-4 mb-6">
                  <p className="text-sm text-purple-700 flex items-center gap-2">
                    <Brain className="w-4 h-4" />
                    <span>
                      <strong>Tip TCC:</strong> Comparar tus predicciones con la realidad te ayuda
                      a entender mejor tus patrones de pensamiento.
                    </span>
                  </p>
                </div>

                <div className="flex gap-3">
                  <Button
                    variant="secondary"
                    onClick={handleAddActivity}
                    className="flex-1"
                  >
                    Omitir predicción
                  </Button>
                  <Button
                    onClick={handleAddActivity}
                    disabled={!newActivity.predictedMood}
                    className="flex-1"
                  >
                    Guardar
                  </Button>
                </div>
              </div>
            </motion.div>
          )}

          {/* ============================================ */}
          {/* PHASE: EXECUTE */}
          {/* ============================================ */}
          {phase === 'execute' && currentActivity && (
            <motion.div
              key="execute"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <ExecutionPhase
                activity={currentActivity}
                onComplete={handleCompleteActivity}
                onSkip={(reason) => {
                  handleSkipActivity(currentActivity.id, reason);
                  setCurrentActivity(null);
                  setPhase('overview');
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

// ============================================================================
// EXECUTION PHASE COMPONENT
// ============================================================================

interface ExecutionPhaseProps {
  activity: ScheduledActivity;
  onComplete: (
    activityId: string,
    actualMinutes: number,
    actualMood?: MoodLevel,
    actualDifficulty?: number
  ) => void;
  onSkip: (reason?: string) => void;
}

const ExecutionPhase: React.FC<ExecutionPhaseProps> = ({ activity, onComplete, onSkip }) => {
  const [step, setStep] = useState<'doing' | 'feedback'>('doing');
  const [startTime] = useState(Date.now());
  const [actualMood, setActualMood] = useState<MoodLevel | undefined>();
  const [actualDifficulty, setActualDifficulty] = useState<number | undefined>();

  const handleDone = () => {
    setStep('feedback');
  };

  const handleSubmitFeedback = () => {
    const actualMinutes = Math.round((Date.now() - startTime) / 60000);
    onComplete(activity.id, Math.max(actualMinutes, 1), actualMood, actualDifficulty);
  };

  if (step === 'doing') {
    return (
      <div className="bg-white rounded-3xl shadow-xl p-6">
        <div className="text-center mb-6">
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="text-6xl mb-4"
          >
            {ACTIVITY_TYPES.find((t) => t.type === activity.activityType)?.icon || '✨'}
          </motion.div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">{activity.title}</h2>
          <p className="text-gray-600">
            {activity.estimatedMinutes} minutos estimados
          </p>
        </div>

        <div className="bg-indigo-50 rounded-xl p-4 mb-6">
          <p className="text-indigo-700 text-center">
            <Zap className="w-5 h-5 inline mr-2" />
            ¡Estás haciéndolo! Recuerda: la acción genera motivación.
          </p>
        </div>

        <div className="flex gap-3">
          <Button variant="secondary" onClick={() => onSkip('No pude hacerlo')} className="flex-1">
            No puedo ahora
          </Button>
          <Button onClick={handleDone} className="flex-1">
            <Check className="w-5 h-5 mr-2" />
            ¡Terminé!
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl shadow-xl p-6">
      <div className="text-center mb-6">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring' }}
          className="text-6xl mb-4"
        >
          🎉
        </motion.div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">¡Bien hecho!</h2>
        <p className="text-gray-600">¿Cómo te sientes ahora?</p>
      </div>

      {/* Actual Mood */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-3 text-center">
          Tu ánimo actual
        </label>
        <div className="flex justify-between">
          {MOOD_OPTIONS.map((mood) => (
            <motion.button
              key={mood.mood}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActualMood(mood.mood)}
              className={`p-3 rounded-xl transition-all ${
                actualMood === mood.mood ? 'bg-green-100 scale-110' : 'hover:bg-gray-100'
              }`}
            >
              <span className="text-2xl">{mood.emoji}</span>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Actual Difficulty */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-3 text-center">
          ¿Qué tan difícil fue realmente? (1-10)
        </label>
        <div className="flex gap-2 justify-center">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((level) => (
            <motion.button
              key={level}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActualDifficulty(level)}
              className={`w-8 h-8 rounded-full text-sm font-medium transition-all ${
                actualDifficulty === level
                  ? 'bg-green-500 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-green-100'
              }`}
            >
              {level}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Comparison with prediction */}
      {activity.predictedMood && actualMood && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-purple-50 rounded-xl p-4 mb-6"
        >
          <p className="text-sm font-medium text-purple-800 mb-2">
            Predicción vs Realidad
          </p>
          <div className="flex items-center justify-around">
            <div className="text-center">
              <p className="text-xs text-purple-600">Esperabas</p>
              <span className="text-2xl">
                {MOOD_OPTIONS.find((m) => m.mood === activity.predictedMood)?.emoji}
              </span>
            </div>
            <span className="text-purple-400">→</span>
            <div className="text-center">
              <p className="text-xs text-purple-600">Realidad</p>
              <span className="text-2xl">
                {MOOD_OPTIONS.find((m) => m.mood === actualMood)?.emoji}
              </span>
            </div>
          </div>
        </motion.div>
      )}

      <Button onClick={handleSubmitFeedback} className="w-full">
        Guardar y continuar
      </Button>
    </div>
  );
};

export default ActivitySchedulingFlow;
