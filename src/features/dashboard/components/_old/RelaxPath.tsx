import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { FloatingElements } from '../../../explore/components/FloatingElements';
import { useNavigate } from 'react-router-dom';

const relaxOptions = [
  {
    id: 'diary',
    icon: '📔',
    title: 'Diario emocional',
    description: 'Registra cómo te sientes y reflexiona sobre tu día.',
    route: '/relax/diary',
    color: 'from-pink-100 via-pink-50 to-white',
  },
  {
    id: 'game',
    icon: '🎮',
    title: 'Juego',
    description: 'Juega y relájate con actividades divertidas.',
    route: '/relax/game',
    color: 'from-blue-100 via-blue-50 to-white',
  },
  {
    id: 'post',
    icon: '📝',
    title: 'Make a Post',
    description: 'Comparte tus pensamientos o logros con la comunidad.',
    route: '/relax/post',
    color: 'from-yellow-100 via-yellow-50 to-white',
  },
  {
    id: 'goals',
    icon: '🎯',
    title: 'Goals',
    description: 'Define y revisa tus metas personales.',
    route: '/relax/goals',
    color: 'from-green-100 via-green-50 to-white',
  },
];

export const RelaxPath: React.FC = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-sage-50 to-blue-50 relative pb-20">
      <FloatingElements />
      <div className="relative z-10 container mx-auto px-4 py-8">
        {/* Botón Volver */}
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => navigate('/mi-casa')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Volver</span>
        </motion.button>

        <h2 className="text-3xl font-bold text-center mb-8 text-gray-800">Momento de Relax</h2>
        <p className="text-center text-gray-600 mb-10">Elige una opción para desconectar y recargar energías</p>
        <div className="flex flex-col items-center gap-10">
          {relaxOptions.map((option, idx) => (
            <motion.div
              key={option.id}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.15 }}
              whileHover={{ scale: 1.05, y: -5 }}
              className={`w-full max-w-md bg-gradient-to-r ${option.color} rounded-2xl shadow-xl border-2 border-white/50 p-6 flex items-center cursor-pointer relative`}
              onClick={() => navigate(option.route)}
              style={{ left: `${idx % 2 === 0 ? 0 : 40}px` }}
            >
              <span className="text-5xl mr-6 drop-shadow-lg">{option.icon}</span>
              <div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">{option.title}</h3>
                <p className="text-gray-700 text-sm mb-1">{option.description}</p>
                <span className="text-primary-600 font-semibold">Ir →</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};
