/**
 * IntroStory - Introducción Narrativa al Reino Interior
 *
 * Una experiencia inmersiva que introduce al usuario al mundo
 * del Reino Interior con animaciones, música y narración visual.
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, VolumeX, ChevronRight, SkipForward } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import { INTRO_STORY, type StoryPage } from '../types';

// ============================================================================
// CONSTANTES
// ============================================================================

const STORAGE_KEY = 'homeflow_intro_seen';

// Partículas flotantes para ambiente mágico
const PARTICLE_COUNT = 20;

// ============================================================================
// COMPONENTES AUXILIARES
// ============================================================================

// Partículas mágicas flotantes
const MagicParticles: React.FC = () => {
  const particles = Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
    id: i,
    size: 2 + Math.random() * 4,
    x: Math.random() * 100,
    y: Math.random() * 100,
    duration: 10 + Math.random() * 20,
    delay: Math.random() * 5,
  }));

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full bg-white/30"
          style={{
            width: p.size,
            height: p.size,
            left: `${p.x}%`,
            top: `${p.y}%`,
          }}
          animate={{
            y: [0, -30, 0],
            x: [0, 10, -10, 0],
            opacity: [0.2, 0.6, 0.2],
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
};

// Estrellas centelleantes
const TwinklingStars: React.FC = () => {
  const stars = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    size: 1 + Math.random() * 2,
    x: Math.random() * 100,
    y: Math.random() * 60, // Solo en la parte superior
    duration: 1 + Math.random() * 2,
    delay: Math.random() * 3,
  }));

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {stars.map((s) => (
        <motion.div
          key={s.id}
          className="absolute rounded-full bg-white"
          style={{
            width: s.size,
            height: s.size,
            left: `${s.x}%`,
            top: `${s.y}%`,
          }}
          animate={{
            opacity: [0.2, 1, 0.2],
            scale: [0.8, 1.2, 0.8],
          }}
          transition={{
            duration: s.duration,
            delay: s.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
};

// Página individual de la historia
const StoryPageComponent: React.FC<{
  page: StoryPage;
  isActive: boolean;
}> = ({ page, isActive }) => {
  const getAnimation = () => {
    switch (page.animation) {
      case 'fade':
        return {
          initial: { opacity: 0 },
          animate: { opacity: 1 },
          exit: { opacity: 0 },
        };
      case 'float':
        return {
          initial: { opacity: 0, y: 30 },
          animate: { opacity: 1, y: 0 },
          exit: { opacity: 0, y: -30 },
        };
      case 'zoom':
        return {
          initial: { opacity: 0, scale: 0.8 },
          animate: { opacity: 1, scale: 1 },
          exit: { opacity: 0, scale: 1.1 },
        };
      case 'slide':
        return {
          initial: { opacity: 0, x: 50 },
          animate: { opacity: 1, x: 0 },
          exit: { opacity: 0, x: -50 },
        };
      default:
        return {
          initial: { opacity: 0 },
          animate: { opacity: 1 },
          exit: { opacity: 0 },
        };
    }
  };

  const animation = getAnimation();

  return (
    <motion.div
      key={page.id}
      initial={animation.initial}
      animate={animation.animate}
      exit={animation.exit}
      transition={{ duration: 1, ease: 'easeInOut' }}
      className="absolute inset-0 flex flex-col items-center justify-center px-8"
    >
      <div className="max-w-md text-center">
        {/* Texto principal */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.8 }}
          className="text-white/90 text-xl md:text-2xl font-light leading-relaxed mb-4"
          style={{ textShadow: '0 2px 10px rgba(0,0,0,0.3)' }}
        >
          {page.text}
        </motion.p>

        {/* Texto enfatizado */}
        {page.emphasis && (
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.8 }}
            className="text-white text-2xl md:text-3xl font-bold leading-relaxed"
            style={{ textShadow: '0 2px 20px rgba(255,255,255,0.3)' }}
          >
            {page.emphasis}
          </motion.p>
        )}
      </div>
    </motion.div>
  );
};

// Indicadores de progreso
const ProgressIndicators: React.FC<{
  total: number;
  current: number;
  onSelect: (index: number) => void;
}> = ({ total, current, onSelect }) => (
  <div className="flex gap-2 justify-center">
    {Array.from({ length: total }, (_, i) => (
      <button
        key={i}
        onClick={() => onSelect(i)}
        className={`h-1.5 rounded-full transition-all duration-300 ${
          i === current
            ? 'w-8 bg-white'
            : i < current
            ? 'w-2 bg-white/60'
            : 'w-2 bg-white/30'
        }`}
      />
    ))}
  </div>
);

// ============================================================================
// COMPONENTE PRINCIPAL
// ============================================================================

