import React from 'react';
import { motion } from 'framer-motion';
import { Season } from '../../../LandDashboard/utils/timeAndSeason';

// Importar elementos de primavera
import abejaPrimavera from '../../../../assets/paisajes/primavera/abejas.png';
import mariposaPrimavera from '../../../../assets/paisajes/primavera/mariposa p.png';

// Importar elementos de verano
import abeja1 from '../../../../assets/paisajes/verano/abeja1.png';
import abeja2 from '../../../../assets/paisajes/verano/abeja2.png';
import abeja3 from '../../../../assets/paisajes/verano/abeja3.png';
import abeja4 from '../../../../assets/paisajes/verano/abeja4.png';
import mariposa1 from '../../../../assets/paisajes/verano/mariposa1.png';
import mariposa2 from '../../../../assets/paisajes/verano/mariposa2.png';
import mariposa3 from '../../../../assets/paisajes/verano/mariposa3.png';
import mariposa4 from '../../../../assets/paisajes/verano/mariposa4.png';
import mariposa5 from '../../../../assets/paisajes/verano/mariposa5.png';
import flor1 from '../../../../assets/paisajes/verano/flor1.png';
import flor2 from '../../../../assets/paisajes/verano/flor2.png';
import pajarito1 from '../../../../assets/paisajes/verano/pajarito1.png';

// Importar elementos de otoño
import hoja1 from '../../../../assets/paisajes/otoño/hoja1.png';
import hoja2 from '../../../../assets/paisajes/otoño/hoja2.png';
import hoja3 from '../../../../assets/paisajes/otoño/hoja3.png';
import hoja4 from '../../../../assets/paisajes/otoño/hoja4.png';
import hoja5 from '../../../../assets/paisajes/otoño/hoja5.png';
import hoja6 from '../../../../assets/paisajes/otoño/hoja6.png';
import lluviaOtono from '../../../../assets/paisajes/otoño/lluvia.png';

// Importar elementos de invierno
import nieve1 from '../../../../assets/paisajes/invierno/nieve1.png';
import nieve2 from '../../../../assets/paisajes/invierno/nieve2.png';
import nieve3 from '../../../../assets/paisajes/invierno/nive3.png';
import nieve4 from '../../../../assets/paisajes/invierno/nieve4.png';
import nieve5 from '../../../../assets/paisajes/invierno/nieve5.png';
import nieve6 from '../../../../assets/paisajes/invierno/nieve6.png';
import nieve7 from '../../../../assets/paisajes/invierno/nieve7.png';
import nieve8 from '../../../../assets/paisajes/invierno/nieve8.png';

interface FloatingElementsProps {
  season: Season;
}

// Función para generar posiciones aleatorias
const randomPosition = () => ({
  x: Math.random() * 100,
  y: Math.random() * 100
});

// Componente de elemento flotante individual
interface FloatingItemProps {
  src: string;
  delay: number;
  duration: number;
  size: number;
  startX?: number;
  startY?: number;
}

const FloatingItem: React.FC<FloatingItemProps> = ({
  src,
  delay,
  duration,
  size,
  startX = randomPosition().x,
  startY = -10
}) => {
  return (
    <motion.img
      src={src}
      alt="Elemento flotante"
      className="absolute pointer-events-none"
      style={{
        width: `${size}px`,
        height: 'auto',
        left: `${startX}%`,
        opacity: 0.8
      }}
      initial={{ y: startY, opacity: 0 }}
      animate={{
        y: ['0vh', '110vh'],
        x: [0, Math.random() * 50 - 25],
        rotate: [0, 360],
        opacity: [0, 0.8, 0.8, 0]
      }}
      transition={{
        duration: duration,
        delay: delay,
        repeat: Infinity,
        ease: 'linear'
      }}
    />
  );
};

// Componente de hoja cayendo (movimiento más realista)
const FallingLeaf: React.FC<FloatingItemProps> = ({
  src,
  delay,
  duration,
  size,
  startX = randomPosition().x
}) => {
  return (
    <motion.img
      src={src}
      alt="Hoja cayendo"
      className="absolute pointer-events-none"
      style={{
        width: `${size}px`,
        height: 'auto',
        left: `${startX}%`
      }}
      initial={{ y: -50, opacity: 0 }}
      animate={{
        y: ['0vh', '110vh'],
        x: [0, 30, -20, 40, 0],
        rotate: [0, 180, 360, 540, 720],
        opacity: [0, 0.9, 0.9, 0.9, 0]
      }}
      transition={{
        duration: duration,
        delay: delay,
        repeat: Infinity,
        ease: 'easeInOut'
      }}
    />
  );
};

