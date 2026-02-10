import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { EMOTIONAL_OPTIONS, EmotionalState } from '../../../shared/types/emotions';

interface MoodModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (state: EmotionalState) => void;
}

export const MoodModal: React.FC<MoodModalProps> = ({ isOpen, onClose, onSelect }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-md relative flex flex-col items-center"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          >
            <button
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-2xl"
              onClick={onClose}
              aria-label="Cerrar"
            >
              ×
            </button>
            <h2 className="text-2xl font-bold text-primary-700 mb-2 text-center">¿Cómo te sientes hoy?</h2>
            <p className="text-gray-500 mb-6 text-center">Selecciona tu estado de ánimo para que podamos recomendarte la mejor ruta de tareas.</p>
            <div className="grid grid-cols-2 gap-4 w-full">
              {EMOTIONAL_OPTIONS.map((option) => (
                <motion.button
                  key={option.state}
                  whileTap={{ scale: 0.95 }}
                  whileHover={{ scale: 1.05 }}
                  onClick={() => onSelect(option.state)}
                  className={`flex flex-col items-center p-4 rounded-2xl shadow-md border-2 border-transparent transition-all hover:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-300 bg-gradient-to-br from-white to-gray-50 hover:from-primary-50`}
                  style={{ minHeight: 140 }}
                >
                  <span className="text-4xl mb-2 animate-bounce-slow drop-shadow-mood-emoji">{option.icon}</span>
                  <span className="font-semibold text-primary-700 text-lg mb-1">{option.title}</span>
                  <span className="text-xs text-gray-500 text-center">{option.subtitle}</span>
                </motion.button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default MoodModal;
