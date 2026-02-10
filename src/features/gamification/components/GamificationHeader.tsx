/**
 * GamificationHeader - Header persistente de gamificación
 *
 * Muestra de un vistazo:
 * - ⚡ Energía total (puntos)
 * - 🔥 Racha de días
 * - Nivel actual con progreso
 *
 * Principios:
 * - SIEMPRE VISIBLE
 * - Compacto pero informativo
 * - Animaciones sutiles que celebran logros
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Flame, TrendingUp, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import {
  GamificationService,
  addGamificationListener,
  removeGamificationListener,
} from '../services/GamificationService';
import type { GamificationState, GamificationEvent, Level } from '../types';

// ============================================================================
// TIPOS
// ============================================================================

interface GamificationHeaderProps {
  compact?: boolean;
  showProgress?: boolean;
  onTap?: () => void;
}

// ============================================================================
// COMPONENTE PRINCIPAL
// ============================================================================

export const GamificationHeader: React.FC<GamificationHeaderProps> = ({
  compact = false,
  showProgress = true,
  onTap,
}) => {
  const navigate = useNavigate();
  const [state, setState] = useState<GamificationState | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [recentEvent, setRecentEvent] = useState<GamificationEvent | null>(null);

  // Cargar estado inicial
  useEffect(() => {
    loadState();
  }, []);

  // Escuchar eventos de gamificación
  useEffect(() => {
    const handleEvent = (event: GamificationEvent) => {
      setRecentEvent(event);
      setIsAnimating(true);
      loadState();

      // Reset animation after a delay
      setTimeout(() => {
        setIsAnimating(false);
        setRecentEvent(null);
      }, 2000);
    };

    addGamificationListener(handleEvent);
    return () => removeGamificationListener(handleEvent);
  }, []);

  const loadState = async () => {
    const newState = await GamificationService.getState();
    setState(newState);
  };

  const handleTap = () => {
    if (onTap) {
      onTap();
    } else {
      navigate('/gamification');
    }
  };

  if (!state) {
    return (
      <div className="h-14 bg-gradient-to-r from-slate-800 to-slate-900 rounded-2xl animate-pulse" />
    );
  }

  // Versión compacta para espacios reducidos
  if (compact) {
    return (
      <motion.button
        onClick={handleTap}
        whileTap={{ scale: 0.98 }}
        className="flex items-center gap-3 px-3 py-2 bg-gradient-to-r from-slate-800 to-slate-900 rounded-xl"
      >
        {/* Nivel */}
        <span className="text-xl">{state.currentLevel.emoji}</span>

        {/* Energía */}
        <div className="flex items-center gap-1">
          <Zap className="w-4 h-4 text-yellow-400" />
          <span className="text-white font-bold text-sm">{state.totalEnergy}</span>
        </div>

        {/* Racha */}
        {state.streak.currentStreak > 0 && (
          <div className="flex items-center gap-1">
            <Flame className="w-4 h-4 text-orange-400" />
            <span className="text-white font-bold text-sm">{state.streak.currentStreak}</span>
          </div>
        )}
      </motion.button>
    );
  }

  // Versión completa
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative"
    >
      <motion.button
        onClick={handleTap}
        whileTap={{ scale: 0.98 }}
        className={`w-full bg-gradient-to-r ${state.currentLevel.gradient} p-4 rounded-2xl shadow-lg transition-all ${
          isAnimating ? 'ring-2 ring-yellow-400 ring-offset-2' : ''
        }`}
      >
        <div className="flex items-center justify-between">
          {/* Lado izquierdo: Nivel y nombre */}
          <div className="flex items-center gap-3">
            <motion.div
              animate={isAnimating ? { scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] } : {}}
              className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center"
            >
              <span className="text-2xl">{state.currentLevel.emoji}</span>
            </motion.div>
            <div className="text-left">
              <p className="text-white/80 text-xs font-medium">Nivel {getLevelNumber(state.currentLevel)}</p>
              <p className="text-white font-bold">{state.currentLevel.name}</p>
            </div>
          </div>

          {/* Centro: Energía */}
          <div className="flex flex-col items-center">
            <div className="flex items-center gap-1">
              <motion.div
                animate={isAnimating && recentEvent?.type === 'energy_gained' ? { scale: [1, 1.3, 1] } : {}}
              >
                <Zap className="w-5 h-5 text-yellow-300" />
              </motion.div>
              <motion.span
                key={state.totalEnergy}
                initial={{ scale: 1.2, color: '#fef08a' }}
                animate={{ scale: 1, color: '#ffffff' }}
                className="text-white font-bold text-lg"
              >
                {state.totalEnergy}
              </motion.span>
            </div>
            <p className="text-white/70 text-xs">Energía</p>
          </div>

          {/* Derecha: Racha */}
          <div className="flex flex-col items-center">
            <div className="flex items-center gap-1">
              <motion.div
                animate={
                  state.streak.currentStreak >= 3
                    ? { scale: [1, 1.1, 1], transition: { repeat: Infinity, duration: 2 } }
                    : {}
                }
              >
                <Flame className={`w-5 h-5 ${state.streak.currentStreak > 0 ? 'text-orange-400' : 'text-white/40'}`} />
              </motion.div>
              <span className="text-white font-bold text-lg">
                {state.streak.currentStreak}
              </span>
            </div>
            <p className="text-white/70 text-xs">
              {state.streak.currentStreak === 1 ? 'día' : 'días'}
            </p>
          </div>

          {/* Flecha */}
          <ChevronRight className="w-5 h-5 text-white/50" />
        </div>

        {/* Barra de progreso */}
        {showProgress && (
          <div className="mt-3">
            <div className="flex justify-between text-xs text-white/70 mb-1">
              <span>Progreso al siguiente nivel</span>
              <span>{state.energyToNextLevel} ⚡ restantes</span>
            </div>
            <div className="h-2 bg-white/20 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${state.progressToNextLevel}%` }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
                className="h-full bg-white/80 rounded-full"
              />
            </div>
          </div>
        )}
      </motion.button>

      {/* Notificación de evento reciente */}
      <AnimatePresence>
        {recentEvent && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.9 }}
            className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 translate-y-full z-10"
          >
            <div className="bg-white rounded-full px-4 py-2 shadow-lg flex items-center gap-2">
              {getEventIcon(recentEvent.type)}
              <span className="text-sm font-medium text-gray-700">
                {getEventMessage(recentEvent)}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

