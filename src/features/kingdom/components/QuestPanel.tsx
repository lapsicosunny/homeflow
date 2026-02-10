/**
 * QuestPanel - Panel de Misiones del Reino
 *
 * Muestra las misiones diarias como un pergamino de aventuras.
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, Scroll, CheckCircle2, Circle, Sparkles, Gift } from 'lucide-react';

import { GamificationService } from '../../gamification';
import type { DailyMission } from '../../gamification/types';
import { KINGDOM_PLACES } from '../types';

interface QuestPanelProps {
  onClose: () => void;
}

export const QuestPanel: React.FC<QuestPanelProps> = ({ onClose }) => {
  const [missions, setMissions] = useState<DailyMission[]>([]);
  const [allCompleted, setAllCompleted] = useState(false);

  useEffect(() => {
    loadMissions();
  }, []);

  const loadMissions = () => {
    const dailyMissions = GamificationService.getDailyMissions();
    setMissions(dailyMissions);
    setAllCompleted(dailyMissions.every((m) => m.isCompleted));
  };

  const completedCount = missions.filter((m) => m.isCompleted).length;
  const totalEnergy = missions.reduce((sum, m) => sum + m.energyReward, 0);
  const earnedEnergy = missions
    .filter((m) => m.isCompleted)
    .reduce((sum, m) => sum + m.energyReward, 0);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="w-full max-w-lg max-h-[80vh] bg-gradient-to-b from-amber-900/95 to-amber-950/95 rounded-t-3xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header decorativo */}
        <div className="relative bg-gradient-to-r from-amber-700/50 via-amber-600/50 to-amber-700/50 p-4 border-b border-amber-500/30">
          {/* Decoraciones de pergamino */}
          <div className="absolute top-0 left-4 w-8 h-2 bg-amber-800 rounded-b-full" />
          <div className="absolute top-0 right-4 w-8 h-2 bg-amber-800 rounded-b-full" />

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-amber-500/30 rounded-full flex items-center justify-center">
                <Scroll className="w-5 h-5 text-amber-300" />
              </div>
              <div>
                <h2 className="text-white font-bold text-lg">Misiones del Día</h2>
                <p className="text-amber-200/60 text-xs">
                  {completedCount}/{missions.length} completadas
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/10 rounded-full transition-colors"
            >
              <X className="w-5 h-5 text-white/60" />
            </button>
          </div>

          {/* Barra de progreso */}
          <div className="mt-3">
            <div className="h-2 bg-black/30 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(completedCount / missions.length) * 100}%` }}
                transition={{ duration: 0.5 }}
                className="h-full bg-gradient-to-r from-green-400 to-emerald-500 rounded-full"
              />
            </div>
            <div className="flex justify-between mt-1">
              <span className="text-amber-200/60 text-xs">
                {earnedEnergy}/{totalEnergy}⚡ energía
              </span>
              {allCompleted && (
                <span className="text-green-400 text-xs flex items-center gap-1">
                  <Gift className="w-3 h-3" />
                  +15⚡ bonus
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Lista de misiones */}
        <div className="p-4 space-y-3 overflow-y-auto max-h-[50vh]">
          {missions.map((mission, index) => (
            <MissionCard key={mission.id} mission={mission} index={index} />
          ))}
        </div>

        {/* Footer motivacional */}
        <div className="p-4 border-t border-amber-500/20 bg-amber-950/50">
          <p className="text-center text-amber-200/60 text-sm italic">
            {allCompleted
              ? '✨ ¡Todas las misiones completadas! El reino celebra tu dedicación.'
              : '💪 Cada pequeña acción fortalece tu reino interior.'}
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
};

// ============================================================================
// TARJETA DE MISIÓN
// ============================================================================

interface MissionCardProps {
  mission: DailyMission;
  index: number;
}

const MissionCard: React.FC<MissionCardProps> = ({ mission, index }) => {
  // Encontrar el lugar relacionado (comparando prefijos)
  const targetActivities = Array.isArray(mission.targetActivity)
    ? mission.targetActivity
    : [mission.targetActivity];
  const activityPrefix = targetActivities[0]?.split('_')[0] || '';
  const relatedPlace = KINGDOM_PLACES.find((p) =>
    p.id.startsWith(activityPrefix)
  );

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1 }}
      className={`
        relative p-4 rounded-xl border transition-all
        ${
          mission.isCompleted
            ? 'bg-green-500/10 border-green-500/30'
            : 'bg-white/5 border-white/10 hover:bg-white/10'
        }
      `}
    >
      <div className="flex items-start gap-3">
        {/* Checkbox */}
        <div className="mt-0.5">
          {mission.isCompleted ? (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 500 }}
            >
              <CheckCircle2 className="w-6 h-6 text-green-400" />
            </motion.div>
          ) : (
            <Circle className="w-6 h-6 text-white/30" />
          )}
        </div>

        {/* Contenido */}
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="text-xl">{mission.emoji}</span>
            <h3
              className={`font-medium ${
                mission.isCompleted ? 'text-green-300 line-through' : 'text-white'
              }`}
            >
              {mission.title}
            </h3>
          </div>
          <p
            className={`text-sm mt-1 ${
              mission.isCompleted ? 'text-green-300/60' : 'text-white/60'
            }`}
          >
            {mission.description}
          </p>

          {/* Progreso si tiene target count > 1 */}
          {mission.targetCount > 1 && !mission.isCompleted && (
            <div className="mt-2">
              <div className="flex justify-between text-xs text-white/50 mb-1">
                <span>Progreso</span>
                <span>
                  {mission.currentCount}/{mission.targetCount}
                </span>
              </div>
              <div className="h-1.5 bg-black/30 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-500 rounded-full"
                  style={{
                    width: `${(mission.currentCount / mission.targetCount) * 100}%`,
                  }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Recompensa */}
        <div
          className={`flex items-center gap-1 px-2 py-1 rounded-full text-sm ${
            mission.isCompleted
              ? 'bg-green-500/20 text-green-300'
              : 'bg-amber-500/20 text-amber-300'
          }`}
        >
          <Sparkles className="w-3 h-3" />
          <span className="font-medium">{mission.energyReward}</span>
        </div>
      </div>
    </motion.div>
  );
};

export default QuestPanel;
