/**
 * StoryBookDashboard - Dashboard estilo Libro Ilustrado
 *
 * Un mapa del reino con tarjetas ilustradas tipo cuento.
 * Las ilustraciones se cargan desde assets (creadas en Canva).
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Scroll,
  Sparkles,
  Lock,
  Flame,
  Zap,
  ChevronRight,
  X,
} from 'lucide-react';

import {
  KINGDOM_PLACES,
  GUARDIAN_RANKS,
  KINGDOM_WEATHER,
  type KingdomPlace,
  type GuardianRank,
  type KingdomWeather,
} from '../types';

import { GamificationService } from '../../gamification';
import { CelebrationToast } from '../../gamification/components/CelebrationToast';
import { QuestPanel } from '../components/QuestPanel';

// ============================================================================
// ILUSTRACIONES
// ============================================================================

const PLACE_ILLUSTRATIONS: Record<string, string> = {
  detective_tower: '/illustrations/torre-detective.png',
  alchemist_lab: '/illustrations/laboratorio-alquimista.png',
  calm_oasis: '/illustrations/oasis-calma.png',
  brave_mountain: '/illustrations/montana-valientes.png',
  inventor_workshop: '/illustrations/taller-inventor.png',
  experiment_garden: '/illustrations/jardin-experimentos.png',
  heart_sanctuary: '/illustrations/santuario-corazon.png',
  pattern_hall: '/illustrations/sala-patrones.png',
  task_village: '/illustrations/aldea-tareas.png',
  micro_portal: '/illustrations/portal-momentos.png',
};

const SKY_BACKGROUNDS: Record<KingdomWeather, string> = {
  storm: '/illustrations/cielo-tormenta.png',
  cloudy: '/illustrations/cielo-nublado.png',
  foggy: '/illustrations/cielo-bruma.png',
  sunny: '/illustrations/cielo-soleado.png',
  radiant: '/illustrations/cielo-radiante.png',
};

// ============================================================================
// COMPONENTES
// ============================================================================

// Header del Guardián
const GuardianHeader: React.FC<{
  rank: GuardianRank;
  energy: number;
  streak: number;
  progress: number;
}> = ({ rank, energy, streak, progress }) => (
  <motion.div
    initial={{ opacity: 0, y: -20 }}
    animate={{ opacity: 1, y: 0 }}
    className="bg-white/90 backdrop-blur-md rounded-2xl shadow-lg p-4 mb-4"
  >
    <div className="flex items-center gap-4">
      {/* Emblema */}
      <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${rank.gradient} flex items-center justify-center shadow-md`}>
        <span className="text-3xl">{rank.emoji}</span>
      </div>

      {/* Info */}
      <div className="flex-1">
        <h2 className="text-amber-900 font-bold text-lg">{rank.title}</h2>
        <div className="flex items-center gap-4 mt-1">
          <span className="flex items-center gap-1 text-amber-600 text-sm">
            <Zap className="w-4 h-4" />
            <span className="font-bold">{energy}</span>
          </span>
          {streak > 0 && (
            <span className="flex items-center gap-1 text-orange-500 text-sm">
              <Flame className="w-4 h-4" />
              <span className="font-bold">{streak} días</span>
            </span>
          )}
        </div>
      </div>

      {/* Progreso circular */}
      <div className="relative w-12 h-12">
        <svg className="w-12 h-12 transform -rotate-90">
          <circle cx="24" cy="24" r="20" fill="none" stroke="#fef3c7" strokeWidth="4" />
          <circle
            cx="24" cy="24" r="20" fill="none" stroke="#f59e0b" strokeWidth="4"
            strokeDasharray={`${progress * 1.26} 126`}
            strokeLinecap="round"
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-amber-700">
          {Math.round(progress)}%
        </span>
      </div>
    </div>
  </motion.div>
);

// Selector de clima
const WeatherSelector: React.FC<{
  current: KingdomWeather;
  onChange: (w: KingdomWeather) => void;
}> = ({ current, onChange }) => {
  const weathers: KingdomWeather[] = ['storm', 'cloudy', 'foggy', 'sunny', 'radiant'];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 mb-6 shadow-md"
    >
      <p className="text-center text-amber-800 text-sm mb-3 font-medium">
        ¿Cómo está el cielo de tu reino hoy?
      </p>
      <div className="flex justify-between">
        {weathers.map((w) => {
          const state = KINGDOM_WEATHER[w];
          const isSelected = w === current;
          return (
            <motion.button
              key={w}
              onClick={() => onChange(w)}
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.95 }}
              className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${
                isSelected ? 'bg-amber-100 shadow-inner ring-2 ring-amber-300' : 'hover:bg-amber-50'
              }`}
            >
              <span className="text-2xl">{state.emoji}</span>
              <span className={`text-xs ${isSelected ? 'text-amber-800 font-bold' : 'text-amber-600/70'}`}>
                {state.label}
              </span>
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
};