// Componente de insecto volando (movimiento zigzag)
const FlyingInsect: React.FC<FloatingItemProps> = ({
  src,
  delay,
  duration,
  size,
  startX = randomPosition().x,
  startY = randomPosition().y
}) => {
  return (
    <motion.img
      src={src}
      alt="Insecto volando"
      className="absolute pointer-events-none"
      style={{
        width: `${size}px`,
        height: 'auto',
        left: `${startX}%`,
        top: `${startY}%`
      }}
      initial={{ opacity: 0 }}
      animate={{
        x: [0, 100, -50, 150, 0],
        y: [0, -50, 100, -30, 0],
        opacity: [0, 1, 1, 1, 0]
      }}
      transition={{
        duration: duration,
        delay: delay,
        repeat: Infinity,
        ease: 'easeInOut'
      }}
    />
  );
};

export const NewFloatingElements: React.FC<FloatingElementsProps> = ({ season }) => {
  // Elementos de primavera
  if (season === 'spring') {
    return (
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <FlyingInsect src={abejaPrimavera} delay={0} duration={8} size={40} />
        <FlyingInsect src={abejaPrimavera} delay={2} duration={10} size={35} />
        <FlyingInsect src={mariposaPrimavera} delay={1} duration={12} size={50} />
        <FlyingInsect src={mariposaPrimavera} delay={4} duration={9} size={45} />
        <FlyingInsect src={mariposaPrimavera} delay={6} duration={11} size={40} />
      </div>
    );
  }

  // Elementos de verano (muchos más elementos)
  if (season === 'summer') {
    return (
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Abejas */}
        <FlyingInsect src={abeja1} delay={0} duration={7} size={35} />
        <FlyingInsect src={abeja2} delay={2} duration={9} size={40} />
        <FlyingInsect src={abeja3} delay={4} duration={8} size={38} />
        <FlyingInsect src={abeja4} delay={6} duration={10} size={42} />

        {/* Mariposas */}
        <FlyingInsect src={mariposa1} delay={1} duration={12} size={50} />
        <FlyingInsect src={mariposa2} delay={3} duration={11} size={45} />
        <FlyingInsect src={mariposa3} delay={5} duration={13} size={48} />
        <FlyingInsect src={mariposa4} delay={7} duration={10} size={52} />
        <FlyingInsect src={mariposa5} delay={9} duration={14} size={46} />

        {/* Pajarito */}
        <FlyingInsect src={pajarito1} delay={2} duration={6} size={60} />

        {/* Flores flotantes ocasionales */}
        <FloatingItem src={flor1} delay={8} duration={20} size={30} />
        <FloatingItem src={flor2} delay={15} duration={22} size={35} />
      </div>
    );
  }

  // Elementos de otoño (hojas cayendo + lluvia)
  if (season === 'autumn') {
    return (
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Hojas cayendo */}
        <FallingLeaf src={hoja1} delay={0} duration={8} size={40} />
        <FallingLeaf src={hoja2} delay={1.5} duration={10} size={45} />
        <FallingLeaf src={hoja3} delay={3} duration={9} size={35} />
        <FallingLeaf src={hoja4} delay={4.5} duration={11} size={50} />
        <FallingLeaf src={hoja5} delay={6} duration={8.5} size={38} />
        <FallingLeaf src={hoja6} delay={7.5} duration={9.5} size={42} />

        {/* Más hojas para efecto denso */}
        <FallingLeaf src={hoja1} delay={2} duration={10} size={35} />
        <FallingLeaf src={hoja2} delay={5} duration={9} size={40} />
        <FallingLeaf src={hoja3} delay={8} duration={11} size={38} />

        {/* Gotas de lluvia */}
        {Array.from({ length: 15 }).map((_, i) => (
          <FloatingItem
            key={`lluvia-${i}`}
            src={lluviaOtono}
            delay={i * 0.5}
            duration={3}
            size={20}
            startX={i * 7}
          />
        ))}
      </div>
    );
  }

  // Elementos de invierno (nieve cayendo)
  if (season === 'winter' || season === 'christmas') {
    const nieveElements = [nieve1, nieve2, nieve3, nieve4, nieve5, nieve6, nieve7, nieve8];

    return (
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Nieve cayendo - efecto denso */}
        {Array.from({ length: 30 }).map((_, i) => {
          const nieveImg = nieveElements[i % nieveElements.length];
          return (
            <FloatingItem
              key={`nieve-${i}`}
              src={nieveImg}
              delay={i * 0.3}
              duration={8 + Math.random() * 4}
              size={20 + Math.random() * 20}
              startX={i * 3.5}
            />
          );
        })}
      </div>
    );
  }

  // Default: sin elementos flotantes
  return null;
};
