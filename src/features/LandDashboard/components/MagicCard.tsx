/**
 * MagicCard Component
 * Tarjeta mágica con efecto flip 3D y animaciones
 */

import React, { useState } from 'react';
import { motion } from 'framer-motion';

export type CardType = 'home' | 'workshop' | 'library';

interface MagicCardProps {
  type: CardType;
  title: string;
  subtitle: string;
  frontContent: React.ReactNode;
  backContent: React.ReactNode;
  gradientColors: string[];
  onEnter: () => void;
  delay?: number;
}

export const MagicCard: React.FC<MagicCardProps> = ({
  type,
  title,
  subtitle,
  frontContent,
  backContent,
  gradientColors,
  onEnter,
  delay = 0
}) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const handleClick = () => {
    setIsFlipped(!isFlipped);
  };

  const handleEnter = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEnter();
  };

  return (
    <motion.div
      style={styles.cardContainer}
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: delay * 0.2 }}
    >
      {/* Floating animation wrapper */}
      <motion.div
        style={styles.floatingWrapper}
        animate={{
          y: isHovered ? -15 : [0, -8, 0],
        }}
        transition={isHovered ? {
          duration: 0.3
        } : {
          duration: 3,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: delay * 0.5
        }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Card with 3D flip */}
        <motion.div
          style={styles.card}
          animate={{
            rotateY: isFlipped ? 180 : 0,
          }}
          transition={{
            duration: 0.6,
            ease: [0.4, 0, 0.2, 1]
          }}
          onClick={handleClick}
        >
          {/* Front of card */}
          <motion.div
            style={{
              ...styles.cardFace,
              ...styles.cardFront,
              background: `linear-gradient(135deg, ${gradientColors[0]}, ${gradientColors[1]})`,
              pointerEvents: isFlipped ? 'none' : 'auto',
            }}
            animate={{
              boxShadow: isHovered
                ? '0 25px 50px rgba(0,0,0,0.25), 0 0 30px rgba(255,255,255,0.3)'
                : '0 15px 35px rgba(0,0,0,0.15)'
            }}
          >
            {/* Sparkle effects */}
            <div style={styles.sparkleContainer}>
              {[...Array(5)].map((_, i) => (
                <motion.div
                  key={i}
                  style={{
                    ...styles.sparkle,
                    left: `${20 + i * 15}%`,
                    top: `${10 + (i % 3) * 20}%`,
                  }}
                  animate={{
                    opacity: [0, 1, 0],
                    scale: [0.5, 1, 0.5],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    delay: i * 0.4,
                  }}
                />
              ))}
            </div>

            {/* Front content */}
            <div style={styles.frontContentWrapper}>
              {frontContent}
            </div>

            {/* Title */}
            <div style={styles.titleContainer}>
              <h3 style={styles.title}>{title}</h3>
              <p style={styles.subtitle}>{subtitle}</p>
            </div>

            {/* Tap hint */}
            <motion.div
              style={styles.tapHint}
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              ✨ Toca para descubrir
            </motion.div>
          </motion.div>

          {/* Back of card */}
          <div
            style={{
              ...styles.cardFace,
              ...styles.cardBack,
              background: `linear-gradient(135deg, ${gradientColors[1]}, ${gradientColors[2] || gradientColors[0]})`,
              pointerEvents: isFlipped ? 'auto' : 'none',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Back content (animated scene) */}
            <div style={styles.backContentWrapper}>
              {backContent}
            </div>

            {/* Enter button */}
            <motion.button
              style={{
                ...styles.enterButton,
                pointerEvents: isFlipped ? 'auto' : 'none',
              }}
              whileHover={{ scale: 1.05, boxShadow: '0 8px 25px rgba(0,0,0,0.3)' }}
              whileTap={{ scale: 0.95 }}
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                console.log('Enter button clicked for card type:', type);
                onEnter();
              }}
            >
              Entrar →
            </motion.button>

            {/* Back hint - botón para volver */}
            <motion.button
              style={{
                ...styles.backHintButton,
                pointerEvents: isFlipped ? 'auto' : 'none',
              }}
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
              onClick={(e) => {
                e.stopPropagation();
                setIsFlipped(false);
              }}
            >
              ↩ Toca para volver
            </motion.button>
          </div>
        </motion.div>
      </motion.div>

      {/* Card shadow on ground */}
      <motion.div
        style={styles.cardShadow}
        animate={{
          scale: isHovered ? 0.85 : [1, 0.95, 1],
          opacity: isHovered ? 0.2 : 0.15,
        }}
        transition={{
          duration: isHovered ? 0.3 : 3,
          repeat: isHovered ? 0 : Infinity,
          ease: 'easeInOut',
          delay: delay * 0.5
        }}
      />
    </motion.div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  cardContainer: {
    position: 'relative',
    width: 280,
    height: 380,
    perspective: 1000,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  floatingWrapper: {
    width: '100%',
    height: '100%',
    cursor: 'pointer',
  },
  card: {
    position: 'relative',
    width: '100%',
    height: '100%',
    transformStyle: 'preserve-3d',
  },
  cardFace: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: 24,
    backfaceVisibility: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: 20,
    boxSizing: 'border-box',
    border: '3px solid rgba(255,255,255,0.5)',
    overflow: 'hidden',
  },
  cardFront: {
    zIndex: 2,
  },
  cardBack: {
    transform: 'rotateY(180deg)',
  },
  sparkleContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
  },
  sparkle: {
    position: 'absolute',
    width: 8,
    height: 8,
    backgroundColor: '#FFD700',
    borderRadius: '50%',
    boxShadow: '0 0 10px #FFD700',
  },
  frontContentWrapper: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  titleContainer: {
    textAlign: 'center',
    marginBottom: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 700,
    color: '#2D3748',
    margin: 0,
    textShadow: '0 2px 4px rgba(255,255,255,0.5)',
  },
  subtitle: {
    fontSize: 14,
    color: '#4A5568',
    margin: '5px 0 0 0',
    opacity: 0.8,
  },
  tapHint: {
    fontSize: 12,
    color: '#718096',
    marginTop: 5,
  },
  backContentWrapper: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  enterButton: {
    padding: '12px 32px',
    fontSize: 16,
    fontWeight: 600,
    color: '#fff',
    backgroundColor: '#4A5568',
    border: 'none',
    borderRadius: 50,
    cursor: 'pointer',
    marginBottom: 10,
    boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
  },
  backHintButton: {
    fontSize: 11,
    color: '#718096',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '8px 16px',
    borderRadius: 20,
    transition: 'background 0.2s',
  },
  cardShadow: {
    position: 'absolute',
    bottom: -20,
    width: '80%',
    height: 20,
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: '50%',
    filter: 'blur(8px)',
  },
};
