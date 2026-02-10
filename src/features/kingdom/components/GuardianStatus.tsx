/**
 * GuardianStatus - Estado del Guardián del Reino
 *
 * Muestra el rango actual, energía y racha del usuario
 * con estética de pergamino/fantasía.
 */

import React from 'react';
import { motion } from 'framer-motion';
import { Flame, Zap, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import type { GuardianRank } from '../types';

interface GuardianStatusProps {
  rank: GuardianRank;
  energy: number;
  streak: number;
  progress: number;
  energyToNext: number;
}

export const GuardianStatus: React.FC<GuardianStatusProps> = ({
  rank,
  energy,
  streak,
  progress,
  energyToNext,
}) => {
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative"
    >
      {/* Fondo con efecto de pergamino */}
      <div className="relative bg-gradient-to-r from-amber-900/40 via-amber-800/30 to-amber-900/40 backdrop-blur-sm rounded-2xl border border-amber-500/20 overflow-hidden">
        {/* Decoración de esquinas */}
        <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-amber-500/30 rounded-tl-2xl" />
        <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-amber-500/30 rounded-tr-2xl" />
        <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-amber-500/30 rounded-bl-2xl" />
        <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-amber-500/30 rounded-br-2xl" />

        <div className="p-4">
          {/* Fila principal */}
          <div className="flex items-center gap-4">
            {/* Emblema del rango */}
            <motion.div
              whileHover={{ scale: 1.1, rotate: 5 }}
              className={`w-16 h-16 rounded-full bg-gradient-to-br ${rank.gradient} flex items-center justify-center shadow-lg border-2 border-white/20`}
            >
              <span className="text-3xl">{rank.emoji}</span>
            </motion.div>

            {/* Info del guardián */}
            <div className="flex-1">
              <p className="text-amber-200/60 text-xs font-medium uppercase tracking-wider">
                Guardián
              </p>
              <h2 className="text-white font-bold text-lg">{rank.title}</h2>
              <p className="text-white/60 text-xs">{rank.description}</p>
            </div>

            {/* Stats rápidos */}
            <div className="flex flex-col items-end gap-1">
              {/* Energía */}
              <div className="flex items-center gap-1 bg-amber-500/20 px-2 py-1 rounded-full">
                <Zap className="w-4 h-4 text-amber-400" />
                <span className="text-amber-300 font-bold text-sm">{energy}</span>
              </div>

              {/* Racha */}
              {streak > 0 && (
                <div className="flex items-center gap-1 bg-orange-500/20 px-2 py-1 rounded-full">
                  <Flame className="w-4 h-4 text-orange-400" />
                  <span className="text-orange-300 font-bold text-sm">{streak}</span>
                </div>
              )}
            </div>
          </div>

          {/* Barra de progreso */}
          {energyToNext > 0 && (
            <div className="mt-3">
              <div className="flex justify-between items-center text-xs mb-1">
                <span className="text-white/50">Progreso al siguiente rango</span>
                <span className="text-amber-300/80">{energyToNext}⚡ restantes</span>
              </div>
              <div className="h-2 bg-black/30 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                  className={`h-full bg-gradient-to-r ${rank.gradient} rounded-full`}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default GuardianStatus;
