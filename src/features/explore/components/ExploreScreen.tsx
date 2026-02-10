import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { FlipCard } from './FlipCard';
import { FloatingElements } from './FloatingElements';

// Comentado por ahora - descomentar cuando tengas la mascota lista
// import { HomeFlowMascotAdvanced } from '../../components/HomeFlowMascotAdvanced';

export const ExploreScreen: React.FC = () => {
  const navigate = useNavigate();
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const cards = [
    {
      icon: '🏘️',
      title: 'Mi Hogar',
      color: 'from-blue-100 via-blue-50 to-white',
      backContent: {
        illustration: <HomeIllustration />,
        description: 'Ve el estado de cada habitación de tu casa',
      },
    },
    {
      icon: '📝',
      title: 'Planificar',
      color: 'from-purple-100 via-purple-50 to-white',
      backContent: {
        illustration: <PlanningIllustration />,
        description: 'Organiza tu semana sin agobios',
      },
    },
    {
      icon: '🛒',
      title: 'Compra',
      color: 'from-green-100 via-green-50 to-white',
      backContent: {
        illustration: <ShoppingIllustration />,
        description: 'Lista smart para el súper',
      },
    },
    {
      icon: '⚡',
      title: 'Ruta Energía',
      color: 'from-yellow-100 via-orange-50 to-white',
      backContent: {
        illustration: <EnergyIllustration />,
        description: 'Tareas según cómo te sientes',
      },
    },
    {
      icon: '📊',
      title: 'Mi Progreso',
      color: 'from-pink-100 via-pink-50 to-white',
      backContent: {
        illustration: <ProgressIllustration />,
        description: 'Ve tus logros crecer día a día',
      },
    },
    {
      icon: '📚',
      title: 'Aprender',
      color: 'from-indigo-100 via-indigo-50 to-white',
      backContent: {
        illustration: <LearnIllustration />,
        description: 'Tips TCC diseñados para ADHD',
      },
    },
    {
      icon: '✅',
      title: 'Mis Tareas',
      color: 'from-teal-100 via-teal-50 to-white',
      backContent: {
        illustration: <CustomTasksIllustration />,
        description: 'Crea y gestiona tus propias tareas',
      },
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-sage-50 to-blue-50 
                    overflow-hidden relative pb-20">
      {/* Elementos decorativos flotantes */}
      <FloatingElements />
      
      {/* Mascota interactiva - Comentado temporalmente */}
      {/* Descomentar cuando tengas HomeFlowMascotAdvanced funcionando */}
      {/*
      <motion.div
        className="fixed pointer-events-none z-50"
        animate={{
          left: hoveredIndex !== null ? '50%' : '50%',
          top: hoveredIndex !== null ? '40%' : '8%',
        }}
        transition={{
          type: "spring",
          stiffness: 80,
          damping: 20,
        }}
        style={{
          transform: 'translate(-50%, -50%)',
        }}
      >
        <HomeFlowMascotAdvanced
          context="idle"
          mood={hoveredIndex !== null ? "excited" : "happy"}
          size="small"
          animate={true}
        />
      </motion.div>
      */}

      {/* Contenido principal */}
      <div className="relative z-10 container mx-auto px-4 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-center mb-12"
        >
          <motion.h1
            className="text-5xl md:text-6xl font-bold text-gray-800 mb-4"
            animate={{ 
              scale: [1, 1.02, 1],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          >
            🏠 Descubre HomeFlow
          </motion.h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Toca cada tarjeta para ver todo lo que puedo hacer por ti
          </p>
        </motion.div>

        {/* Grid de cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto mb-12">
          {cards.map((card, index) => (
            <FlipCard
              key={index}
              {...card}
              index={index}
              onHover={() => setHoveredIndex(index)}
              onLeave={() => setHoveredIndex(null)}
            />
          ))}
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 0.6 }}
          className="text-center mt-16"
        >
          <motion.button
            onClick={() => navigate('/mi-casa')}
            whileHover={{ 
              scale: 1.05, 
              y: -5,
              boxShadow: "0 20px 50px rgba(99, 102, 241, 0.3)"
            }}
            whileTap={{ scale: 0.95 }}
            className="bg-gradient-to-r from-primary-500 to-primary-600 
                     text-white text-xl font-bold py-5 px-12 rounded-2xl
                     shadow-2xl
                     transition-all duration-300
                     inline-flex items-center gap-3"
          >
            <span>¡Estoy lista para empezar!</span>
            <motion.span
              animate={{ x: [0, 5, 0] }}
              transition={{ 
                repeat: Infinity, 
                duration: 1.5,
                ease: "easeInOut" 
              }}
            >
              →
            </motion.span>
          </motion.button>
          
          <motion.p 
            className="mt-4 text-sm text-gray-500"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            Tu compañera de hogar te está esperando ✨
          </motion.p>
        </motion.div>
      </div>
    </div>
  );
};

// ========================================
// ILUSTRACIONES ANIMADAS PARA CADA CARD
// ========================================

const HomeIllustration = () => (
  <div className="flex flex-col items-center justify-center w-full h-32">
    <motion.div 
      className="text-5xl mb-3"
      animate={{ 
        scale: [1, 1.1, 1],
        rotate: [0, 5, -5, 0]
      }}
      transition={{ duration: 2, repeat: Infinity }}
    >
      🏠
    </motion.div>
    <motion.div 
      className="flex gap-3 mb-2"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
    >
      <motion.span 
        className="text-2xl"
        animate={{ y: [0, -3, 0] }}
        transition={{ duration: 1, repeat: Infinity, delay: 0 }}
      >
        🛏️
      </motion.span>
      <motion.span 
        className="text-2xl"
        animate={{ y: [0, -3, 0] }}
        transition={{ duration: 1, repeat: Infinity, delay: 0.2 }}
      >
        🚿
      </motion.span>
      <motion.span 
        className="text-2xl"
        animate={{ y: [0, -3, 0] }}
        transition={{ duration: 1, repeat: Infinity, delay: 0.4 }}
      >
        🍳
      </motion.span>
    </motion.div>
    <motion.div 
      className="flex gap-3"
      initial={{ opacity: 0, scale: 0 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.5, type: "spring" }}
    >
      {[0, 1, 2].map((i) => (
        <motion.span 
          key={i}
          className="text-xl text-green-500"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.7 + i * 0.1, type: "spring" }}
        >
          ✓
        </motion.span>
      ))}
    </motion.div>
  </div>
);

const PlanningIllustration = () => (
  <div className="flex flex-col items-center justify-center w-full h-32">
    <motion.div 
      className="text-5xl mb-3"
      animate={{ rotateY: [0, 360] }}
      transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
    >
      📅
    </motion.div>
    <div className="w-28 space-y-2">
      {[0.4, 0.7, 1].map((width, i) => (
        <motion.div
          key={i}
          className="h-2 bg-gradient-to-r from-purple-300 to-purple-500 rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${width * 100}%` }}
          transition={{ delay: 0.2 + i * 0.2, duration: 0.6 }}
        />
      ))}
    </div>
  </div>
);

const ShoppingIllustration = () => (
  <div className="flex flex-col items-center justify-center w-full h-32">
    <motion.div className="mb-3 flex gap-2">
      {['🥬', '🥕', '🍞'].map((emoji, i) => (
        <motion.span
          key={i}
          className="text-3xl"
          initial={{ y: -50, opacity: 0, rotate: -180 }}
          animate={{ y: 0, opacity: 1, rotate: 0 }}
          transition={{ 
            delay: 0.2 + i * 0.15, 
            type: "spring",
            stiffness: 200
          }}
        >
          {emoji}
        </motion.span>
      ))}
    </motion.div>
    <motion.div className="text-xs text-gray-400 mb-2">↓↓↓</motion.div>
    <motion.div 
      className="text-5xl"
      animate={{ 
        y: [0, -4, 0],
        scale: [1, 1.05, 1]
      }}
      transition={{ duration: 1.5, repeat: Infinity }}
    >
      🛒
    </motion.div>
  </div>
);

const EnergyIllustration = () => (
  <div className="flex flex-col items-center justify-center w-full h-32 gap-2">
    {[
      { emoji: '😊', icon: '⚡', color: 'text-yellow-500' },
      { emoji: '😐', icon: '📝', color: 'text-blue-500' },
      { emoji: '😢', icon: '💙', color: 'text-blue-400' },
    ].map((item, i) => (
      <motion.div
        key={i}
        className="flex items-center gap-2"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.2 + i * 0.15 }}
      >
        <span className="text-2xl">{item.emoji}</span>
        <motion.span
          className="text-sm text-gray-400"
          animate={{ x: [0, 3, 0] }}
          transition={{ 
            duration: 1.2, 
            repeat: Infinity, 
            delay: i * 0.3 
          }}
        >
          →
        </motion.span>
        <span className={`text-2xl ${item.color}`}>{item.icon}</span>
      </motion.div>
    ))}
  </div>
);

const ProgressIllustration = () => (
  <div className="flex flex-col items-center justify-center w-full h-32">
    <motion.div 
      className="text-5xl mb-3"
      animate={{ 
        rotate: [0, 5, -5, 0],
        scale: [1, 1.1, 1]
      }}
      transition={{ duration: 2, repeat: Infinity }}
    >
      📈
    </motion.div>
    <div className="w-28 space-y-1.5">
      {[0.3, 0.6, 0.95].map((width, i) => (
        <motion.div
          key={i}
          className="h-2 bg-gradient-to-r from-pink-400 to-pink-600 rounded-full relative overflow-hidden"
          initial={{ width: 0 }}
          animate={{ width: `${width * 100}%` }}
          transition={{ delay: 0.3 + i * 0.2, duration: 0.8 }}
        >
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
            animate={{ x: ["-100%", "200%"] }}
            transition={{ 
              duration: 2, 
              repeat: Infinity,
              delay: 1 + i * 0.3
            }}
          />
        </motion.div>
      ))}
    </div>
    <motion.div
      className="mt-3 flex gap-0.5"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 1.2 }}
    >
      {[0, 1, 2, 3, 4].map((i) => (
        <motion.span
          key={i}
          className="text-lg"
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ 
            delay: 1.4 + i * 0.08, 
            type: "spring",
            stiffness: 300
          }}
        >
          ⭐
        </motion.span>
      ))}
    </motion.div>
  </div>
);

const LearnIllustration = () => (
  <div className="flex flex-col items-center justify-center w-full h-32">
    <motion.div 
      className="text-5xl mb-3"
      animate={{ 
        rotateY: [0, 180, 360],
      }}
      transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
    >
      📖
    </motion.div>
    <motion.div
      className="flex gap-3"
      initial={{ opacity: 0, scale: 0 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.4, type: "spring" }}
    >
      <motion.span 
        className="text-3xl"
        animate={{ 
          scale: [1, 1.2, 1],
          rotate: [0, -10, 10, 0]
        }}
        transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
      >
        🧠
      </motion.span>
      <motion.span 
        className="text-3xl"
        animate={{ 
          scale: [1, 1.3, 1], 
          rotate: [0, 15, 0],
          y: [0, -5, 0]
        }}
        transition={{ duration: 2, repeat: Infinity, delay: 0.8 }}
      >
        💡
      </motion.span>
    </motion.div>
  </div>
);

const CustomTasksIllustration = () => (
  <div className="flex flex-col items-center justify-center w-full h-32 gap-2">
    {[0, 1, 2].map((i) => (
      <motion.div
        key={i}
        className="flex items-center gap-2"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.2 + i * 0.15 }}
      >
        <motion.div
          className="w-5 h-5 border-2 border-gray-400 rounded flex items-center justify-center"
          whileHover={{ scale: 1.1 }}
        >
          <motion.span
            className="text-green-500 text-sm font-bold"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.5 + i * 0.2, type: "spring" }}
          >
            ✓
          </motion.span>
        </motion.div>
        <motion.div 
          className="h-1.5 bg-gray-300 rounded-full"
          initial={{ width: 0 }}
          animate={{ width: 60 + i * 10 }}
          transition={{ delay: 0.5 + i * 0.2, duration: 0.5 }}
        />
      </motion.div>
    ))}
  </div>
);