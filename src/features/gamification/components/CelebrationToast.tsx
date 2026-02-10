/**
 * CelebrationToast - Celebraciones de gamificación
 *
 * Toast animado para celebrar:
 * - Subida de nivel
 * - Logros desbloqueados
 * - Hitos de racha
 * - Misiones completadas
 * - Energía ganada
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Zap,
  TrendingUp,
  Flame,
  Trophy,
  Star,
  CheckCircle2,
  X,
} from 'lucide-react';

import {
  addGamificationListener,
  removeGamificationListener,
} from '../services/GamificationService';
import type { GamificationEvent, GamificationEventType } from '../types';

// ============================================================================
// TIPOS
// ============================================================================

interface ToastConfig {
  icon: React.ReactNode;
  title: string;
  message: string;
  gradient: string;
  duration: number;
}

interface CelebrationToastProps {
  position?: 'top' | 'bottom';
}

// ============================================================================
// CONFIGURACIÓN DE TOASTS
// ============================================================================

function getToastConfig(event: GamificationEvent): ToastConfig {
  switch (event.type) {
    case 'energy_gained':
      return {
        icon: <Zap className="w-8 h-8 text-yellow-300" />,
        title: `+${event.data.amount} ⚡ Energía`,
        message: event.data.bonusReason || 'Sigue así',
        gradient: 'from-amber-500 to-orange-600',
        duration: 2000,
      };

    case 'level_up':
      return {
        icon: <span className="text-4xl">{event.data.newLevel.emoji}</span>,
        title: '¡Subiste de nivel!',
        message: `Ahora eres ${event.data.newLevel.name}`,
        gradient: event.data.newLevel.gradient,
        duration: 4000,
      };

    case 'streak_maintained':
      return {
        icon: <Flame className="w-8 h-8 text-orange-300" />,
        title: `🔥 ${event.data.days} días de racha`,
        message: '¡Increíble constancia!',
        gradient: 'from-orange-500 to-red-600',
        duration: 3000,
      };

    case 'streak_milestone':
      return {
        icon: <Flame className="w-8 h-8 text-orange-300" />,
        title: `🎉 ¡Hito de racha!`,
        message: `${event.data.days} días seguidos (+${event.data.bonus}⚡ bonus)`,
        gradient: 'from-orange-500 via-red-500 to-pink-600',
        duration: 4000,
      };

    case 'streak_broken':
      return {
        icon: <span className="text-4xl">💪</span>,
        title: 'Nueva oportunidad',
        message: 'Cada día es un nuevo comienzo',
        gradient: 'from-slate-500 to-slate-700',
        duration: 3000,
      };

    case 'achievement_unlocked':
      return {
        icon: <Trophy className="w-8 h-8 text-yellow-300" />,
        title: '🏆 ¡Logro desbloqueado!',
        message: `${event.data.achievement.emoji} ${event.data.achievement.name}`,
        gradient: 'from-purple-500 to-indigo-600',
        duration: 4000,
      };

    case 'mission_completed':
      return {
        icon: <CheckCircle2 className="w-8 h-8 text-green-300" />,
        title: '✅ Misión completada',
        message: `+${event.data.energyReward}⚡ energía`,
        gradient: 'from-green-500 to-emerald-600',
        duration: 3000,
      };

    case 'all_missions_completed':
      return {
        icon: <Star className="w-8 h-8 text-yellow-300" />,
        title: '🌟 ¡Todas las misiones!',
        message: `+${event.data.bonus}⚡ bonus especial`,
        gradient: 'from-yellow-500 via-orange-500 to-red-500',
        duration: 4000,
      };

    default:
      return {
        icon: <span className="text-4xl">✨</span>,
        title: '¡Bien hecho!',
        message: 'Sigue adelante',
        gradient: 'from-blue-500 to-indigo-600',
        duration: 2000,
      };
  }
}

// ============================================================================
// COMPONENTE PRINCIPAL
// ============================================================================

export const CelebrationToast: React.FC<CelebrationToastProps> = ({
  position = 'top',
}) => {
  const [toasts, setToasts] = useState<Array<{ id: number; event: GamificationEvent }>>([]);
  let toastIdCounter = 0;

  useEffect(() => {
    const handleEvent = (event: GamificationEvent) => {
      const id = ++toastIdCounter;
      setToasts(prev => [...prev, { id, event }]);

      // Auto-remove after duration
      const config = getToastConfig(event);
      setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== id));
      }, config.duration);
    };

    addGamificationListener(handleEvent);
    return () => removeGamificationListener(handleEvent);
  }, []);

  const removeToast = (id: number) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  return (
    <div
      className={`fixed ${
        position === 'top' ? 'top-4' : 'bottom-20'
      } left-0 right-0 z-[100] flex flex-col items-center gap-2 px-4 pointer-events-none`}
    >
      <AnimatePresence mode="popLayout">
        {toasts.map(({ id, event }) => {
          const config = getToastConfig(event);
          return (
            <motion.div
              key={id}
              layout
              initial={{ opacity: 0, y: position === 'top' ? -50 : 50, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: position === 'top' ? -20 : 20, scale: 0.8 }}
              className="pointer-events-auto"
            >
              <div
                className={`relative bg-gradient-to-r ${config.gradient} rounded-2xl p-4 shadow-2xl min-w-[280px] max-w-[340px]`}
              >
                {/* Partículas de celebración para eventos importantes */}
                {(event.type === 'level_up' || event.type === 'achievement_unlocked') && (
                  <Confetti />
                )}

                <button
                  onClick={() => removeToast(id)}
                  className="absolute top-2 right-2 p-1 hover:bg-white/20 rounded-full"
                >
                  <X className="w-4 h-4 text-white/70" />
                </button>

                <div className="flex items-center gap-4">
                  {/* Icono animado */}
                  <motion.div
                    animate={{
                      scale: [1, 1.2, 1],
                      rotate: [0, 10, -10, 0],
                    }}
                    transition={{
                      duration: 0.5,
                      repeat: 2,
                    }}
                    className="flex-shrink-0"
                  >
                    {config.icon}
                  </motion.div>

                  {/* Contenido */}
                  <div>
                    <h3 className="text-white font-bold">{config.title}</h3>
                    <p className="text-white/80 text-sm">{config.message}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};

// ============================================================================
// COMPONENTE DE CONFETTI
// ============================================================================

const Confetti: React.FC = () => {
  const particles = Array.from({ length: 20 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    delay: Math.random() * 0.5,
    duration: 1 + Math.random() * 0.5,
    size: 4 + Math.random() * 6,
    color: ['#fbbf24', '#f472b6', '#60a5fa', '#34d399', '#a78bfa'][Math.floor(Math.random() * 5)],
  }));

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none rounded-2xl">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          initial={{
            x: `${p.x}%`,
            y: '50%',
            opacity: 1,
            scale: 1,
          }}
          animate={{
            y: ['-20%', '120%'],
            opacity: [1, 1, 0],
            rotate: [0, 360],
            scale: [1, 0.5],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            ease: 'easeOut',
          }}
          style={{
            position: 'absolute',
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            borderRadius: Math.random() > 0.5 ? '50%' : '0',
          }}
        />
      ))}
    </div>
  );
};

export default CelebrationToast;
