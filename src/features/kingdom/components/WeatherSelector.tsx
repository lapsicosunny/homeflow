/**
 * WeatherSelector - Selector de Clima del Reino
 *
 * Permite al usuario indicar cómo se siente expresándolo
 * como el "clima" de su reino interior.
 */

import React from 'react';
import { motion } from 'framer-motion';
import { Cloud } from 'lucide-react';

import { KINGDOM_WEATHER, type KingdomWeather } from '../types';

interface WeatherSelectorProps {
  currentWeather: KingdomWeather;
  onWeatherChange: (weather: KingdomWeather) => void;
}

const WEATHER_ORDER: KingdomWeather[] = ['storm', 'cloudy', 'foggy', 'sunny', 'radiant'];

export const WeatherSelector: React.FC<WeatherSelectorProps> = ({
  currentWeather,
  onWeatherChange,
}) => {
  const currentState = KINGDOM_WEATHER[currentWeather];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 border border-white/10"
    >
      {/* Pregunta */}
      <div className="flex items-center gap-2 mb-3">
        <Cloud className="w-4 h-4 text-white/60" />
        <p className="text-white/80 text-sm font-medium">
          ¿Cómo está el clima en tu reino?
        </p>
      </div>

      {/* Opciones de clima */}
      <div className="flex justify-between gap-2">
        {WEATHER_ORDER.map((weather) => {
          const state = KINGDOM_WEATHER[weather];
          const isSelected = weather === currentWeather;

          return (
            <motion.button
              key={weather}
              onClick={() => onWeatherChange(weather)}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              className={`
                flex-1 flex flex-col items-center gap-1 py-2 px-1 rounded-xl
                transition-all duration-200
                ${
                  isSelected
                    ? 'bg-white/20 shadow-lg'
                    : 'hover:bg-white/10'
                }
              `}
            >
              <motion.span
                className="text-2xl"
                animate={isSelected ? { scale: [1, 1.2, 1] } : {}}
                transition={{ duration: 0.3 }}
              >
                {state.emoji}
              </motion.span>
              <span
                className={`text-xs ${
                  isSelected ? 'text-white font-medium' : 'text-white/50'
                }`}
              >
                {state.label}
              </span>
            </motion.button>
          );
        })}
      </div>

      {/* Descripción del clima actual */}
      <motion.p
        key={currentWeather}
        initial={{ opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center text-white/60 text-xs mt-3 italic"
      >
        {currentState.description}
      </motion.p>
    </motion.div>
  );
};

export default WeatherSelector;
