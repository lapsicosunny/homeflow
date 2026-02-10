import React from 'react';
import { motion } from 'framer-motion';

export const FloatingElements: React.FC = () => {
  return (
    <>
      {/* Nubes flotantes */}
      <Cloud delay={0} top="10%" left="5%" duration={40} />
      <Cloud delay={5} top="20%" left="80%" duration={50} />
      <Cloud delay={10} top="60%" left="10%" duration={45} />
      <Cloud delay={15} top="70%" left="75%" duration={55} />
      
      {/* Estrellas parpadeantes */}
      <Star delay={0} top="15%" left="15%" />
      <Star delay={1} top="25%" left="85%" />
      <Star delay={2} top="45%" left="5%" />
      <Star delay={1.5} top="55%" left="90%" />
      <Star delay={0.5} top="75%" left="20%" />
      <Star delay={2.5} top="85%" left="80%" />
      
      {/* Hojas cayendo */}
      <Leaf delay={0} left="10%" />
      <Leaf delay={3} left="30%" />
      <Leaf delay={6} left="50%" />
      <Leaf delay={9} left="70%" />
      <Leaf delay={12} left="90%" />
      
      {/* Formas abstractas de fondo */}
      <AbstractBlob 
        color="from-primary-200/20 to-primary-300/20" 
        size="400px" 
        top="5%" 
        left="-10%" 
      />
      <AbstractBlob 
        color="from-sage-200/20 to-sage-300/20" 
        size="500px" 
        bottom="10%" 
        right="-15%" 
      />
      <AbstractBlob 
        color="from-blue-200/20 to-purple-200/20" 
        size="350px" 
        top="40%" 
        right="5%" 
      />
    </>
  );
};

// Componente de nube
const Cloud: React.FC<{ delay: number; top: string; left: string; duration: number }> = ({
  delay,
  top,
  left,
  duration,
}) => (
  <motion.div
    className="absolute text-6xl opacity-40 pointer-events-none"
    style={{ top, left }}
    initial={{ x: "-100vw" }}
    animate={{ x: "100vw" }}
    transition={{
      duration,
      repeat: Infinity,
      delay,
      ease: "linear",
    }}
  >
    ☁️
  </motion.div>
);

// Componente de estrella parpadeante
const Star: React.FC<{ delay: number; top: string; left: string }> = ({
  delay,
  top,
  left,
}) => (
  <motion.div
    className="absolute text-2xl pointer-events-none"
    style={{ top, left }}
    animate={{
      opacity: [0.2, 1, 0.2],
      scale: [0.8, 1.2, 0.8],
    }}
    transition={{
      duration: 3,
      repeat: Infinity,
      delay,
      ease: "easeInOut",
    }}
  >
    ✨
  </motion.div>
);

// Componente de hoja cayendo
const Leaf: React.FC<{ delay: number; left: string }> = ({ delay, left }) => (
  <motion.div
    className="absolute text-3xl pointer-events-none"
    style={{ top: "-5%", left }}
    animate={{
      y: ["0vh", "110vh"],
      x: [-20, 20, -20, 20, -20],
      rotate: [0, 360, 720, 1080],
    }}
    transition={{
      duration: 15,
      repeat: Infinity,
      delay,
      ease: "easeInOut",
    }}
  >
    🍃
  </motion.div>
);

// Forma abstracta de fondo (blob)
const AbstractBlob: React.FC<{
  color: string;
  size: string;
  top?: string;
  bottom?: string;
  left?: string;
  right?: string;
}> = ({ color, size, top, bottom, left, right }) => (
  <motion.div
    className={`absolute rounded-full bg-gradient-to-br ${color} blur-3xl pointer-events-none`}
    style={{
      width: size,
      height: size,
      top,
      bottom,
      left,
      right,
    }}
    animate={{
      scale: [1, 1.2, 1],
      opacity: [0.3, 0.5, 0.3],
    }}
    transition={{
      duration: 8,
      repeat: Infinity,
      ease: "easeInOut",
    }}
  />
);