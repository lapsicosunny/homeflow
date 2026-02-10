import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TimeOfDay, Season } from '../../../LandDashboard/utils/timeAndSeason';

interface EnvironmentControlsProps {
  currentPeriod: TimeOfDay;
  currentSeason: Season;
  soundEnabled: boolean;
  onPeriodChange: (period: TimeOfDay) => void;
  onSeasonChange: (season: Season) => void;
  onToggleSound: () => void;
}

const PERIODS: { value: TimeOfDay; label: string; icon: string }[] = [
  { value: 'dawn', label: 'Amanecer', icon: '🌅' },
  { value: 'day', label: 'Día', icon: '☀️' },
  { value: 'sunset', label: 'Atardecer', icon: '🌇' },
  { value: 'night', label: 'Noche', icon: '🌙' }
];

const SEASONS: { value: Season; label: string; icon: string }[] = [
  { value: 'spring', label: 'Primavera', icon: '🌸' },
  { value: 'summer', label: 'Verano', icon: '☀️' },
  { value: 'autumn', label: 'Otoño', icon: '🍂' },
  { value: 'winter', label: 'Invierno', icon: '❄️' },
  { value: 'christmas', label: 'Navidad', icon: '🎄' },
  { value: 'default', label: 'Automático', icon: '🔄' }
];

export const EnvironmentControls: React.FC<EnvironmentControlsProps> = ({
  currentPeriod,
  currentSeason,
  soundEnabled,
  onPeriodChange,
  onSeasonChange,
  onToggleSound
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Botón flotante principal */}
      <motion.button
        className="w-14 h-14 rounded-full shadow-2xl flex items-center justify-center text-2xl"
        style={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          border: '3px solid rgba(255, 255, 255, 0.3)'
        }}
        whileHover={{ scale: 1.1, rotate: 180 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        animate={{
          boxShadow: isOpen
            ? '0 0 30px rgba(102, 126, 234, 0.6)'
            : '0 4px 12px rgba(0, 0, 0, 0.3)'
        }}
      >
        {isOpen ? '✕' : '⚙️'}
      </motion.button>

      {/* Panel expandido */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="absolute bottom-16 right-0 bg-white/95 backdrop-blur-lg rounded-2xl shadow-2xl border border-gray-200 p-4 w-80"
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            transition={{ duration: 0.2 }}
          >
            {/* Título */}
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <span>🎨</span>
              Personalizar Ambiente
            </h3>

            {/* Control de Hora del día */}
            <div className="mb-4">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Hora del día
              </label>
              <div className="grid grid-cols-2 gap-2">
                {PERIODS.map((period) => (
                  <button
                    key={period.value}
                    onClick={() => onPeriodChange(period.value)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                      currentPeriod === period.value
                        ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span>{period.icon}</span>
                      <span>{period.label}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Control de Estación */}
            <div className="mb-4">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Estación
              </label>
              <div className="grid grid-cols-2 gap-2">
                {SEASONS.map((season) => (
                  <button
                    key={season.value}
                    onClick={() => onSeasonChange(season.value)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                      currentSeason === season.value
                        ? 'bg-gradient-to-r from-green-500 to-teal-500 text-white shadow-lg'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span>{season.icon}</span>
                      <span>{season.label}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Control de Sonido */}
            <div className="pt-3 border-t border-gray-200">
              <button
                onClick={onToggleSound}
                className={`w-full px-4 py-3 rounded-lg font-semibold transition-all flex items-center justify-between ${
                  soundEnabled
                    ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-xl">{soundEnabled ? '🔊' : '🔇'}</span>
                  <span>Sonido Ambiental</span>
                </div>
                <div
                  className={`w-12 h-6 rounded-full transition-all relative ${
                    soundEnabled ? 'bg-white/30' : 'bg-gray-300'
                  }`}
                >
                  <div
                    className={`absolute top-0.5 w-5 h-5 rounded-full transition-all ${
                      soundEnabled
                        ? 'right-0.5 bg-white'
                        : 'left-0.5 bg-white'
                    }`}
                  />
                </div>
              </button>
            </div>

            {/* Info adicional */}
            <div className="mt-3 text-xs text-gray-500 text-center">
              Los cambios se aplican instantáneamente
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