export const IntroStory: React.FC = () => {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const page = INTRO_STORY[currentPage];
  const isLastPage = currentPage === INTRO_STORY.length - 1;

  // Auto-avance
  useEffect(() => {
    if (isAutoPlaying && !isLastPage) {
      timerRef.current = setTimeout(() => {
        setCurrentPage((prev) => prev + 1);
      }, page.duration * 1000);
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [currentPage, isAutoPlaying, page.duration, isLastPage]);

  // Audio ambiente (placeholder - sin archivo real por ahora)
  useEffect(() => {
    // Crear un AudioContext para sonido ambiente sutil
    // Por ahora solo preparamos la estructura
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  const handleNext = useCallback(() => {
    if (isLastPage) {
      completeIntro();
    } else {
      setCurrentPage((prev) => prev + 1);
      setIsAutoPlaying(false);
    }
  }, [isLastPage]);

  const handlePrevious = useCallback(() => {
    if (currentPage > 0) {
      setCurrentPage((prev) => prev - 1);
      setIsAutoPlaying(false);
    }
  }, [currentPage]);

  const handleSkip = useCallback(() => {
    completeIntro();
  }, []);

  const completeIntro = () => {
    localStorage.setItem(STORAGE_KEY, 'true');
    navigate('/kingdom', { replace: true });
  };

  const handlePageSelect = (index: number) => {
    setCurrentPage(index);
    setIsAutoPlaying(false);
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
    if (audioRef.current) {
      audioRef.current.muted = !isMuted;
    }
  };

  // Ocultar controles después de inactividad
  useEffect(() => {
    const timer = setTimeout(() => setShowControls(false), 3000);
    return () => clearTimeout(timer);
  }, [showControls]);

  const handleInteraction = () => {
    setShowControls(true);
  };

  return (
    <div
      className="fixed inset-0 overflow-hidden"
      onClick={handleInteraction}
      onTouchStart={handleInteraction}
    >
      {/* Fondo con gradiente animado */}
      <motion.div
        key={page.id}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.5 }}
        className={`absolute inset-0 bg-gradient-to-b ${page.background}`}
      />

      {/* Efectos visuales */}
      <TwinklingStars />
      <MagicParticles />

      {/* Contenido de la página */}
      <AnimatePresence mode="wait">
        <StoryPageComponent key={page.id} page={page} isActive={true} />
      </AnimatePresence>

      {/* Controles superiores */}
      <AnimatePresence>
        {showControls && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center"
          >
            {/* Botón de sonido */}
            <button
              onClick={toggleMute}
              className="p-2 rounded-full bg-white/10 backdrop-blur-sm hover:bg-white/20 transition-colors"
            >
              {isMuted ? (
                <VolumeX className="w-5 h-5 text-white/80" />
              ) : (
                <Volume2 className="w-5 h-5 text-white/80" />
              )}
            </button>

            {/* Botón de saltar */}
            <button
              onClick={handleSkip}
              className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-sm hover:bg-white/20 transition-colors text-white/80 text-sm"
            >
              Saltar
              <SkipForward className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Controles inferiores */}
      <div className="absolute bottom-0 left-0 right-0 p-6 pb-10">
        {/* Indicadores de progreso */}
        <div className="mb-6">
          <ProgressIndicators
            total={INTRO_STORY.length}
            current={currentPage}
            onSelect={handlePageSelect}
          />
        </div>

        {/* Botón de continuar/comenzar */}
        <div className="flex justify-center">
          <motion.button
            onClick={handleNext}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`
              flex items-center gap-2 px-8 py-4 rounded-full font-semibold text-lg
              transition-all shadow-lg
              ${
                isLastPage
                  ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-white shadow-orange-500/30'
                  : 'bg-white/20 backdrop-blur-sm text-white hover:bg-white/30'
              }
            `}
          >
            {isLastPage ? (
              <>
                Comenzar mi aventura
                <motion.span
                  animate={{ x: [0, 5, 0] }}
                  transition={{ repeat: Infinity, duration: 1 }}
                >
                  ✨
                </motion.span>
              </>
            ) : (
              <>
                Continuar
                <ChevronRight className="w-5 h-5" />
              </>
            )}
          </motion.button>
        </div>

        {/* Navegación táctil (swipe hint) */}
        <AnimatePresence>
          {currentPage === 0 && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ delay: 2 }}
              className="text-center text-white/50 text-sm mt-4"
            >
              Toca para avanzar
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* Áreas táctiles para navegación */}
      <div className="absolute inset-0 flex pointer-events-none">
        <button
          onClick={handlePrevious}
          className="w-1/3 h-full pointer-events-auto opacity-0"
          disabled={currentPage === 0}
        />
        <div className="w-1/3" />
        <button
          onClick={handleNext}
          className="w-1/3 h-full pointer-events-auto opacity-0"
        />
      </div>
    </div>
  );
};

// ============================================================================
// HOOK PARA VERIFICAR SI MOSTRAR INTRO
// ============================================================================

export function useIntroSeen(): boolean {
  return localStorage.getItem(STORAGE_KEY) === 'true';
}

export function resetIntro(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export default IntroStory;
