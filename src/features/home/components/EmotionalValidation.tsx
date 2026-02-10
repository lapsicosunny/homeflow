import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { EmotionalState } from '../../../shared/types/emotions';
interface Props {
  emotion: EmotionalState;
}

const VALIDATION_MESSAGES: Record<EmotionalState, string> = {
  overwhelmed: "Sé que hoy es difícil. Vamos a hacer algo pequeño juntos.",
  hardtostart: "Que te esta frenando.",
  tengoalgodeenergia: "¡Me alegro! Vamos a aprovechar esa energía.",
  good: "¡Me alegro! Vamos a aprovechar esa energía."
};

const ROUTES: Record<EmotionalState, string> = {
  overwhelmed: '/route/overwhelmed',
  hardtostart: '/route/hardtostart',
  tengoalgodeenergia: '/route/haveenergy',
  good: '/route/good'
};

export const EmotionalValidation: React.FC<Props> = ({ emotion }) => {
  const navigate = useNavigate();
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;

    const duration = 6000; // 6 segundos
    const interval = 100; // Update cada 100ms
    const increment = (100 / duration) * interval;

    const timer = setInterval(() => {
      setProgress(prev => {
        const newProgress = prev + increment;
        
        if (newProgress >= 100) {
          clearInterval(timer);
          // Auto-navegar a la ruta correspondiente
          setTimeout(() => {
            navigate(ROUTES[emotion]);
          }, 200);
          return 100;
        }
        
        return newProgress;
      });
    }, interval);

    return () => clearInterval(timer);
  }, [isPaused, emotion, navigate]);

  const handleContinue = () => {
    navigate(ROUTES[emotion]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-sage-50 flex items-center justify-center p-4">
      <div className="max-w-xl w-full">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-3xl shadow-xl p-8 text-center"
        >
          {/* Emoji según emoción */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ 
              type: "spring",
              stiffness: 200,
              damping: 15 
            }}
            className="text-7xl mb-6"
          >
            {emotion === 'overwhelmed' && '🫂'}
            {emotion === 'hardtostart' && '💤'}
            {emotion === 'tengoalgodeenergia' && '⚡'}
            {emotion === 'good' && '✨'}
          </motion.div>

          {/* Mensaje de validación */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-2xl text-gray-800 font-medium mb-8 leading-relaxed"
          >
            {VALIDATION_MESSAGES[emotion]}
          </motion.p>

          {/* Barra de progreso sutil */}
          <div className="w-full bg-gray-100 rounded-full h-1.5 mb-6 overflow-hidden">
            <motion.div
              className="h-full bg-primary-400 rounded-full"
              style={{ width: `${progress}%` }}
              transition={{ duration: 0.1 }}
            />
          </div>

          {/* Escape discreto */}
          <AnimatePresence>
            {!isPaused && (
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ delay: 1 }}
                onClick={() => setIsPaused(true)}
                className="text-sm text-gray-400 hover:text-gray-600 transition-colors duration-200 py-2"
              >
                Espera, necesito un momento
              </motion.button>
            )}
          </AnimatePresence>

          {/* Botón de continuar (solo aparece si pausan) */}
          <AnimatePresence>
            {isPaused && (
              <motion.button
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                onClick={handleContinue}
                className="w-full bg-gradient-to-r from-primary-500 to-primary-600 
                         text-white py-4 rounded-xl font-semibold text-lg
                         hover:shadow-lg hover:scale-[1.02] active:scale-[0.98]
                         transition-all duration-200"
              >
                Continuar
              </motion.button>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
};