// Tarjeta de lugar - Estilo FlipCard CUADRADA con ilustraciones de Canva
const PlaceCard: React.FC<{
  place: KingdomPlace;
  index: number;
  isUnlocked: boolean;
  userEnergy: number;
  onClick: () => void;
}> = ({ place, index, isUnlocked, userEnergy, onClick }) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const navigate = useNavigate();
  const illustrationUrl = PLACE_ILLUSTRATIONS[place.id];

  const handleClick = () => {
    if (!isUnlocked) {
      onClick();
      return;
    }
    if (isFlipped) {
      navigate(place.route);
    } else {
      setIsFlipped(true);
    }
  };

  // Colores pastel para las tarjetas
  const cardColors: Record<string, string> = {
    detective_tower: 'from-indigo-200 to-indigo-100',
    alchemist_lab: 'from-violet-200 to-violet-100',
    calm_oasis: 'from-cyan-200 to-cyan-100',
    brave_mountain: 'from-orange-200 to-orange-100',
    inventor_workshop: 'from-amber-200 to-amber-100',
    experiment_garden: 'from-lime-200 to-lime-100',
    heart_sanctuary: 'from-pink-200 to-pink-100',
    pattern_hall: 'from-slate-200 to-slate-100',
    task_village: 'from-emerald-200 to-emerald-100',
    micro_portal: 'from-yellow-200 to-yellow-100',
  };

  const cardColor = cardColors[place.id] || 'from-gray-200 to-gray-100';

  return (
    <motion.div
      initial={{ opacity: 0, y: 50, rotateY: -30 }}
      animate={{ opacity: 1, y: 0, rotateY: 0 }}
      transition={{
        delay: index * 0.08,
        type: "spring",
        stiffness: 100,
        damping: 15
      }}
      whileHover={isUnlocked ? {
        scale: 1.05,
        y: -8,
        rotateZ: isFlipped ? 0 : 2,
        transition: { duration: 0.2 }
      } : {}}
      whileTap={isUnlocked ? { scale: 0.98 } : {}}
      onClick={handleClick}
      className={`cursor-pointer ${!isUnlocked ? 'opacity-60 grayscale' : ''}`}
      style={{
        perspective: "1000px",
        aspectRatio: "1 / 1",
      }}
    >
      <motion.div
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{
          duration: 0.6,
          type: "spring",
          stiffness: 100,
          damping: 15
        }}
        style={{
          width: "100%",
          height: "100%",
          position: "relative",
          transformStyle: "preserve-3d",
        }}
      >
        {/* FRENTE de la card - CON ILUSTRACIÓN DE CANVA */}
        <div
          style={{
            position: "absolute",
            width: "100%",
            height: "100%",
            backfaceVisibility: "hidden",
          }}
          className={`bg-gradient-to-br ${cardColor} rounded-2xl shadow-lg border-2 border-white/50
                     flex flex-col items-center justify-center relative overflow-hidden`}
        >
          {/* Candado si está bloqueado */}
          {!isUnlocked && (
            <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center z-10 rounded-2xl backdrop-blur-sm">
              <Lock className="w-10 h-10 text-white mb-2" />
              <p className="text-white font-bold text-lg">{place.unlockEnergy}⚡</p>
            </div>
          )}

          {/* ILUSTRACIÓN DE CANVA como fondo/imagen principal */}
          <motion.div
            className="absolute inset-0 flex items-center justify-center p-3"
            animate={{
              scale: [1, 1.03, 1],
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          >
            <img
              src={illustrationUrl}
              alt={place.name}
              onLoad={() => setImageLoaded(true)}
              className={`w-full h-full object-contain drop-shadow-lg transition-opacity duration-500 ${
                imageLoaded ? 'opacity-100' : 'opacity-0'
              }`}
            />
            {/* Fallback emoji mientras carga */}
            {!imageLoaded && (
              <div className="absolute inset-0 flex items-center justify-center">
                <motion.span
                  className="text-6xl drop-shadow-md"
                  animate={{ scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }}
                  transition={{ duration: 3, repeat: Infinity }}
                >
                  {place.emoji}
                </motion.span>
              </div>
            )}
          </motion.div>

          {/* Overlay con título en la parte inferior */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 via-black/40 to-transparent p-3 pt-8">
            <h3 className="text-white font-bold text-center text-sm drop-shadow-lg">
              {place.name}
            </h3>
          </div>

          {/* Indicador de voltear */}
          {isUnlocked && (
            <motion.div
              className="absolute top-2 right-2 bg-white/80 backdrop-blur-sm rounded-full px-2 py-1 flex items-center gap-1"
              animate={{ opacity: [0.6, 1, 0.6] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <span className="text-xs">👆</span>
            </motion.div>
          )}
        </div>

        {/* DORSO de la card */}
        <div
          style={{
            position: "absolute",
            width: "100%",
            height: "100%",
            backfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
          }}
          className="bg-white rounded-2xl p-4 shadow-xl border-2 border-amber-200
                     flex flex-col items-center justify-between"
        >
          {/* Emoji y personaje guía */}
          <div className="flex items-center gap-2 mb-2">
            <span className="text-3xl">{place.emoji}</span>
            {place.character && (
              <motion.span
                className="text-2xl"
                animate={{ y: [0, -3, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                {place.character.emoji}
              </motion.span>
            )}
          </div>

          {/* Nombre y descripción */}
          <div className="flex-1 flex flex-col items-center justify-center">
            <h3 className="text-lg font-bold text-gray-800 text-center mb-2">
              {place.name}
            </h3>
            <p className="text-xs text-gray-600 text-center leading-snug line-clamp-3">
              {place.description}
            </p>
          </div>

          {/* Frase del personaje si existe */}
          {place.character?.catchphrase && (
            <p className="text-xs text-amber-700 italic text-center mb-2 line-clamp-2">
              "{place.character.catchphrase}"
            </p>
          )}

          {/* Botón de acción */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`bg-gradient-to-r ${place.gradient}
                       text-white text-sm font-bold py-2 px-6 rounded-xl
                       shadow-lg hover:shadow-xl transition-shadow w-full`}
            onClick={(e) => {
              e.stopPropagation();
              navigate(place.route);
            }}
          >
            Explorar →
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
};

// ============================================================================
// DASHBOARD PRINCIPAL
// ============================================================================

export const StoryBookDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [state, setState] = useState({
    totalEnergy: 0,
    currentRank: GUARDIAN_RANKS[0],
    progressToNextRank: 0,
    currentStreak: 0,
    weather: 'foggy' as KingdomWeather,
  });
  const [showQuests, setShowQuests] = useState(false);
  const [selectedPlace, setSelectedPlace] = useState<KingdomPlace | null>(null);

  useEffect(() => {
    loadState();
  }, []);

  const loadState = async () => {
    const gamState = await GamificationService.getState();
    const currentRank = GUARDIAN_RANKS.find(
      (r) => gamState.totalEnergy >= r.minEnergy && gamState.totalEnergy <= r.maxEnergy
    ) || GUARDIAN_RANKS[0];

    const nextRank = GUARDIAN_RANKS[GUARDIAN_RANKS.indexOf(currentRank) + 1];
    let progressToNextRank = 100;
    if (nextRank) {
      const energyInRank = gamState.totalEnergy - currentRank.minEnergy;
      const energyForNextRank = nextRank.minEnergy - currentRank.minEnergy;
      progressToNextRank = Math.min((energyInRank / energyForNextRank) * 100, 100);
    }

    setState({
      totalEnergy: gamState.totalEnergy,
      currentRank,
      progressToNextRank,
      currentStreak: gamState.streak.currentStreak,
      weather: 'foggy',
    });
  };

  const isPlaceUnlocked = (place: KingdomPlace) => {
    return !place.unlockEnergy || state.totalEnergy >= place.unlockEnergy;
  };

  const handlePlaceClick = (place: KingdomPlace) => {
    if (!isPlaceUnlocked(place)) {
      setSelectedPlace(place);
    }
  };

  const weatherState = KINGDOM_WEATHER[state.weather];

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Fondo con imagen de cielo */}
      <div className="fixed inset-0">
        <img
          src={SKY_BACKGROUNDS[state.weather]}
          alt="Cielo"
          className="w-full h-full object-cover transition-all duration-1000"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-amber-50/90" />
      </div>

      {/* Celebraciones */}
      <CelebrationToast position="top" />

      {/* Contenido */}
      <div className="relative z-10 px-4 pt-6 pb-32">
        {/* Header del Guardián */}
        <GuardianHeader
          rank={state.currentRank}
          energy={state.totalEnergy}
          streak={state.currentStreak}
          progress={state.progressToNextRank}
        />

        {/* Selector de clima */}
        <WeatherSelector
          current={state.weather}
          onChange={(w) => setState((s) => ({ ...s, weather: w }))}
        />

        {/* Título */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center mb-6"
        >
          <h1 className="text-2xl font-bold text-amber-900 mb-1">El Reino Interior</h1>
          <p className="text-amber-700 text-sm">Toca un lugar para explorarlo</p>
        </motion.div>

        {/* Grid de lugares */}
        <div className="grid grid-cols-2 gap-4">
          {KINGDOM_PLACES.map((place, index) => (
            <PlaceCard
              key={place.id}
              place={place}
              index={index}
              isUnlocked={isPlaceUnlocked(place)}
              userEnergy={state.totalEnergy}
              onClick={() => handlePlaceClick(place)}
            />
          ))}
        </div>
      </div>

      {/* Botón de misiones */}
      <motion.button
        onClick={() => setShowQuests(true)}
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        className="fixed bottom-24 right-4 w-14 h-14 bg-amber-500 text-white rounded-full shadow-lg flex items-center justify-center z-40"
      >
        <Scroll className="w-6 h-6" />
        <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
          3
        </span>
      </motion.button>

      {/* Panel de misiones */}
      <AnimatePresence>
        {showQuests && <QuestPanel onClose={() => setShowQuests(false)} />}
      </AnimatePresence>

      {/* Modal de lugar bloqueado */}
      <AnimatePresence>
        {selectedPlace && !isPlaceUnlocked(selectedPlace) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
            onClick={() => setSelectedPlace(null)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setSelectedPlace(null)}
                className="absolute top-4 right-4 p-1 hover:bg-gray-100 rounded-full"
              >
                <X className="w-5 h-5 text-gray-400" />
              </button>

              <div className="text-center">
                <span className="text-5xl mb-4 block">{selectedPlace.emoji}</span>
                <h3 className="text-xl font-bold text-gray-800 mb-2">{selectedPlace.name}</h3>
                <p className="text-gray-600 text-sm mb-4 italic">"{selectedPlace.lore}"</p>

                <div className="bg-amber-50 rounded-xl p-4 mb-4">
                  <p className="text-amber-800 font-medium mb-2 flex items-center justify-center gap-2">
                    <Lock className="w-4 h-4" />
                    Necesitas {selectedPlace.unlockEnergy}⚡
                  </p>
                  <div className="h-3 bg-amber-200 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(state.totalEnergy / (selectedPlace.unlockEnergy || 1)) * 100}%` }}
                      className="h-full bg-amber-500 rounded-full"
                    />
                  </div>
                  <p className="text-amber-600 text-sm mt-2">
                    {state.totalEnergy} / {selectedPlace.unlockEnergy}⚡
                  </p>
                </div>

                <button
                  onClick={() => setSelectedPlace(null)}
                  className="w-full py-3 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors"
                >
                  Seguir explorando
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default StoryBookDashboard;
