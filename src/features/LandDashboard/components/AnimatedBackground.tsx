/**
 * AnimatedBackground Component
 * Fondo animado con partículas flotantes y efectos sutiles
 */

import React, { useMemo } from 'react';
import { motion } from 'framer-motion';

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  duration: number;
  delay: number;
  type: 'circle' | 'star' | 'sparkle';
}

export const AnimatedBackground: React.FC = () => {
  // Generar partículas aleatorias
  const particles = useMemo<Particle[]>(() => {
    return Array.from({ length: 30 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 6 + 2,
      duration: Math.random() * 10 + 10,
      delay: Math.random() * 5,
      type: ['circle', 'star', 'sparkle'][Math.floor(Math.random() * 3)] as 'circle' | 'star' | 'sparkle'
    }));
  }, []);

  // Generar burbujas/orbes grandes
  const orbs = useMemo(() => {
    return Array.from({ length: 5 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 200 + 100,
      duration: Math.random() * 20 + 20,
      delay: Math.random() * 10,
    }));
  }, []);

  return (
    <div style={styles.container}>
      {/* Gradient overlay animado */}
      <motion.div
        style={styles.gradientOverlay}
        animate={{
          background: [
            'radial-gradient(circle at 20% 80%, rgba(255,255,255,0.1) 0%, transparent 50%)',
            'radial-gradient(circle at 80% 20%, rgba(255,255,255,0.1) 0%, transparent 50%)',
            'radial-gradient(circle at 50% 50%, rgba(255,255,255,0.05) 0%, transparent 50%)',
            'radial-gradient(circle at 20% 80%, rgba(255,255,255,0.1) 0%, transparent 50%)',
          ]
        }}
        transition={{
          duration: 15,
          repeat: Infinity,
          ease: 'linear'
        }}
      />

      {/* Orbes grandes y difusos */}
      {orbs.map((orb) => (
        <motion.div
          key={`orb-${orb.id}`}
          style={{
            ...styles.orb,
            left: `${orb.x}%`,
            top: `${orb.y}%`,
            width: orb.size,
            height: orb.size,
          }}
          animate={{
            x: [0, 30, -20, 0],
            y: [0, -30, 20, 0],
            scale: [1, 1.1, 0.9, 1],
            opacity: [0.1, 0.2, 0.1],
          }}
          transition={{
            duration: orb.duration,
            repeat: Infinity,
            delay: orb.delay,
            ease: 'easeInOut'
          }}
        />
      ))}

      {/* Partículas flotantes */}
      {particles.map((particle) => (
        <motion.div
          key={`particle-${particle.id}`}
          style={{
            ...styles.particle,
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            width: particle.size,
            height: particle.size,
          }}
          animate={{
            y: [0, -30, 0],
            x: [0, 10, -10, 0],
            opacity: [0.3, 0.8, 0.3],
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: particle.duration,
            repeat: Infinity,
            delay: particle.delay,
            ease: 'easeInOut'
          }}
        >
          {particle.type === 'star' && '✦'}
          {particle.type === 'sparkle' && '✨'}
        </motion.div>
      ))}

      {/* Estrellas titilantes */}
      {Array.from({ length: 20 }).map((_, i) => (
        <motion.div
          key={`star-${i}`}
          style={{
            ...styles.star,
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          animate={{
            opacity: [0, 1, 0],
            scale: [0.5, 1, 0.5],
          }}
          transition={{
            duration: 2 + Math.random() * 2,
            repeat: Infinity,
            delay: Math.random() * 3,
            ease: 'easeInOut'
          }}
        />
      ))}

      {/* Líneas de luz sutiles */}
      <motion.div
        style={styles.lightBeam}
        animate={{
          x: ['-100%', '200%'],
          opacity: [0, 0.3, 0],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          delay: 2,
          ease: 'linear'
        }}
      />
      <motion.div
        style={{ ...styles.lightBeam, top: '60%', transform: 'rotate(-15deg)' }}
        animate={{
          x: ['200%', '-100%'],
          opacity: [0, 0.2, 0],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          delay: 5,
          ease: 'linear'
        }}
      />
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    overflow: 'hidden',
    pointerEvents: 'none',
  },
  gradientOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  orb: {
    position: 'absolute',
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(255,255,255,0.3) 0%, transparent 70%)',
    filter: 'blur(40px)',
    transform: 'translate(-50%, -50%)',
  },
  particle: {
    position: 'absolute',
    borderRadius: '50%',
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  star: {
    position: 'absolute',
    width: 3,
    height: 3,
    backgroundColor: '#fff',
    borderRadius: '50%',
    boxShadow: '0 0 6px #fff, 0 0 10px #fff',
  },
  lightBeam: {
    position: 'absolute',
    top: '30%',
    width: '150%',
    height: 2,
    background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.5), transparent)',
    transform: 'rotate(15deg)',
  },
};
