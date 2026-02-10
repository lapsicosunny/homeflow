import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Heart, Brain } from 'lucide-react';

export const WelcomeIntro: React.FC = () => {
  const navigate = useNavigate();
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-sage-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-3xl shadow-xl p-8"
        >
          {/* Emoji animado */}
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ 
              type: "spring",
              stiffness: 200,
              damping: 15,
              delay: 0.2 
            }}
            className="text-7xl text-center mb-6"
          >
            👋
          </motion.div>

          {/* Título */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-4xl font-bold text-gray-800 mb-4 text-center"
          >
            Hola, soy HomeFlow
          </motion.h1>

          {/* Descripción principal */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="space-y-4 mb-8"
          >
            <p className="text-lg text-gray-700 text-center leading-relaxed">
              No soy una lista de tareas más.
            </p>
            
            <p className="text-xl text-gray-800 text-center font-medium leading-relaxed">
              Soy tu <span className="text-primary-600 font-bold">gestor de hogar</span> que 
              te acompaña y se adapta a cómo te sientes cada día.
            </p>
          </motion.div>

          {/* Tarjetas de características */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="space-y-3 mb-8"
          >
            <div className="flex items-start gap-4 bg-empathy-50 rounded-xl p-4">
              <div className="flex-shrink-0 mt-1">
                <Heart className="text-empathy-600" size={24} />
              </div>
              <div>
                <h3 className="font-bold text-gray-800 mb-1">
                  Participo activamente
                </h3>
                <p className="text-sm text-gray-600">
                  No te dejo solo/a con una lista interminable. 
                  Estoy aquí en cada paso, adaptándome a tu energía.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 bg-sage-50 rounded-xl p-4">
              <div className="flex-shrink-0 mt-1">
                <Brain className="text-sage-600" size={24} />
              </div>
              <div>
                <h3 className="font-bold text-gray-800 mb-1">
                  Uso terapia cognitivo-conductual (TCC)
                </h3>
                <p className="text-sm text-gray-600">
                  Cada interacción aplica técnicas probadas para 
                  reducir abrumamiento y construir hábitos sostenibles.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 bg-primary-50 rounded-xl p-4">
              <div className="flex-shrink-0 mt-1">
                <Sparkles className="text-primary-600" size={24} />
              </div>
              <div>
                <h3 className="font-bold text-gray-800 mb-1">
                  Diseñado para ADHD
                </h3>
                <p className="text-sm text-gray-600">
                  Menos decisiones, más acción. 
                  Validación emocional antes de pedirte nada.
                </p>
              </div>
            </div>
          </motion.div>
        
        
<motion.button
  onClick={() => navigate('/explore')}
  className="w-full text-gray-600 hover:text-gray-800 text-sm py-2 
           transition-colors duration-200"
>
  ¿Qué puedo hacer con HomeFlow?
</motion.button>

          {/* Mensaje de bienvenida personal */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-gradient-to-br from-primary-500 to-primary-600 text-white rounded-2xl p-6 mb-8 text-center"
          >
            <p className="text-lg font-medium leading-relaxed">
              Juntos vamos a hacer que cuidar tu hogar 
              sea más fácil y mucho menos agobiante.
            </p>
          </motion.div>

          {/* CTA principal */}
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            onClick={() => navigate('/onboarding')}
            className="w-full bg-gradient-to-r from-primary-500 to-primary-600 
                     text-white py-4 rounded-xl font-semibold text-lg
                     hover:shadow-lg hover:scale-[1.02] active:scale-[0.98]
                     transition-all duration-200 mb-3"
          >
            Empecemos a conocernos
          </motion.button>

          {/* Link secundario */}
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            onClick={() => navigate('/learn/what-is-homeflow')}
            className="w-full text-gray-600 hover:text-gray-800 text-sm py-2 
                     transition-colors duration-200"
          >
            ¿Cómo funciona la TCC en HomeFlow?
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
};
