import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../../../shared/store';
import type { EmotionalState } from '../../../shared/types/emotions';

interface EmotionalOption {
  id: EmotionalState;
  emoji: string;
  label: string;
  description: string;
  color: string;
}

const EMOTIONAL_OPTIONS: EmotionalOption[] = [
  {
    id: 'overwhelmed',
    emoji: '😰',
    label: 'Abrumado/a',
    description: 'Todo parece demasiado hoy',
    color: 'from-blue-100 to-blue-200'
  },
  {
    id: 'hardtostart',
    emoji: '😓',
    label: 'Me cuesta empezar',
    description: 'Necesito un empujón',
    color: 'from-purple-100 to-purple-200'
  },
  {
    id: 'tengoalgodeenergia',
    emoji: '⚡',
    label: 'Tengo algo de energía',
    description: 'Puedo hacer algunas cosas',
    color: 'from-amber-100 to-amber-200'
  },
  {
    id: 'good',
    emoji: '😊',
    label: 'Bien',
    description: 'Me siento con ganas',
    color: 'from-green-100 to-green-200'
  }
];

// Mapeo de estados emocionales a rutas
const EMOTION_ROUTES: Record<EmotionalState, string> = {
  overwhelmed: '/route/overwhelmed',
  hardtostart: '/route/hardtostart',
  tengoalgodeenergia: '/route/haveenergy',
  good: '/route/good'
};

export const Welcome: React.FC = () => {
  const navigate = useNavigate();
  const setDailyEmotionalState = useAppStore((s) => s.setDailyEmotionalState);

  const handleSelectEmotion = (emotion: EmotionalState) => {
    // Guardar estado emocional
    setDailyEmotionalState(emotion);

    // Navegar directamente a la ruta correspondiente
    // La ruta se encargará de recolectar más información (barrera, etc.)
    // y DESPUÉS mostrar la validación emocional con la tarea personalizada según TCC
    navigate(EMOTION_ROUTES[emotion]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-sage-50 flex flex-col items-center justify-center p-4">
      <div className="max-w-lg w-full">
        {/* Saludo */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
            className="text-6xl mb-4"
          >
            🏡
          </motion.div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            ¡Bienvenido/a!
          </h1>
          <p className="text-gray-600 text-lg">
            ¿Cómo te sientes hoy?
          </p>
        </motion.div>

        {/* Opciones emocionales */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-3"
        >
          {EMOTIONAL_OPTIONS.map((option, index) => (
            <motion.button
              key={option.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + index * 0.1 }}
              whileHover={{ scale: 1.02, x: 5 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleSelectEmotion(option.id)}
              className={`w-full bg-gradient-to-r ${option.color} rounded-2xl p-5
                        text-left shadow-md hover:shadow-lg transition-all
                        border-2 border-transparent hover:border-primary-300`}
            >
              <div className="flex items-center gap-4">
                <span className="text-4xl">{option.emoji}</span>
                <div>
                  <h3 className="font-bold text-gray-800 text-lg">
                    {option.label}
                  </h3>
                  <p className="text-gray-600 text-sm">
                    {option.description}
                  </p>
                </div>
              </div>
            </motion.button>
          ))}
        </motion.div>

        {/* Mensaje de apoyo */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="text-center text-gray-500 text-sm mt-8"
        >
          No hay respuesta incorrecta. Solo queremos ayudarte mejor.
        </motion.p>
      </div>
    </div>
  );
};

export default Welcome;
