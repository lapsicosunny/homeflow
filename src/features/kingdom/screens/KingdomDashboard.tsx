/**
 * KingdomDashboard - El Mapa del Reino Interior
 *
 * Dashboard principal con estética de mapa ilustrado de cuento.
 * Muestra los lugares del reino como destinos interactivos.
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Map,
  Scroll,
  Sparkles,
  ChevronRight,
  Info,
  X,
} from 'lucide-react';

import {
  KINGDOM_PLACES,
  GUARDIAN_RANKS,
  KINGDOM_WEATHER,
  MOOD_TO_WEATHER,
  KINGDOM_CHARACTERS,
  type KingdomPlace,
  type GuardianRank,
  type KingdomWeather,
} from '../types';

import { GamificationService } from '../../gamification';
import { CelebrationToast } from '../../gamification/components/CelebrationToast';

import { WeatherSelector } from '../components/WeatherSelector';
import { PlaceCard } from '../components/PlaceCard';
import { QuestPanel } from '../components/QuestPanel';
import { GuardianStatus } from '../components/GuardianStatus';

// ============================================================================
// TIPOS LOCALES
// ============================================================================

interface DashboardState {
  totalEnergy: number;
  currentRank: GuardianRank;
  progressToNextRank: number;
  energyToNextRank: number;
  currentStreak: number;
  weather: KingdomWeather;
}

// ============================================================================
// COMPONENTE PRINCIPAL
// ============================================================================

export const KingdomDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [state, setState] = useState<DashboardState>({
    totalEnergy: 0,
    currentRank: GUARDIAN_RANKS[0],
    progressToNextRank: 0,
    energyToNextRank: 100,
    currentStreak: 0,
    weather: 'foggy',
  });
  const [selectedPlace, setSelectedPlace] = useState<KingdomPlace | null>(null);
  const [showQuests, setShowQuests] = useState(false);

  // Cargar estado
  useEffect(() => {
    loadState();
  }, []);

  const loadState = async () => {
    const gamState = await GamificationService.getState();

    // Encontrar rango actual
    const currentRank = GUARDIAN_RANKS.find(
      (r) => gamState.totalEnergy >= r.minEnergy && gamState.totalEnergy <= r.maxEnergy
    ) || GUARDIAN_RANKS[0];

    // Calcular progreso al siguiente rango
    const nextRank = GUARDIAN_RANKS[GUARDIAN_RANKS.indexOf(currentRank) + 1];
    let progressToNextRank = 100;
    let energyToNextRank = 0;

    if (nextRank) {
      const energyInRank = gamState.totalEnergy - currentRank.minEnergy;
      const energyForNextRank = nextRank.minEnergy - currentRank.minEnergy;
      progressToNextRank = Math.min((energyInRank / energyForNextRank) * 100, 100);
      energyToNextRank = nextRank.minEnergy - gamState.totalEnergy;
    }

    setState({
      totalEnergy: gamState.totalEnergy,
      currentRank,
      progressToNextRank,
      energyToNextRank,
      currentStreak: gamState.streak.currentStreak,
      weather: 'foggy', // Se actualizará con el selector
    });
  };

  const handleWeatherChange = (weather: KingdomWeather) => {
    setState((prev) => ({ ...prev, weather }));
  };

  const handlePlaceClick = (place: KingdomPlace) => {
    // Verificar si está desbloqueado
    if (place.unlockEnergy && state.totalEnergy < place.unlockEnergy) {
      setSelectedPlace(place);
      return;
    }
    navigate(place.route);
  };

  const handlePlaceInfo = (place: KingdomPlace) => {
    setSelectedPlace(place);
  };

  const isPlaceUnlocked = (place: KingdomPlace): boolean => {
    if (!place.unlockEnergy) return true;
    return state.totalEnergy >= place.unlockEnergy;
  };

  const weatherState = KINGDOM_WEATHER[state.weather];

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-900 via-purple-900 to-slate-900">
      {/* Toasts de celebración */}
      <CelebrationToast position="top" />

      {/* Cielo con clima dinámico */}
      <motion.div
        key={state.weather}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
        className={`absolute inset-0 bg-gradient-to-b ${weatherState.gradient} opacity-30`}
      />

      {/* Estrellas de fondo */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {Array.from({ length: 50 }, (_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-white rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 40}%`,
            }}
            animate={{
              opacity: [0.2, 0.8, 0.2],
              scale: [0.8, 1.2, 0.8],
            }}
            transition={{
              duration: 1 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 3,
            }}
          />
        ))}
      </div>

      {/* Header: Estado del Guardián */}
      <div className="relative z-10 pt-6 px-4">
        <GuardianStatus
          rank={state.currentRank}
          energy={state.totalEnergy}
          streak={state.currentStreak}
          progress={state.progressToNextRank}
          energyToNext={state.energyToNextRank}
        />
      </div>

      {/* Selector de Clima (Estado emocional) */}
      <div className="relative z-10 px-4 mt-4">
        <WeatherSelector
          currentWeather={state.weather}
          onWeatherChange={handleWeatherChange}
        />
      </div>

      {/* Título del Mapa */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="relative z-10 px-4 mt-6 mb-4"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Map className="w-5 h-5 text-amber-400" />
            <h2 className="text-white font-bold text-lg">Lugares del Reino</h2>
          </div>
          <motion.button
            onClick={() => setShowQuests(true)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center gap-1 px-3 py-1.5 bg-amber-500/20 rounded-full text-amber-300 text-sm"
          >
            <Scroll className="w-4 h-4" />
            Misiones
          </motion.button>
        </div>
      </motion.div>

      {/* Mapa de Lugares */}
      <div className="relative z-10 px-4 pb-24">
        <div className="grid grid-cols-2 gap-3">
          {KINGDOM_PLACES.map((place, index) => (
            <PlaceCard
              key={place.id}
              place={place}
              index={index}
              isUnlocked={isPlaceUnlocked(place)}
              userEnergy={state.totalEnergy}
              onClick={() => handlePlaceClick(place)}
              onInfoClick={() => handlePlaceInfo(place)}
            />
          ))}
        </div>
      </div>

      {/* Modal de información del lugar */}
      <AnimatePresence>
        {selectedPlace && (
          <PlaceInfoModal
            place={selectedPlace}
            isUnlocked={isPlaceUnlocked(selectedPlace)}
            userEnergy={state.totalEnergy}
            onClose={() => setSelectedPlace(null)}
            onEnter={() => {
              if (isPlaceUnlocked(selectedPlace)) {
                navigate(selectedPlace.route);
              }
            }}
          />
        )}
      </AnimatePresence>

      {/* Panel de Misiones */}
      <AnimatePresence>
        {showQuests && (
          <QuestPanel onClose={() => setShowQuests(false)} />
        )}
      </AnimatePresence>
    </div>
  );
};

// ============================================================================
// MODAL DE INFORMACIÓN DEL LUGAR
// ============================================================================

interface PlaceInfoModalProps {
  place: KingdomPlace;
  isUnlocked: boolean;
  userEnergy: number;
  onClose: () => void;
  onEnter: () => void;
}

const PlaceInfoModal: React.FC<PlaceInfoModalProps> = ({
  place,
  isUnlocked,
  userEnergy,
  onClose,
  onEnter,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="w-full max-w-lg bg-gradient-to-b from-slate-800 to-slate-900 rounded-t-3xl p-6 pb-10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div
              className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${place.gradient} flex items-center justify-center text-3xl shadow-lg`}
            >
              {place.emoji}
            </div>
            <div>
              <h3 className="text-white font-bold text-xl">{place.name}</h3>
              <p className="text-white/60 text-sm">{place.description}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-white/60" />
          </button>
        </div>

        {/* Lore */}
        <div className="bg-white/5 rounded-2xl p-4 mb-4">
          <p className="text-white/80 text-sm leading-relaxed italic">
            "{place.lore}"
          </p>
        </div>

        {/* Personaje guía */}
        {place.character && (
          <div className="flex items-center gap-3 bg-white/5 rounded-2xl p-4 mb-4">
            <span className="text-3xl">{place.character.emoji}</span>
            <div>
              <p className="text-white font-medium">{place.character.name}</p>
              <p className="text-white/60 text-sm">{place.character.title}</p>
              <p className="text-amber-300/80 text-xs mt-1 italic">
                "{place.character.catchphrase}"
              </p>
            </div>
          </div>
        )}

        {/* Estado de desbloqueo */}
        {!isUnlocked && place.unlockEnergy && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-4 mb-4">
            <div className="flex items-center gap-2 text-red-300 mb-2">
              <Sparkles className="w-4 h-4" />
              <span className="font-medium">Lugar bloqueado</span>
            </div>
            <p className="text-white/70 text-sm">
              Necesitas <span className="text-amber-300 font-bold">{place.unlockEnergy}⚡</span> para desbloquear este lugar.
            </p>
            <div className="mt-2 h-2 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full"
                style={{ width: `${Math.min((userEnergy / place.unlockEnergy) * 100, 100)}%` }}
              />
            </div>
            <p className="text-white/50 text-xs mt-1">
              {userEnergy}/{place.unlockEnergy}⚡ ({Math.round((userEnergy / place.unlockEnergy) * 100)}%)
            </p>
          </div>
        )}

        {/* Botón de entrar */}
        <motion.button
          onClick={onEnter}
          disabled={!isUnlocked}
          whileHover={isUnlocked ? { scale: 1.02 } : {}}
          whileTap={isUnlocked ? { scale: 0.98 } : {}}
          className={`
            w-full py-4 rounded-2xl font-semibold text-lg
            flex items-center justify-center gap-2
            transition-all
            ${
              isUnlocked
                ? `bg-gradient-to-r ${place.gradient} text-white shadow-lg`
                : 'bg-white/10 text-white/40 cursor-not-allowed'
            }
          `}
        >
          {isUnlocked ? (
            <>
              Entrar al {place.name}
              <ChevronRight className="w-5 h-5" />
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              Bloqueado
            </>
          )}
        </motion.button>
      </motion.div>
    </motion.div>
  );
};

export default KingdomDashboard;