// ============================================================================
// HELPERS
// ============================================================================

function getLevelNumber(level: Level): number {
  const levels = ['seed', 'sprout', 'tree', 'forest', 'mountain'];
  return levels.indexOf(level.id) + 1;
}

function getEventIcon(type: string): React.ReactNode {
  switch (type) {
    case 'energy_gained':
      return <Zap className="w-4 h-4 text-yellow-500" />;
    case 'level_up':
      return <TrendingUp className="w-4 h-4 text-green-500" />;
    case 'streak_maintained':
    case 'streak_milestone':
      return <Flame className="w-4 h-4 text-orange-500" />;
    default:
      return <span>✨</span>;
  }
}

function getEventMessage(event: GamificationEvent): string {
  switch (event.type) {
    case 'energy_gained':
      return `+${event.data.amount} ⚡ energía`;
    case 'level_up':
      return `¡Subiste a ${event.data.newLevel.name}!`;
    case 'streak_maintained':
      return `¡${event.data.days} días de racha!`;
    case 'streak_milestone':
      return `🎉 ¡Hito de racha: ${event.data.days} días!`;
    case 'achievement_unlocked':
      return `🏆 ${event.data.achievement.name}`;
    case 'mission_completed':
      return `✅ Misión completada`;
    default:
      return '¡Bien hecho!';
  }
}

export default GamificationHeader;
