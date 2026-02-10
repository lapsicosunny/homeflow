import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, X } from 'lucide-react';
import { TippEmergencyCard } from './TippEmergencyCard';

export const TippEmergencyButton = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Botón Flotante Rojo */}
      <motion.button
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-40 bg-red-500 text-white p-4 rounded-full shadow-2xl flex items-center gap-2"
        aria-label="Abrir kit de emergencia emocional TIPP"
      >
        <AlertCircle className="w-6 h-6" />
        <span className="font-bold text-sm pr-1">SOS</span>
      </motion.button>

      {/* Modal de Emergencia */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
            <motion.div 
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              className="w-full max-w-md relative"
            >
              <button 
                onClick={() => setIsOpen(false)}
                className="absolute -top-12 right-0 text-white flex items-center gap-2 text-sm font-medium"
                aria-label="Cerrar emergencia"
              >
                Cerrar <X className="w-5 h-5" />
              </button>
              
              {/* Aquí reusamos la tarjeta TippEmergencyCard que hicimos antes */}
              <TippEmergencyCard />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};