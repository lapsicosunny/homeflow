import React, { useState } from 'react';
import { motion } from 'framer-motion';

interface FlipCardProps {
  icon: string;
  title: string;
  color: string;
  backContent: {
    illustration: React.ReactNode;
    description: string;
  };
  onHover?: () => void;
  onLeave?: () => void;
  index: number;
}

export const FlipCard: React.FC<FlipCardProps> = ({
  icon,
  title,
  color,
  backContent,
  onHover,
  onLeave,
  index,
}) => {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 50, rotateY: -30 }}
      animate={{ opacity: 1, y: 0, rotateY: 0 }}
      transition={{ 
        delay: index * 0.08,
        type: "spring",
        stiffness: 100,
        damping: 15
      }}
      whileHover={{ 
        scale: 1.05, 
        y: -8,
        rotateZ: isFlipped ? 0 : 2,
        transition: { duration: 0.2 }
      }}
      whileTap={{ scale: 0.98 }}
      onHoverStart={onHover}
      onHoverEnd={onLeave}
      onClick={() => setIsFlipped(!isFlipped)}
      className="cursor-pointer"
      style={{
        perspective: "1000px",
        height: "220px",
      }}
    >
      <motion.div
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ 
          duration: 0.6,
          type: "spring",
          stiffness: 100,
          damping: 15
        }}
        style={{
          width: "100%",
          height: "100%",
          position: "relative",
          transformStyle: "preserve-3d",
        }}
      >
        {/* FRENTE de la card */}
        <div
          style={{
            position: "absolute",
            width: "100%",
            height: "100%",
            backfaceVisibility: "hidden",
          }}
          className={`bg-gradient-to-br ${color} rounded-2xl p-6 shadow-lg border-2 border-white/50 flex flex-col items-center justify-center`}
        >
          <div className="text-6xl mb-4 drop-shadow-md">
            {icon}
          </div>
          <h3 className="text-xl font-bold text-gray-800 text-center">
            {title}
          </h3>
          
          {/* Indicador visual de que puede voltear */}
          <div className="mt-4 text-xs text-gray-600 opacity-60 flex items-center gap-1">
            <span>👆</span>
            <span>Toca para descubrir</span>
          </div>
        </div>

        {/* DORSO de la card */}
        <div
          style={{
            position: "absolute",
            width: "100%",
            height: "100%",
            backfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
          }}
          className="bg-white rounded-2xl p-6 shadow-xl border-2 border-primary-200 flex flex-col items-center justify-center"
        >
          {/* Ilustración/Animación */}
          <div className="flex-1 flex items-center justify-center mb-3">
            {backContent.illustration}
          </div>
          
          {/* Descripción mínima */}
          <p className="text-sm text-gray-700 text-center font-medium leading-snug">
            {backContent.description}
          </p>
          
          {/* Indicador de volver */}
          <div className="mt-3 text-xs text-gray-500 opacity-60">
            Toca de nuevo para volver
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};