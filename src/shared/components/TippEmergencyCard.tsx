import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Thermometer, Zap, Wind, UserCheck } from 'lucide-react';

const tipps = [
  {
    id: 'T',
    title: 'Temperatura',
    desc: 'Agua fría en la cara o un hielo en las manos.',
    icon: <Thermometer className="text-blue-500" />,
    color: 'bg-blue-50'
  },
  {
    id: 'I',
    title: 'Intensidad',
    desc: 'Salta o corre en el sitio por 60 segundos.',
    icon: <Zap className="text-yellow-500" />,
    color: 'bg-yellow-50'
  },
  {
    id: 'P',
    title: 'Pausa Respiratoria',
    desc: 'Inhala en 4, exhala en 6. Lento.',
    icon: <Wind className="text-green-500" />,
    color: 'bg-green-50'
  },
  {
    id: 'P2',
    title: 'Pares de Músculos',
    desc: 'Tensa y suelta tus hombros con fuerza.',
    icon: <UserCheck className="text-purple-500" />,
    color: 'bg-purple-50'
  }
];

export const TippEmergencyCard: React.FC = () => {
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <div className="bg-white rounded-3xl p-6 shadow-xl border-2 border-red-100">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-2xl text-red-500">🆘</span>
        <h3 className="font-bold text-gray-800">Kit de Emergencia TIPP</h3>
      </div>
      
      <p className="text-sm text-gray-500 mb-6 italic">
        Usa esto cuando tus emociones se sientan fuera de control.
      </p>

      <div className="grid grid-cols-2 gap-3">
        {tipps.map((step) => (
          <motion.button
            key={step.id}
            whileTap={{ scale: 0.95 }}
            onClick={() => setSelected(selected === step.id ? null : step.id)}
            className={`${step.color} p-4 rounded-2xl flex flex-col items-center text-center transition-all border border-transparent hover:border-gray-200`}
            aria-label={`Técnica de ${step.title}`}
          >
            <div className="mb-2">{step.icon}</div>
            <span className="font-bold text-gray-700 text-sm">{step.title}</span>
            
            <AnimatePresence>
              {selected === step.id && (
                <motion.p 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="text-xs text-gray-600 mt-2 font-medium"
                >
                  {step.desc}
                </motion.p>
              )}
            </AnimatePresence>
          </motion.button>
        ))}
      </div>
    </div>
  );
};