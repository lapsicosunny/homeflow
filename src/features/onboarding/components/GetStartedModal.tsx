import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';

interface GetStartedModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface OptionCard {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  route: string | null;
  isAvailable: boolean;
}

// Ilustración para "Herramientas"
const ToolsIllustration = () => (
  <div className="flex flex-col items-center justify-center w-full h-32">
    <motion.div
      className="relative"
      animate={{ 
        rotate: [0, 360],
        scale: [1, 1.1, 1]
      }}
      transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
    >
      <span className="text-6xl">🔧</span>
      <motion.div
        className="absolute -bottom-2 -left-2"
        animate={{ 
          rotate: [0, -45, 45, 0],
          scale: [0.8, 1.2, 0.8]
        }}
        transition={{ duration: 3, repeat: Infinity }}
      >
        <span className="text-3xl">⚙️</span>
      </motion.div>
    </motion.div>
  </div>
);

// Ilustración para "Comenzar con mi casa"
const HomeIllustration = () => (
  <div className="flex flex-col items-center justify-center w-full h-32">
    <motion. div
      className="relative"
      animate={{ 
        scale: [1, 1.1, 1],
        rotate:  [0, 5, -5, 0]
      }}
      transition={{ duration:  3, repeat: Infinity }}
    >
      <span className="text-6xl">🏡</span>
      <motion. div
        className="absolute -top-2 -right-2"
        animate={{ 
          scale: [0, 1, 0],
          rotate: [0, 180, 360]
        }}
        transition={{ duration: 2.5, repeat: Infinity }}
      >
        <span className="text-3xl">✨</span>
      </motion.div>
    </motion.div>
  </div>
);

// Ilustración para "Zona privada"
const PrivateZoneIllustration = () => (
  <div className="flex flex-col items-center justify-center w-full h-32">
    <motion.div
      className="relative"
      animate={{ 
        scale: [1, 1.15, 1],
        rotate:  [0, -5, 5, 0]
      }}
      transition={{ duration: 3, repeat: Infinity }}
    />
      <span className="text-6xl">🔐</span>
      <motion.div
        className="absolute -bottom-2 -right-2"
        animate={{ 
          scale: [0, 1, 0],
          rotate:  [0, 180, 360]
        }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <span className="text-3xl">🌙</span>
    </motion.div>
  </div>
);

interface OptionCardComponentProps extends OptionCard {
  index: number;
  onClick: () => void;
}

const OptionCardComponent: React.FC<OptionCardComponentProps> = ({
  id,
  title,
  description,
  icon,
  color,
  isAvailable,
  onClick,
  index,
}) => {
  return (
    <motion.button
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y:  0 }}
      transition={{ delay: index * 0.1 }}
      onClick={onClick}
      disabled={!isAvailable}
      className={`w-full relative group ${! isAvailable ? 'cursor-not-allowed' : 'cursor-pointer'}`}
    >
      <motion.div
        whileHover={isAvailable ?  { scale: 1.05 } : {}}
        whileTap={isAvailable ? { scale: 0.95 } : {}}
        className={`bg-gradient-to-br ${color} rounded-2xl p-6 shadow-lg transition-all duration-300 border border-white/50 backdrop-blur-sm overflow-hidden relative
          ${isAvailable 
            ? 'hover:shadow-2xl hover:border-white/80' 
            : 'opacity-50 grayscale hover:shadow-lg'
          }
        `}
      >
        <motion.div
          className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity"
          animate={{ 
            scale: [1, 1.1, 1],
            rotate:  [0, 5, 0]
          }}
          transition={{ duration: 4, repeat: Infinity }}
        />

        <div className="relative z-10">
          <div className="text-5xl mb-4 flex justify-center">
            {icon}
          </div>

          <h3 className="text-xl font-bold text-gray-800 mb-2 group-hover:text-gray-900 transition-colors">
            {title}
          </h3>

          <p className="text-sm text-gray-700 leading-relaxed mb-4">
            {description}
          </p>

          {! isAvailable && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="inline-block px-3 py-1 bg-yellow-200/50 text-yellow-800 text-xs font-semibold rounded-full"
            >
              Próximamente
            </motion.div>
          )}

          {isAvailable && (
            <motion.div
              animate={{ x: [0, 5, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="text-sm font-semibold text-gray-700 group-hover:text-gray-900 transition-colors"
            >
              → Comenzar
            </motion.div>
          )}
        </div>

        {isAvailable && (
          <motion.div
            className="absolute inset-0 rounded-2xl border-2 border-transparent group-hover:border-white/30"
            animate={{ 
              opacity: [0, 1, 0]
            }}
            transition={{ 
              duration: 2,
              repeat: Infinity
            }}
          />
        )}
      </motion.div>
    </motion.button>
  );
};

export const GetStartedModal: React.FC<GetStartedModalProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();

  const options: OptionCard[] = [
    {
      id: 'tools',
      title: 'Herramientas',
      description: 'Accede a todas las herramientas y recursos disponibles',
      icon: '🔧',
      color: 'from-blue-100 via-blue-50 to-white',
      route: null,
      isAvailable: false,
    },
    {
      id: 'home',
      title: 'Comenzar con mi casa',
      description: 'Inicia tu viaje transformando tu espacio personal',
      icon: '🏡',
      color: 'from-green-100 via-green-50 to-white',
      route: '/dashboard',
      isAvailable: true,
    },
    {
      id: 'private-zone',
      title: 'Zona privada',
      description: 'Tu espacio personal para reflexión y crecimiento',
      icon: '🔐',
      color: 'from-purple-100 via-purple-50 to-white',
      route: null,
      isAvailable: false,
    },
  ];

  const handleOptionClick = (option: OptionCard) => {
    if (option.isAvailable && option.route) {
      onClose();
      setTimeout(() => {
        navigate(option.route! );
      }, 300);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            key="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40"
          />

          <motion.div
            key="modal"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale:  0.9, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="w-full max-w-2xl bg-gradient-to-br from-white via-primary-50/30 to-blue-50/30 rounded-3xl shadow-2xl border border-white/50 backdrop-blur-md overflow-hidden">
              <div className="relative bg-gradient-to-r from-primary-100 via-sage-50 to-blue-100 p-8 border-b border-white/30">
                <motion.button
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={onClose}
                  className="absolute top-4 right-4 p-2 hover:bg-white/30 rounded-full transition-colors"
                >
                  <X className="w-6 h-6 text-gray-700" />
                </motion.button>

                <motion.div
                  initial={{ opacity: 0, y:  -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                >
                  <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">
                    ¡Bienvenido a Homeflow!  🌿
                  </h2>
                  <p className="text-gray-700 text-lg">
                    Elige cómo deseas comenzar tu transformación
                  </p>
                </motion.div>
              </div>

              <div className="p-8">
                <div className="grid grid-cols-1 md: grid-cols-3 gap-6">
                  {options.map((option, index) => (
                    <OptionCardComponent
                      key={option.id}
                      {... option}
                      index={index}
                      onClick={() => handleOptionClick(option)}
                    />
                  ))}
                </div>

                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="mt-8 text-center"
                >
                  <p className="text-sm text-gray-600">
                    Puedes cambiar de sección cuando lo necesites desde tu dashboard
                  </p>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default GetStartedModal;