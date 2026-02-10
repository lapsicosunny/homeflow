/**
 * PlaceCard - Tarjeta de Lugar del Reino
 *
 * Representa un lugar del reino como un destino interactivo
 * con estilo de mapa ilustrado.
 */

import React from 'react';
import { motion } from 'framer-motion';
import { Lock, Info, Sparkles } from 'lucide-react';

import type { KingdomPlace } from '../types';

interface PlaceCardProps {
  place: KingdomPlace;
  index: number;
  isUnlocked: boolean;
  userEnergy: number;
  onClick: () => void;
  onInfoClick: () => void;
}

export const PlaceCard: React.FC<PlaceCardProps> = ({
  place,
  index,
  isUnlocked,
  userEnergy,
  onClick,
  onInfoClick,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: index * 0.05 }}
      className="relative"
    >
      <motion.button
        onClick={onClick}
        whileHover={isUnlocked ? { scale: 1.03, y: -2 } : {}}
        whileTap={isUnlocked ? { scale: 0.98 } : {}}
        disabled={!isUnlocked}
        className={`
          w-full aspect-square rounded-2xl overflow-hidden
          relative group transition-all duration-300
          ${isUnlocked ? 'cursor-pointer' : 'cursor-not-allowed'}
        `}
      >
        {/* Fondo con gradiente */}
        <div
          className={`
            absolute inset-0 bg-gradient-to-br ${place.gradient}
            ${!isUnlocked ? 'opacity-40 grayscale' : ''}
          `}
        />

        {/* Patrón decorativo sutil */}
        <div className="absolute inset-0 opacity-10">
          <div
            className="w-full h-full"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='20' height='20' viewBox='0 0 20 20' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Ccircle cx='1' cy='1' r='1'/%3E%3C/g%3E%3C/svg%3E")`,
            }}
          />
        </div>

        {/* Contenido */}
        <div className="absolute inset-0 flex flex-col items-center justify-center p-3">
          {/* Emoji del lugar */}
          <motion.span
            className={`text-4xl mb-2 ${!isUnlocked ? 'grayscale opacity-60' : ''}`}
            animate={isUnlocked ? { y: [0, -3, 0] } : {}}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          >
            {place.emoji}
          </motion.span>

          {/* Nombre */}
          <h3 className={`text-white font-bold text-sm text-center leading-tight ${!isUnlocked ? 'opacity-60' : ''}`}>
            {place.name}
          </h3>

          {/* Descripción corta */}
          <p className={`text-white/70 text-xs text-center mt-1 ${!isUnlocked ? 'opacity-50' : ''}`}>
            {place.description}
          </p>
        </div>

        {/* Overlay de bloqueo */}
        {!isUnlocked && place.unlockEnergy && (
          <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center">
            <Lock className="w-6 h-6 text-white/60 mb-1" />
            <p className="text-white/60 text-xs font-medium">
              {place.unlockEnergy}⚡
            </p>
          </div>
        )}

        {/* Efecto de brillo en hover (solo si está desbloqueado) */}
        {isUnlocked && (
          <div className="absolute inset-0 bg-white/0 group-hover:bg-white/10 transition-colors duration-300" />
        )}

        {/* Partículas mágicas si está desbloqueado */}
        {isUnlocked && (
          <div className="absolute top-2 right-2">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
            >
              <Sparkles className="w-4 h-4 text-white/40" />
            </motion.div>
          </div>
        )}
      </motion.button>

      {/* Botón de info */}
      <motion.button
        onClick={(e) => {
          e.stopPropagation();
          onInfoClick();
        }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        className="absolute bottom-2 right-2 p-1.5 bg-black/30 backdrop-blur-sm rounded-full hover:bg-black/50 transition-colors z-10"
      >
        <Info className="w-3.5 h-3.5 text-white/70" />
      </motion.button>

      {/* Indicador de personaje guía */}
      {place.character && isUnlocked && (
        <div className="absolute bottom-2 left-2 bg-black/30 backdrop-blur-sm rounded-full px-2 py-0.5">
          <span className="text-sm">{place.character.emoji}</span>
        </div>
      )}
    </motion.div>
  );
};

export default PlaceCard;
