import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check } from 'lucide-react';
import { CelebrationOverlay } from './CelebrationOverlay';

// Importar todas las casitas
import casita1 from '../../../assets/casitas/casita 1.png';
import casita2 from '../../../assets/casitas/casita 2.png';
import casita3 from '../../../assets/casitas/casita 3.png';
import casita4 from '../../../assets/casitas/casita 4.png';
import casita5 from '../../../assets/casitas/casita 5.png';
import casita6 from '../../../assets/casitas/casita 6.png';
import casita7 from '../../../assets/casitas/casita 7.png';

interface HouseAvatarModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectHouse: (houseId: number) => void;
}

interface HouseOption {
  id: number;
  image: string;
  name: string;
  description: string;
}

const houseOptions: HouseOption[] = [
  {
    id: 1,
    image: casita1,
    name: 'Casa Acogedora',
    description: 'Cálida y tradicional, perfecta para sentirse en casa'
  },
  {
    id: 2,
    image: casita2,
    name: 'Casa del Saber',
    description: 'Para los amantes del conocimiento y la lectura'
  },
  {
    id: 3,
    image: casita3,
    name: 'Casa de los Sueños',
    description: 'Mágica y encantadora, llena de posibilidades'
  },
  {
    id: 4,
    image: casita4,
    name: 'Casa Moderna',
    description: 'Elegante y contemporánea, estilo minimalista'
  },
  {
    id: 5,
    image: casita5,
    name: 'Casa del Bosque',
    description: 'Rodeada de naturaleza, perfecta para la paz interior'
  },
  {
    id: 6,
    image: casita6,
    name: 'Casa del Mar',
    description: 'Fresca y serena como la brisa marina'
  },
  {
    id: 7,
    image: casita7,
    name: 'Casa de las Flores',
    description: 'Colorida y alegre, llena de vida'
  }
];

export const HouseAvatarModal: React.FC<HouseAvatarModalProps> = ({
  isOpen,
  onClose,
  onSelectHouse
}) => {
  const [selectedHouse, setSelectedHouse] = useState<number | null>(null);
  const [hoveredHouse, setHoveredHouse] = useState<number | null>(null);
  const [showCelebration, setShowCelebration] = useState(false);
  const [confirmedHouse, setConfirmedHouse] = useState<number | null>(null);

  const handleSelectHouse = (houseId: number) => {
    setSelectedHouse(houseId);
  };

  const handleConfirm = () => {
    if (selectedHouse !== null) {
      setConfirmedHouse(selectedHouse);
      setShowCelebration(true);
    }
  };

  const handleCelebrationComplete = () => {
    setShowCelebration(false);
    if (confirmedHouse !== null) {
      onSelectHouse(confirmedHouse);
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            key="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50"
          />

          {/* Modal */}
          <motion.div
            key="modal"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="w-full max-w-5xl bg-gradient-to-br from-white via-primary-50/30 to-blue-50/30 rounded-3xl shadow-2xl border border-white/50 backdrop-blur-md overflow-hidden max-h-[90vh] flex flex-col">

              {/* Header */}
              <div className="relative bg-gradient-to-r from-primary-100 via-sage-50 to-blue-100 p-6 border-b border-white/30">
                <motion.button
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={onClose}
                  className="absolute top-4 right-4 p-2 hover:bg-white/30 rounded-full transition-colors"
                >
                  <X className="w-6 h-6 text-gray-700" />
                </motion.button>

                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                >
                  <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">
                    🏡 Elige tu Casa
                  </h2>
                  <p className="text-gray-700 text-lg">
                    Esta será tu casa personal en el dashboard de HomeFlow
                  </p>
                </motion.div>
              </div>

              {/* Content - Scrollable */}
              <div className="flex-1 overflow-y-auto p-6">
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {houseOptions.map((house, index) => (
                    <motion.button
                      key={house.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      onClick={() => handleSelectHouse(house.id)}
                      onHoverStart={() => setHoveredHouse(house.id)}
                      onHoverEnd={() => setHoveredHouse(null)}
                      className="relative"
                    >
                      <motion.div
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className={`relative bg-white rounded-2xl p-4 shadow-lg transition-all border-2 ${
                          selectedHouse === house.id
                            ? 'border-primary-500 shadow-primary-200'
                            : 'border-transparent hover:border-primary-200'
                        }`}
                      >
                        {/* Checkmark si está seleccionada */}
                        {selectedHouse === house.id && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="absolute -top-2 -right-2 bg-primary-500 rounded-full p-1 shadow-lg z-10"
                          >
                            <Check className="w-5 h-5 text-white" />
                          </motion.div>
                        )}

                        {/* Imagen de la casa */}
                        <div className="aspect-square flex items-center justify-center mb-3">
                          <motion.img
                            src={house.image}
                            alt={house.name}
                            className="w-full h-full object-contain"
                            animate={{
                              y: hoveredHouse === house.id ? [-2, 2, -2] : [0, -1, 0]
                            }}
                            transition={{
                              duration: 2,
                              repeat: Infinity,
                              ease: 'easeInOut'
                            }}
                          />
                        </div>

                        {/* Info */}
                        <div className="text-center">
                          <h3 className="font-bold text-gray-800 text-sm mb-1">
                            {house.name}
                          </h3>
                          <p className="text-xs text-gray-600 line-clamp-2">
                            {house.description}
                          </p>
                        </div>
                      </motion.div>
                    </motion.button>
                  ))}
                </div>

                {/* Info adicional */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="mt-6 text-center"
                >
                  <p className="text-sm text-gray-600">
                    💡 Puedes cambiar tu casa en cualquier momento desde la configuración
                  </p>
                </motion.div>
              </div>

              {/* Footer - Botón de confirmar */}
              <div className="p-6 bg-white/50 border-t border-gray-200">
                <motion.button
                  onClick={handleConfirm}
                  disabled={selectedHouse === null}
                  whileHover={selectedHouse !== null ? { scale: 1.02 } : {}}
                  whileTap={selectedHouse !== null ? { scale: 0.98 } : {}}
                  className={`w-full py-4 rounded-2xl font-bold text-lg transition-all ${
                    selectedHouse !== null
                      ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-lg hover:shadow-xl'
                      : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  {selectedHouse !== null
                    ? '✨ Confirmar mi casa'
                    : '👆 Selecciona una casa primero'}
                </motion.button>
              </div>
            </div>
          </motion.div>
        </>
      )}

      {/* Celebración después de elegir casa */}
      <CelebrationOverlay
        isVisible={showCelebration}
        onComplete={handleCelebrationComplete}
        message="¡Excelente elección!"
        subMessage={confirmedHouse ? `${houseOptions.find(h => h.id === confirmedHouse)?.name} será tu hogar` : ''}
      />
    </AnimatePresence>
  );
};
