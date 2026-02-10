/**
 * RelaxHub - El Refugio de Calma
 *
 * Centro de técnicas de relajación con interfaz visual tipo "spa"
 * Permite acceder a diferentes ejercicios de relajación guiados.
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Wind,
  TreePine,
  Activity,
  Palmtree,
  Sparkles,
  Clock,
  TrendingDown,
  Award,
  ChevronRight,
} from 'lucide-react';
import { Button } from '../../../shared/components/Button';
import { useAppStore } from '../../../shared/store';
import {
  RELAXATION_TECHNIQUES,
  RELAXATION_ACHIEVEMENTS,
  type RelaxationTechnique,
  type RelaxationStats,
} from '../types';
import {
  getRelaxationStats,
  getRecommendedTechnique,
  hasRelaxedToday,
} from '../../../db/operations/relaxation';

// ============================================================================
// ICONOS POR TÉCNICA
// ============================================================================

const TECHNIQUE_ICONS: Record<RelaxationTechnique, React.ReactNode> = {
  breathing: <Wind className="w-8 h-8" />,
  grounding: <TreePine className="w-8 h-8" />,
  body_scan: <Activity className="w-8 h-8" />,
  visualization: <Palmtree className="w-8 h-8" />,
};

const TECHNIQUE_COLORS: Record<RelaxationTechnique, string> = {
  breathing: 'from-sky-400 to-sky-600',
  grounding: 'from-emerald-400 to-emerald-600',
  body_scan: 'from-violet-400 to-violet-600',
  visualization: 'from-amber-400 to-amber-600',
};

const TECHNIQUE_BG: Record<RelaxationTechnique, string> = {
  breathing: 'bg-sky-50 border-sky-200',
  grounding: 'bg-emerald-50 border-emerald-200',
  body_scan: 'bg-violet-50 border-violet-200',
  visualization: 'bg-amber-50 border-amber-200',
};

// ============================================================================
// COMPONENTE PRINCIPAL
// ============================================================================

export const RelaxHub: React.FC = () => {
  const navigate = useNavigate();
  const userId = useAppStore((state) => state.userId);

  // Estado
  const [stats, setStats] = useState<RelaxationStats | null>(null);
  const [recommendation, setRecommendation] = useState<{
    technique: RelaxationTechnique;
    reason: string;
  } | null>(null);
  const [relaxedToday, setRelaxedToday] = useState(false);
  const [loading, setLoading] = useState(true);

  // Cargar datos
  useEffect(() => {
    async function loadData() {
      if (!userId) return;

      try {
        const [statsData, recData, todayStatus] = await Promise.all([
          getRelaxationStats(userId),
          getRecommendedTechnique(userId),
          hasRelaxedToday(userId),
        ]);

        setStats(statsData);
        setRecommendation(recData);
        setRelaxedToday(todayStatus);
      } catch (error) {
        console.error('Error loading relaxation data:', error);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [userId]);

  // Navegación a técnicas
  const handleTechniqueClick = (technique: RelaxationTechnique) => {
    navigate(`/relax/${technique.replace('_', '-')}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-indigo-50 via-purple-50 to-pink-50 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
            className="w-12 h-12 mx-auto mb-4 text-violet-500"
          >
            <Sparkles className="w-full h-full" />
          </motion.div>
          <p className="text-violet-600">Preparando tu refugio de calma...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 via-purple-50 to-pink-50 pb-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-violet-500 to-purple-600 text-white p-6 pb-16 relative overflow-hidden">
        {/* Decoración */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-4 left-10 text-6xl">🧘</div>
          <div className="absolute bottom-4 right-10 text-4xl">✨</div>
          <div className="absolute top-20 right-20 text-3xl">🌸</div>
        </div>

        <div className="relative z-10">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-white/80 hover:text-white mb-4 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Volver</span>
          </button>

          <h1 className="text-2xl font-bold mb-2">El Refugio de Calma 🌿</h1>
          <p className="text-white/80">
            Tu espacio para respirar, relajarte y volver al presente.
          </p>
        </div>
      </div>

      {/* Contenido principal */}
      <div className="px-4 -mt-10 relative z-20 space-y-6">
        {/* Recomendación del día */}
        {recommendation && !relaxedToday && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl shadow-lg p-5 border border-purple-100"
          >
            <div className="flex items-start gap-4">
              <div className={`p-3 rounded-xl bg-gradient-to-br ${TECHNIQUE_COLORS[recommendation.technique]} text-white`}>
                {TECHNIQUE_ICONS[recommendation.technique]}
              </div>
              <div className="flex-1">
                <p className="text-sm text-purple-600 font-medium mb-1">
                  Recomendado para ti
                </p>
                <h3 className="font-semibold text-gray-800">
                  {RELAXATION_TECHNIQUES[recommendation.technique].name}
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  {recommendation.reason}
                </p>
              </div>
            </div>
            <Button
              onClick={() => handleTechniqueClick(recommendation.technique)}
              className="w-full mt-4"
            >
              Comenzar ahora
            </Button>
          </motion.div>
        )}

        {/* Mensaje si ya relajó hoy */}
        {relaxedToday && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-5 border border-green-200"
          >
            <div className="flex items-center gap-3">
              <span className="text-3xl">🌟</span>
              <div>
                <p className="font-medium text-green-800">
                  ¡Ya te relajaste hoy!
                </p>
                <p className="text-sm text-green-600">
                  {stats?.currentStreak && stats.currentStreak > 1
                    ? `Llevas ${stats.currentStreak} días seguidos. ¡Sigue así!`
                    : 'Mantén el hábito y construye tu racha.'}
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Grid de técnicas */}
        <div className="grid grid-cols-2 gap-4">
          {(Object.entries(RELAXATION_TECHNIQUES) as [RelaxationTechnique, typeof RELAXATION_TECHNIQUES.breathing][]).map(
            ([id, technique], index) => (
              <motion.button
                key={id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => handleTechniqueClick(id)}
                className={`${TECHNIQUE_BG[id]} rounded-2xl p-5 border-2 text-left
                  hover:scale-[1.02] active:scale-[0.98] transition-transform`}
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${TECHNIQUE_COLORS[id]}
                  text-white flex items-center justify-center mb-3`}>
                  {TECHNIQUE_ICONS[id]}
                </div>
                <h3 className="font-semibold text-gray-800 mb-1">
                  {technique.emoji} {technique.name}
                </h3>
                <p className="text-xs text-gray-500 mb-2">
                  {technique.description}
                </p>
                <div className="flex items-center gap-1 text-xs text-gray-400">
                  <Clock className="w-3 h-3" />
                  <span>{technique.duration}</span>
                </div>
              </motion.button>
            )
          )}
        </div>

        {/* Estadísticas */}
        {stats && stats.totalSessions > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white rounded-2xl shadow-lg p-5"
          >
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <TrendingDown className="w-5 h-5 text-purple-500" />
              Tu Progreso
            </h3>

            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold text-purple-600">
                  {stats.totalSessions}
                </p>
                <p className="text-xs text-gray-500">Sesiones</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-emerald-600">
                  {stats.currentStreak}
                </p>
                <p className="text-xs text-gray-500">Días seguidos</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-amber-600">
                  {stats.totalMinutes}
                </p>
                <p className="text-xs text-gray-500">Minutos</p>
              </div>
            </div>

            {stats.avgAnxietyReduction > 0 && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">
                    Reducción promedio de ansiedad
                  </span>
                  <span className="font-medium text-green-600">
                    -{stats.avgAnxietyReduction} puntos
                  </span>
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* Logros */}
        {stats && stats.totalSessions > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-white rounded-2xl shadow-lg p-5"
          >
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />
              Logros
            </h3>

            <div className="space-y-3">
              {RELAXATION_ACHIEVEMENTS.slice(0, 4).map((achievement) => {
                const isUnlocked = achievement.condition(stats);
                return (
                  <div
                    key={achievement.id}
                    className={`flex items-center gap-3 p-3 rounded-xl transition-all ${
                      isUnlocked
                        ? 'bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-200'
                        : 'bg-gray-50 opacity-60'
                    }`}
                  >
                    <span className={`text-2xl ${!isUnlocked && 'grayscale'}`}>
                      {achievement.emoji}
                    </span>
                    <div className="flex-1">
                      <p className={`font-medium ${isUnlocked ? 'text-gray-800' : 'text-gray-500'}`}>
                        {achievement.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {achievement.description}
                      </p>
                    </div>
                    {isUnlocked && (
                      <span className="text-xs font-medium text-amber-600 bg-amber-100 px-2 py-1 rounded-full">
                        +{achievement.points}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {RELAXATION_ACHIEVEMENTS.length > 4 && (
              <button
                onClick={() => navigate('/relax/achievements')}
                className="w-full mt-4 text-sm text-purple-600 font-medium flex items-center justify-center gap-1"
              >
                Ver todos los logros
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </motion.div>
        )}

        {/* Mensaje motivacional para nuevos usuarios */}
        {(!stats || stats.totalSessions === 0) && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-gradient-to-r from-violet-100 to-purple-100 rounded-2xl p-6 text-center"
          >
            <span className="text-4xl block mb-3">🌸</span>
            <h3 className="font-semibold text-violet-800 mb-2">
              Tu viaje hacia la calma comienza aquí
            </h3>
            <p className="text-sm text-violet-600">
              Prueba cualquier técnica para empezar a construir tu refugio de paz interior.
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default RelaxHub;
