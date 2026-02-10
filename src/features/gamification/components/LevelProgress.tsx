/**
 * LevelProgress - Visualización del progreso de nivel
 *
 * Muestra:
 * - Todos los niveles disponibles
 * - El nivel actual destacado
 * - Progreso hacia el siguiente nivel
 * - Descripción motivacional
 */

import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Lock, Sparkles } from 'lucide-react';

import { LEVELS, type Level, type GamificationState } from '../types';

// ============================================================================
// TIPOS
// ============================================================================

interface LevelProgressProps {
  state: GamificationState;
  showAllLevels?: boolean;
}

interface LevelCardProps {
  level: Level;
  isCurrentLevel: boolean;
  isUnlocked: boolean;
  progress?: number;
}

// ============================================================================
// COMPONENTES
// ============================================================================

const LevelCard: React.FC<LevelCardProps> = ({
  level,
  isCurrentLevel,
  isUnlocked,
  progress,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={isUnlocked ? { scale: 1.02 } : {}}
      className={`relative p-4 rounded-2xl border-2 transition-all ${
        isCurrentLevel
          ? `bg-gradient-to-br ${level.gradient} border-white/30 shadow-lg`
          : isUnlocked
          ? 'bg-white border-gray-200'
          : 'bg-gray-100 border-gray-200 opacity-60'
      }`}
    >
      {/* Badge de estado */}
      {isCurrentLevel && (
        <div className="absolute -top-2 -right-2 bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-1 rounded-full">
          ¡ACTUAL!
        </div>
      )}

      {!isUnlocked && (
        <div className="absolute top-2 right-2">
          <Lock className="w-4 h-4 text-gray-400" />
        </div>
      )}

      <div className="flex items-center gap-3">
        {/* Emoji del nivel */}
        <div
          className={`w-14 h-14 rounded-full flex items-center justify-center text-3xl ${
            isCurrentLevel
              ? 'bg-white/20'
              : isUnlocked
              ? 'bg-gradient-to-br ' + level.gradient
              : 'bg-gray-200'
          }`}
        >
          {level.emoji}
        </div>

        {/* Info del nivel */}
        <div className="flex-1">
          <h3
            className={`font-bold ${
              isCurrentLevel ? 'text-white' : 'text-gray-800'
            }`}
          >
            {level.name}
          </h3>
          <p
            className={`text-sm ${
              isCurrentLevel ? 'text-white/80' : 'text-gray-500'
            }`}
          >
            {level.description}
          </p>

          {/* Rango de energía */}
          <p
            className={`text-xs mt-1 ${
              isCurrentLevel ? 'text-white/60' : 'text-gray-400'
            }`}
          >
            {level.maxEnergy === Infinity
              ? `${level.minEnergy}+ ⚡`
              : `${level.minEnergy} - ${level.maxEnergy} ⚡`}
          </p>
        </div>

        {/* Indicador de completado */}
        {isUnlocked && !isCurrentLevel && (
          <CheckCircle2 className="w-6 h-6 text-green-500" />
        )}
      </div>

      {/* Barra de progreso si es el nivel actual */}
      {isCurrentLevel && progress !== undefined && (
        <div className="mt-3">
          <div className="h-2 bg-white/20 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="h-full bg-white rounded-full"
            />
          </div>
          <p className="text-white/70 text-xs mt-1 text-center">
            {progress.toFixed(0)}% completado
          </p>
        </div>
      )}
    </motion.div>
  );
};

// ============================================================================
// COMPONENTE PRINCIPAL
// ============================================================================

export const LevelProgress: React.FC<LevelProgressProps> = ({
  state,
  showAllLevels = true,
}) => {
  const currentLevelIndex = LEVELS.findIndex(l => l.id === state.currentLevel.id);

  if (!showAllLevels) {
    // Vista compacta: solo nivel actual y siguiente
    const currentLevel = LEVELS[currentLevelIndex];
    const nextLevel = LEVELS[currentLevelIndex + 1];

    return (
      <div className="space-y-4">
        {/* Nivel actual */}
        <LevelCard
          level={currentLevel}
          isCurrentLevel={true}
          isUnlocked={true}
          progress={state.progressToNextLevel}
        />

        {/* Siguiente nivel (si existe) */}
        {nextLevel && (
          <div className="relative">
            <div className="absolute left-1/2 -top-4 w-px h-4 bg-gray-300" />
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-200 rounded-2xl p-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-indigo-500 rounded-full flex items-center justify-center text-2xl opacity-50">
                    {nextLevel.emoji}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-purple-500" />
                      <span className="text-sm font-medium text-purple-700">
                        Próximo nivel
                      </span>
                    </div>
                    <p className="font-bold text-gray-800">{nextLevel.name}</p>
                    <p className="text-sm text-gray-500">
                      {state.energyToNextLevel} ⚡ para desbloquear
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    );
  }

  // Vista completa: todos los niveles
  return (
    <div className="space-y-3">
      {LEVELS.map((level, index) => {
        const isCurrentLevel = level.id === state.currentLevel.id;
        const isUnlocked = index <= currentLevelIndex;

        return (
          <motion.div
            key={level.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <LevelCard
              level={level}
              isCurrentLevel={isCurrentLevel}
              isUnlocked={isUnlocked}
              progress={isCurrentLevel ? state.progressToNextLevel : undefined}
            />
          </motion.div>
        );
      })}
    </div>
  );
};

export default LevelProgress;
