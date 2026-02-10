/**
 * MentalGarden - El Jardín Mental
 *
 * Visualización del progreso en reestructuración cognitiva.
 * Las "malas hierbas" (pensamientos negativos) se transforman en "flores"
 * a medida que el usuario completa el proceso del Detective.
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Search,
  Flower2,
  Sprout,
  Leaf,
  Award,
  TrendingUp,
  Calendar,
  Brain,
  ChevronRight,
  Plus,
} from 'lucide-react';
import { Button } from '../../../shared/components/Button';
import { useAppStore } from '../../../shared/store';
import {
  ThoughtRecord,
  MentalGardenStats,
  CognitivePattern,
} from '../../../db/database';
import {
  getUserThoughtRecords,
  getOrCreateGardenStats,
  COGNITIVE_PATTERNS,
  EMOTIONS_INFO,
  ACHIEVEMENTS,
} from '../../../db/operations/thoughtRecords';

// ============================================================================
// TYPES
// ============================================================================

type TabType = 'garden' | 'history' | 'insights' | 'achievements';

// ============================================================================
// GARDEN ITEM COMPONENT
// ============================================================================

interface GardenItemProps {
  record: ThoughtRecord;
  onClick: () => void;
}

const GardenItem: React.FC<GardenItemProps> = ({ record, onClick }) => {
  const getPlantEmoji = () => {
    switch (record.gardenStatus) {
      case 'weed': return '🌿';
      case 'seed': return '🌱';
      case 'sprout': return '🌷';
      case 'flower': return '🌸';
    }
  };

  const getPlantLabel = () => {
    switch (record.gardenStatus) {
      case 'weed': return 'Mala hierba';
      case 'seed': return 'Semilla';
      case 'sprout': return 'Brote';
      case 'flower': return 'Flor';
    }
  };

  const getBgColor = () => {
    switch (record.gardenStatus) {
      case 'weed': return 'bg-gray-100 border-gray-300';
      case 'seed': return 'bg-amber-50 border-amber-300';
      case 'sprout': return 'bg-green-50 border-green-300';
      case 'flower': return 'bg-pink-50 border-pink-300';
    }
  };

  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`w-full p-4 rounded-xl border-2 ${getBgColor()} text-left transition-all`}
    >
      <div className="flex items-start gap-3">
        <motion.span
          animate={record.gardenStatus === 'flower' ? { rotate: [0, 10, -10, 0] } : {}}
          transition={{ duration: 2, repeat: Infinity }}
          className="text-3xl"
        >
          {getPlantEmoji()}
        </motion.span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs px-2 py-0.5 bg-white rounded-full text-gray-600">
              {getPlantLabel()}
            </span>
            <span className="text-xs text-gray-400">
              {new Date(record.timestamp).toLocaleDateString('es-ES', {
                day: 'numeric',
                month: 'short'
              })}
            </span>
          </div>
          <p className="text-sm text-gray-700 truncate font-medium">
            "{record.automaticThought}"
          </p>
          {record.adaptiveThought && (
            <p className="text-xs text-green-600 mt-1 truncate">
              → "{record.adaptiveThought}"
            </p>
          )}
        </div>
        <ChevronRight className="w-4 h-4 text-gray-400 flex-shrink-0" />
      </div>
    </motion.button>
  );
};

// ============================================================================
// ACHIEVEMENT BADGE
// ============================================================================

interface AchievementBadgeProps {
  achievementId: string;
  unlocked: boolean;
}

const AchievementBadge: React.FC<AchievementBadgeProps> = ({ achievementId, unlocked }) => {
  const achievement = ACHIEVEMENTS[achievementId];
  if (!achievement) return null;

  const tierColors = {
    bronze: 'from-amber-600 to-amber-400',
    silver: 'from-gray-400 to-gray-300',
    gold: 'from-yellow-500 to-yellow-300',
    platinum: 'from-purple-500 to-pink-400',
  };

  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      className={`p-3 rounded-xl text-center ${
        unlocked
          ? `bg-gradient-to-br ${tierColors[achievement.tier]} text-white shadow-lg`
          : 'bg-gray-100 text-gray-400'
      }`}
    >
      <span className={`text-2xl ${!unlocked && 'grayscale opacity-50'}`}>
        {achievement.emoji}
      </span>
      <p className="text-xs font-medium mt-1">{achievement.name}</p>
      {unlocked && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full flex items-center justify-center"
        >
          <span className="text-white text-xs">✓</span>
        </motion.div>
      )}
    </motion.div>
  );
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export const MentalGarden: React.FC = () => {
  const navigate = useNavigate();
  const userId = useAppStore((state) => state.userId);

  const [activeTab, setActiveTab] = useState<TabType>('garden');
  const [records, setRecords] = useState<ThoughtRecord[]>([]);
  const [stats, setStats] = useState<MentalGardenStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedRecord, setSelectedRecord] = useState<ThoughtRecord | null>(null);

  // ============================================================================
  // EFFECTS
  // ============================================================================

  useEffect(() => {
    loadData();
  }, [userId]);

  const loadData = async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const [userRecords, gardenStats] = await Promise.all([
        getUserThoughtRecords(userId),
        getOrCreateGardenStats(userId),
      ]);
      setRecords(userRecords);
      setStats(gardenStats);
    } catch (error) {
      console.error('Error loading garden data:', error);
    } finally {
      setLoading(false);
    }
  };

  // ============================================================================
  // RENDER HELPERS
  // ============================================================================

  const getGardenVisual = () => {
    const flowers = stats?.totalFlowers || 0;
    const sprouts = stats?.totalSprouts || 0;
    const seeds = stats?.totalSeeds || 0;
    const weeds = stats?.totalWeeds || 0;

    // Visual representation
    const items: string[] = [];
    for (let i = 0; i < Math.min(flowers, 8); i++) items.push('🌸');
    for (let i = 0; i < Math.min(sprouts, 5); i++) items.push('🌷');
    for (let i = 0; i < Math.min(seeds, 4); i++) items.push('🌱');
    for (let i = 0; i < Math.min(weeds, 3); i++) items.push('🌿');

    return items;
  };

  // ============================================================================
  // RENDER
  // ============================================================================

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-pink-50 flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-12 h-12 border-4 border-green-200 border-t-green-600 rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-pink-50 p-4">
      <div className="max-w-lg mx-auto">
        {/* Header */}
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-6 mt-4"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Volver</span>
        </motion.button>

        {/* Title */}
        <div className="text-center mb-6">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring' }}
            className="text-5xl mb-3"
          >
            🌻
          </motion.div>
          <h1 className="text-2xl font-bold text-gray-800">Mi Jardín Mental</h1>
          <p className="text-gray-600">Donde los pensamientos florecen</p>
        </div>

        {/* Stats Summary */}
        {stats && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl shadow-sm p-4 mb-6"
          >
            <div className="grid grid-cols-4 gap-2 text-center">
              <div>
                <span className="text-2xl">🌿</span>
                <p className="text-lg font-bold text-gray-700">{stats.totalWeeds}</p>
                <p className="text-xs text-gray-500">Hierbas</p>
              </div>
              <div>
                <span className="text-2xl">🌱</span>
                <p className="text-lg font-bold text-amber-600">{stats.totalSeeds}</p>
                <p className="text-xs text-gray-500">Semillas</p>
              </div>
              <div>
                <span className="text-2xl">🌷</span>
                <p className="text-lg font-bold text-green-600">{stats.totalSprouts}</p>
                <p className="text-xs text-gray-500">Brotes</p>
              </div>
              <div>
                <span className="text-2xl">🌸</span>
                <p className="text-lg font-bold text-pink-600">{stats.totalFlowers}</p>
                <p className="text-xs text-gray-500">Flores</p>
              </div>
            </div>

            {/* Garden Visual */}
            {getGardenVisual().length > 0 && (
              <div className="mt-4 p-4 bg-gradient-to-r from-green-100 to-pink-100 rounded-xl">
                <div className="flex flex-wrap justify-center gap-2">
                  {getGardenVisual().map((emoji, i) => (
                    <motion.span
                      key={i}
                      initial={{ scale: 0, rotate: -180 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ delay: i * 0.1, type: 'spring' }}
                      className="text-3xl"
                    >
                      {emoji}
                    </motion.span>
                  ))}
                </div>
              </div>
            )}

            {/* Streak */}
            {stats.streakDays > 0 && (
              <div className="mt-4 flex items-center justify-center gap-2 text-sm text-orange-600">
                <span>🔥</span>
                <span>{stats.streakDays} días de racha</span>
              </div>
            )}
          </motion.div>
        )}

        {/* Tabs */}
        <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
          {[
            { id: 'garden', icon: <Flower2 className="w-4 h-4" />, label: 'Jardín' },
            { id: 'history', icon: <Calendar className="w-4 h-4" />, label: 'Historial' },
            { id: 'insights', icon: <Brain className="w-4 h-4" />, label: 'Insights' },
            { id: 'achievements', icon: <Award className="w-4 h-4" />, label: 'Logros' },
          ].map((tab) => (
            <motion.button
              key={tab.id}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveTab(tab.id as TabType)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'bg-green-500 text-white shadow-md'
                  : 'bg-white text-gray-600 hover:bg-gray-100'
              }`}
            >
              {tab.icon}
              {tab.label}
            </motion.button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {/* ============================================ */}
          {/* TAB: GARDEN */}
          {/* ============================================ */}
          {activeTab === 'garden' && (
            <motion.div
              key="garden"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              {records.length > 0 ? (
                <div className="space-y-3">
                  {records.slice(0, 10).map((record) => (
                    <GardenItem
                      key={record.id}
                      record={record}
                      onClick={() => setSelectedRecord(record)}
                    />
                  ))}
                </div>
              ) : (
                <div className="bg-white rounded-2xl p-8 text-center">
                  <span className="text-5xl">🌱</span>
                  <h3 className="text-lg font-semibold text-gray-800 mt-4 mb-2">
                    Tu jardín está vacío
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Comienza una investigación para plantar tu primera semilla
                  </p>
                </div>
              )}

              <Button
                onClick={() => navigate('/library/detective')}
                className="w-full mt-6 bg-gradient-to-r from-green-500 to-emerald-500"
              >
                <Plus className="w-5 h-5 mr-2" />
                Nueva investigación
              </Button>
            </motion.div>
          )}

          {/* ============================================ */}
          {/* TAB: HISTORY */}
          {/* ============================================ */}
          {activeTab === 'history' && (
            <motion.div
              key="history"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              {records.length > 0 ? (
                <div className="space-y-3">
                  {records.map((record) => (
                    <div
                      key={record.id}
                      className="bg-white rounded-xl p-4 shadow-sm"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-500">
                          {new Date(record.timestamp).toLocaleDateString('es-ES', {
                            weekday: 'long',
                            day: 'numeric',
                            month: 'long',
                          })}
                        </span>
                        <span className="text-lg">
                          {record.gardenStatus === 'flower' ? '🌸' :
                           record.gardenStatus === 'sprout' ? '🌷' :
                           record.gardenStatus === 'seed' ? '🌱' : '🌿'}
                        </span>
                      </div>
                      <p className="text-sm text-gray-700">
                        <span className="font-medium">Patrón:</span>{' '}
                        {COGNITIVE_PATTERNS[record.detectedPattern]?.name}
                      </p>
                      <p className="text-sm text-gray-600 mt-1">
                        <span className="font-medium">Emoción:</span>{' '}
                        {EMOTIONS_INFO[record.emotion]?.emoji} {EMOTIONS_INFO[record.emotion]?.label}
                      </p>
                      {record.moodImprovementScore !== undefined && record.moodImprovementScore > 0 && (
                        <p className="text-sm text-green-600 mt-1">
                          Mejora: -{record.moodImprovementScore} puntos de malestar
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-white rounded-2xl p-8 text-center">
                  <span className="text-5xl">📜</span>
                  <h3 className="text-lg font-semibold text-gray-800 mt-4">
                    Sin historial aún
                  </h3>
                </div>
              )}
            </motion.div>
          )}

          {/* ============================================ */}
          {/* TAB: INSIGHTS */}
          {/* ============================================ */}
          {activeTab === 'insights' && stats && (
            <motion.div
              key="insights"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-4"
            >
              {/* Average Improvement */}
              <div className="bg-white rounded-xl p-4 shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <TrendingUp className="w-5 h-5 text-green-500" />
                  <span className="font-semibold text-gray-800">Mejora Promedio</span>
                </div>
                <p className="text-3xl font-bold text-green-600">
                  -{stats.avgMoodImprovement} puntos
                </p>
                <p className="text-sm text-gray-500">
                  de reducción de malestar por investigación
                </p>
              </div>

              {/* Top Patterns */}
              {stats.topPatterns.length > 0 && (
                <div className="bg-white rounded-xl p-4 shadow-sm">
                  <div className="flex items-center gap-3 mb-3">
                    <Brain className="w-5 h-5 text-purple-500" />
                    <span className="font-semibold text-gray-800">Patrones Frecuentes</span>
                  </div>
                  <div className="space-y-2">
                    {stats.topPatterns.slice(0, 3).map((p, i) => (
                      <div key={i} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span>{COGNITIVE_PATTERNS[p.pattern]?.emoji}</span>
                          <span className="text-sm text-gray-700">
                            {COGNITIVE_PATTERNS[p.pattern]?.name}
                          </span>
                        </div>
                        <span className="text-sm text-gray-500">{p.count}x</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Top Emotions */}
              {stats.topEmotions.length > 0 && (
                <div className="bg-white rounded-xl p-4 shadow-sm">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-lg">💭</span>
                    <span className="font-semibold text-gray-800">Emociones Frecuentes</span>
                  </div>
                  <div className="space-y-2">
                    {stats.topEmotions.slice(0, 3).map((e, i) => (
                      <div key={i} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span>{EMOTIONS_INFO[e.emotion]?.emoji}</span>
                          <span className="text-sm text-gray-700">
                            {EMOTIONS_INFO[e.emotion]?.label}
                          </span>
                        </div>
                        <span className="text-sm text-green-600">
                          -{e.avgImprovement.toFixed(1)} avg
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {stats.totalInvestigations === 0 && (
                <div className="bg-white rounded-2xl p-8 text-center">
                  <span className="text-5xl">📊</span>
                  <h3 className="text-lg font-semibold text-gray-800 mt-4">
                    Aún no hay datos suficientes
                  </h3>
                  <p className="text-gray-600">
                    Completa algunas investigaciones para ver tus patrones
                  </p>
                </div>
              )}
            </motion.div>
          )}

          {/* ============================================ */}
          {/* TAB: ACHIEVEMENTS */}
          {/* ============================================ */}
          {activeTab === 'achievements' && stats && (
            <motion.div
              key="achievements"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <div className="grid grid-cols-3 gap-3">
                {Object.keys(ACHIEVEMENTS).map((achievementId) => (
                  <div key={achievementId} className="relative">
                    <AchievementBadge
                      achievementId={achievementId}
                      unlocked={stats.achievements.includes(achievementId)}
                    />
                  </div>
                ))}
              </div>

              <div className="mt-6 text-center text-sm text-gray-500">
                {stats.achievements.length} de {Object.keys(ACHIEVEMENTS).length} logros desbloqueados
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Record Detail Modal */}
        <AnimatePresence>
          {selectedRecord && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
              onClick={() => setSelectedRecord(null)}
            >
              <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-white rounded-2xl p-6 max-w-md w-full max-h-[80vh] overflow-y-auto"
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-gray-800">Detalle del caso</h3>
                  <button
                    onClick={() => setSelectedRecord(null)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <p className="text-xs text-gray-500 uppercase mb-1">Pensamiento original</p>
                    <p className="text-gray-800 bg-red-50 p-3 rounded-lg">
                      "{selectedRecord.automaticThought}"
                    </p>
                  </div>

                  {selectedRecord.adaptiveThought && (
                    <div>
                      <p className="text-xs text-gray-500 uppercase mb-1">Pensamiento transformado</p>
                      <p className="text-gray-800 bg-green-50 p-3 rounded-lg">
                        "{selectedRecord.adaptiveThought}"
                      </p>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <p className="text-xs text-gray-500">Patrón</p>
                      <p className="font-medium">
                        {COGNITIVE_PATTERNS[selectedRecord.detectedPattern]?.emoji}{' '}
                        {COGNITIVE_PATTERNS[selectedRecord.detectedPattern]?.name}
                      </p>
                    </div>
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <p className="text-xs text-gray-500">Emoción</p>
                      <p className="font-medium">
                        {EMOTIONS_INFO[selectedRecord.emotion]?.emoji}{' '}
                        {EMOTIONS_INFO[selectedRecord.emotion]?.label}
                      </p>
                    </div>
                  </div>

                  {selectedRecord.moodImprovementScore !== undefined && (
                    <div className="bg-gradient-to-r from-green-100 to-emerald-100 p-4 rounded-xl text-center">
                      <p className="text-sm text-gray-600">Mejora lograda</p>
                      <p className="text-2xl font-bold text-green-600">
                        -{selectedRecord.moodImprovementScore} puntos
                      </p>
                    </div>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default MentalGarden;
