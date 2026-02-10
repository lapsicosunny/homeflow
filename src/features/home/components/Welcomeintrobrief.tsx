import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

export const WelcomeIntroBrief: React.FC = () => {
  const navigate = useNavigate();
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-sage-50 flex items-center justify-center p-4">
      <div className="max-w-xl w-full">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl shadow-xl p-8 text-center"
        >
          {/* Emoji */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ 
              type: "spring",
              stiffness: 200,
              damping: 15,
              delay: 0.1 
            }}
            className="text-7xl mb-6"
          >
            🏠
          </motion.div>

          {/* Título y descripción */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-8"
          >
            <h1 className="text-4xl font-bold text-gray-800 mb-4">
              HomeFlow
            </h1>
            
            <p className="text-xl text-gray-700 mb-3 leading-relaxed">
              Tu gestor de hogar que <span className="font-semibold text-primary-600">participa</span> y 
              te <span className="font-semibold text-primary-600">acompaña</span>
            </p>
            
            <p className="text-base text-gray-600 leading-relaxed">
              Uso terapia cognitivo-conductual para adaptar 
              cada interacción a cómo te sientes
            </p>
          </motion.div>

          {/* Pills de características */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-wrap justify-center gap-2 mb-8"
          >
            <span className="bg-empathy-100 text-empathy-800 px-4 py-2 rounded-full text-sm font-medium">
              💙 Empático
            </span>
            <span className="bg-sage-100 text-sage-800 px-4 py-2 rounded-full text-sm font-medium">
              🧠 Basado en TCC
            </span>
            <span className="bg-primary-100 text-primary-800 px-4 py-2 rounded-full text-sm font-medium">
              ⚡ Para ADHD
            </span>
          </motion.div>

          {/* CTA */}
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            onClick={() => navigate('/onboarding')}
            className="w-full bg-gradient-to-r from-primary-500 to-primary-600 
                     text-white py-4 rounded-xl font-semibold text-lg
                     hover:shadow-lg hover:scale-[1.02] active:scale-[0.98]
                     transition-all duration-200 mb-3"
          >
            Empezar
          </motion.button>

          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            onClick={() => navigate('/learn/what-is-homeflow')}
            className="w-full text-gray-600 hover:text-gray-800 text-sm py-2 
                     transition-colors duration-200"
          >
            ¿Cómo funciona?
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
};
