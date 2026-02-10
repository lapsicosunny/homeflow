/**
 * CelebrationOverlay Component
 * Animación de celebración con confetti después de elegir casa
 */

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface CelebrationOverlayProps {
  isVisible: boolean;
  onComplete?: () => void;
  message?: string;
  subMessage?: string;
}

interface Confetti {
  id: number;
  x: number;
  color: string;
  delay: number;
  rotation: number;
  size: number;
}

const CONFETTI_COLORS = [
  '#FF6B6B', '#4ECDC4', '#FFE66D', '#95E1D3',
  '#F38181', '#AA96DA', '#FCBAD3', '#A8D8EA',
  '#FFD93D', '#6BCB77', '#4D96FF', '#FF6B6B'
];

export const CelebrationOverlay: React.FC<CelebrationOverlayProps> = ({
  isVisible,
  onComplete,
  message = '¡Excelente elección!',
  subMessage = 'Tu casa está lista para ti'
}) => {
  const [confetti, setConfetti] = useState<Confetti[]>([]);

  useEffect(() => {
    if (isVisible) {
      // Generar confetti
      const newConfetti: Confetti[] = Array.from({ length: 50 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        delay: Math.random() * 0.5,
        rotation: Math.random() * 360,
        size: Math.random() * 10 + 5
      }));
      setConfetti(newConfetti);

      // Auto cerrar después de la animación
      const timer = setTimeout(() => {
        onComplete?.();
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [isVisible, onComplete]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={styles.overlay}
        >
          {/* Confetti */}
          {confetti.map((piece) => (
            <motion.div
              key={piece.id}
              style={{
                ...styles.confetti,
                left: `${piece.x}%`,
                backgroundColor: piece.color,
                width: piece.size,
                height: piece.size * 0.4,
              }}
              initial={{
                y: -20,
                rotate: 0,
                opacity: 1
              }}
              animate={{
                y: '100vh',
                rotate: piece.rotation + 720,
                opacity: [1, 1, 0]
              }}
              transition={{
                duration: 3,
                delay: piece.delay,
                ease: 'easeIn'
              }}
            />
          ))}

          {/* Emoji celebración */}
          <motion.div
            style={styles.emojiContainer}
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{
              type: 'spring',
              stiffness: 200,
              damping: 15,
              delay: 0.2
            }}
          >
            <span style={styles.emoji}>🎉</span>
          </motion.div>

          {/* Mensaje */}
          <motion.div
            style={styles.messageContainer}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <h2 style={styles.message}>{message}</h2>
            <p style={styles.subMessage}>{subMessage}</p>
          </motion.div>

          {/* Estrellas decorativas */}
          {[0, 1, 2, 3, 4].map((i) => (
            <motion.div
              key={`star-${i}`}
              style={{
                ...styles.star,
                left: `${15 + i * 18}%`,
                top: `${20 + (i % 2) * 10}%`,
              }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{
                scale: [0, 1.2, 1],
                opacity: [0, 1, 0.8]
              }}
              transition={{
                delay: 0.5 + i * 0.1,
                duration: 0.5
              }}
            >
              ✨
            </motion.div>
          ))}

          {/* Círculos de fondo animados */}
          <motion.div
            style={styles.circleLeft}
            initial={{ scale: 0 }}
            animate={{ scale: [0, 1.5, 1.2] }}
            transition={{ duration: 0.8, delay: 0.1 }}
          />
          <motion.div
            style={styles.circleRight}
            initial={{ scale: 0 }}
            animate={{ scale: [0, 1.5, 1.2] }}
            transition={{ duration: 0.8, delay: 0.2 }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
};

const styles: Record<string, React.CSSProperties> = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100vw',
    height: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    zIndex: 9999,
    overflow: 'hidden',
  },
  confetti: {
    position: 'absolute',
    top: 0,
    borderRadius: 2,
  },
  emojiContainer: {
    marginBottom: 20,
  },
  emoji: {
    fontSize: 80,
  },
  messageContainer: {
    textAlign: 'center',
    zIndex: 10,
  },
  message: {
    fontSize: 32,
    fontWeight: 700,
    color: '#fff',
    margin: 0,
    textShadow: '0 2px 10px rgba(0,0,0,0.3)',
  },
  subMessage: {
    fontSize: 18,
    color: 'rgba(255,255,255,0.9)',
    marginTop: 10,
  },
  star: {
    position: 'absolute',
    fontSize: 30,
  },
  circleLeft: {
    position: 'absolute',
    left: '-10%',
    bottom: '20%',
    width: 300,
    height: 300,
    borderRadius: '50%',
    backgroundColor: 'rgba(255, 107, 107, 0.2)',
    filter: 'blur(40px)',
  },
  circleRight: {
    position: 'absolute',
    right: '-10%',
    top: '20%',
    width: 300,
    height: 300,
    borderRadius: '50%',
    backgroundColor: 'rgba(78, 205, 196, 0.2)',
    filter: 'blur(40px)',
  },
};
