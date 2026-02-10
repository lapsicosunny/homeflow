/**
 * CardScenes - Escenas animadas para el reverso de cada carta
 */

import React from 'react';
import { motion } from 'framer-motion';

/**
 * Escena para la carta "Mi Casa"
 * Interior acogedor con chimenea, ventana y decoración
 */
export const HomeScene: React.FC = () => {
  return (
    <div style={sceneStyles.container}>
      {/* Ventana con cortinas */}
      <div style={homeStyles.window}>
        <div style={homeStyles.windowFrame}>
          {/* Cielo por la ventana */}
          <div style={homeStyles.sky}>
            <motion.div
              style={homeStyles.cloud}
              animate={{ x: [-20, 20, -20] }}
              transition={{ duration: 8, repeat: Infinity }}
            />
          </div>
        </div>
        {/* Cortinas animadas */}
        <motion.div
          style={{ ...homeStyles.curtain, left: 0 }}
          animate={{ skewX: [-2, 2, -2] }}
          transition={{ duration: 3, repeat: Infinity }}
        />
        <motion.div
          style={{ ...homeStyles.curtain, right: 0 }}
          animate={{ skewX: [2, -2, 2] }}
          transition={{ duration: 3, repeat: Infinity }}
        />
      </div>

      {/* Chimenea */}
      <div style={homeStyles.fireplace}>
        <div style={homeStyles.fireplaceFrame} />
        {/* Fuego animado */}
        <div style={homeStyles.fireContainer}>
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              style={{
                ...homeStyles.flame,
                left: `${25 + i * 20}%`,
                backgroundColor: i === 1 ? '#FF6B35' : '#FFB347',
              }}
              animate={{
                scaleY: [1, 1.3, 1],
                scaleX: [1, 0.8, 1],
                y: [0, -5, 0],
              }}
              transition={{
                duration: 0.5 + i * 0.2,
                repeat: Infinity,
                delay: i * 0.1,
              }}
            />
          ))}
        </div>
      </div>

      {/* Corazón flotante */}
      <motion.div
        style={homeStyles.heart}
        animate={{
          y: [-5, 5, -5],
          scale: [1, 1.1, 1],
        }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        ❤️
      </motion.div>

      {/* Texto descriptivo */}
      <p style={sceneStyles.description}>
        Tu espacio personal para reflexionar, ver tu progreso y cuidar de ti
      </p>
    </div>
  );
};

/**
 * Escena para la carta "Taller"
 * Mesa de trabajo con herramientas y engranajes
 */
export const WorkshopScene: React.FC = () => {
  return (
    <div style={sceneStyles.container}>
      {/* Engranajes girando */}
      <div style={workshopStyles.gearsContainer}>
        <motion.div
          style={{ ...workshopStyles.gear, ...workshopStyles.gearLarge }}
          animate={{ rotate: 360 }}
          transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
        >
          ⚙️
        </motion.div>
        <motion.div
          style={{ ...workshopStyles.gear, ...workshopStyles.gearSmall }}
          animate={{ rotate: -360 }}
          transition={{ duration: 5, repeat: Infinity, ease: 'linear' }}
        >
          ⚙️
        </motion.div>
      </div>

      {/* Mesa de trabajo */}
      <div style={workshopStyles.workbench}>
        {/* Herramientas */}
        <motion.div
          style={{ ...workshopStyles.tool, left: '15%' }}
          animate={{ rotate: [-10, 10, -10] }}
          transition={{ duration: 1, repeat: Infinity }}
        >
          🔧
        </motion.div>
        <motion.div
          style={{ ...workshopStyles.tool, left: '45%' }}
          animate={{ y: [-3, 3, -3] }}
          transition={{ duration: 0.5, repeat: Infinity }}
        >
          🔨
        </motion.div>
        <motion.div
          style={{ ...workshopStyles.tool, left: '75%' }}
          animate={{ rotate: [0, 15, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          📐
        </motion.div>
      </div>

      {/* Chispas de creatividad */}
      {[0, 1, 2, 3].map((i) => (
        <motion.div
          key={i}
          style={{
            ...workshopStyles.spark,
            left: `${20 + i * 20}%`,
            top: `${30 + (i % 2) * 15}%`,
          }}
          animate={{
            opacity: [0, 1, 0],
            scale: [0.5, 1.2, 0.5],
            y: [0, -20, 0],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            delay: i * 0.3,
          }}
        >
          ✨
        </motion.div>
      ))}

      {/* Blueprint */}
      <motion.div
        style={workshopStyles.blueprint}
        animate={{ opacity: [0.7, 1, 0.7] }}
        transition={{ duration: 3, repeat: Infinity }}
      >
        📋
      </motion.div>

      <p style={sceneStyles.description}>
        Crea tus propias rutinas, planifica tareas y diseña tu productividad
      </p>
    </div>
  );
};

/**
 * Escena para la carta "Biblioteca"
 * Estanterías con libros y búho sabio
 */
export const LibraryScene: React.FC = () => {
  return (
    <div style={sceneStyles.container}>
      {/* Estantería de libros */}
      <div style={libraryStyles.bookshelf}>
        {['📕', '📗', '📘', '📙', '📓'].map((book, i) => (
          <motion.div
            key={i}
            style={libraryStyles.book}
            animate={{
              y: i === 2 ? [-3, 3, -3] : 0,
              rotate: i === 2 ? [-2, 2, -2] : 0,
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              delay: i * 0.1,
            }}
          >
            {book}
          </motion.div>
        ))}
      </div>

      {/* Búho sabio */}
      <motion.div
        style={libraryStyles.owl}
        animate={{
          y: [-3, 3, -3],
          rotate: [-5, 5, -5],
        }}
        transition={{ duration: 3, repeat: Infinity }}
      >
        🦉
      </motion.div>

      {/* Páginas volando */}
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          style={{
            ...libraryStyles.flyingPage,
            left: `${15 + i * 30}%`,
          }}
          animate={{
            y: [0, -30, 0],
            x: [0, 10, 0],
            rotate: [0, 20, 0],
            opacity: [0.5, 1, 0.5],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            delay: i * 0.5,
          }}
        >
          📄
        </motion.div>
      ))}

      {/* Lámpara brillando */}
      <motion.div
        style={libraryStyles.lamp}
        animate={{
          filter: [
            'drop-shadow(0 0 5px #FFD700)',
            'drop-shadow(0 0 15px #FFD700)',
            'drop-shadow(0 0 5px #FFD700)',
          ],
        }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        💡
      </motion.div>

      {/* Estrellas de conocimiento */}
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          style={{
            ...libraryStyles.star,
            left: `${25 + i * 25}%`,
            top: `${15 + (i % 2) * 10}%`,
          }}
          animate={{
            opacity: [0.3, 1, 0.3],
            scale: [0.8, 1.2, 0.8],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            delay: i * 0.4,
          }}
        >
          ⭐
        </motion.div>
      ))}

      <p style={sceneStyles.description}>
        Aprende, descubre artículos útiles y explora recursos para tu bienestar
      </p>
    </div>
  );
};

/**
 * Contenido frontal de las cartas (casitas/iconos)
 */
export const HomeFront: React.FC<{ houseImage?: string }> = ({ houseImage }) => (
  <motion.div
    style={frontStyles.container}
    animate={{ scale: [1, 1.02, 1] }}
    transition={{ duration: 3, repeat: Infinity }}
  >
    {houseImage ? (
      <img src={houseImage} alt="Mi Casa" style={frontStyles.houseImage} />
    ) : (
      <div style={frontStyles.iconLarge}>🏠</div>
    )}
    {/* Humo de chimenea */}
    <div style={frontStyles.smokeContainer}>
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          style={{
            ...frontStyles.smoke,
            left: `${45 + i * 5}%`,
          }}
          animate={{
            y: [-10, -40],
            opacity: [0.6, 0],
            scale: [0.5, 1.5],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            delay: i * 0.5,
          }}
        />
      ))}
    </div>
  </motion.div>
);

export const WorkshopFront: React.FC<{ houseImage?: string }> = ({ houseImage }) => (
  <motion.div
    style={frontStyles.container}
    animate={{ scale: [1, 1.02, 1] }}
    transition={{ duration: 3, repeat: Infinity }}
  >
    {houseImage ? (
      <img src={houseImage} alt="Taller" style={frontStyles.houseImage} />
    ) : (
      <div style={frontStyles.iconLarge}>🔧</div>
    )}
    {/* Engranaje decorativo */}
    <motion.div
      style={frontStyles.decorGear}
      animate={{ rotate: 360 }}
      transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
    >
      ⚙️
    </motion.div>
    {/* Chispas de creatividad */}
    {[0, 1].map((i) => (
      <motion.div
        key={i}
        style={{
          ...frontStyles.sparkle,
          left: i === 0 ? '20%' : '80%',
          top: '20%',
        }}
        animate={{
          opacity: [0.3, 1, 0.3],
          scale: [0.8, 1.2, 0.8],
        }}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          delay: i * 0.5,
        }}
      >
        ✨
      </motion.div>
    ))}
  </motion.div>
);

export const LibraryFront: React.FC<{ houseImage?: string }> = ({ houseImage }) => (
  <motion.div
    style={frontStyles.container}
    animate={{ scale: [1, 1.02, 1] }}
    transition={{ duration: 3, repeat: Infinity }}
  >
    {houseImage ? (
      <img src={houseImage} alt="Biblioteca" style={frontStyles.houseImage} />
    ) : (
      <div style={frontStyles.iconLarge}>📚</div>
    )}
    {/* Búho pequeño */}
    <motion.div
      style={frontStyles.decorOwl}
      animate={{ rotate: [-10, 10, -10] }}
      transition={{ duration: 3, repeat: Infinity }}
    >
      🦉
    </motion.div>
    {/* Estrellas de sabiduría */}
    {[0, 1].map((i) => (
      <motion.div
        key={i}
        style={{
          ...frontStyles.sparkle,
          left: i === 0 ? '15%' : '85%',
          top: '15%',
        }}
        animate={{
          opacity: [0.3, 1, 0.3],
          scale: [0.8, 1.2, 0.8],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          delay: i * 0.7,
        }}
      >
        ⭐
      </motion.div>
    ))}
  </motion.div>
);

// Estilos compartidos para escenas
const sceneStyles: Record<string, React.CSSProperties> = {
  container: {
    position: 'relative',
    width: '100%',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
  },
  description: {
    position: 'absolute',
    bottom: 10,
    fontSize: 11,
    color: '#4A5568',
    textAlign: 'center',
    padding: '0 10px',
    lineHeight: 1.4,
  },
};

// Estilos para HomeScene
const homeStyles: Record<string, React.CSSProperties> = {
  window: {
    position: 'relative',
    width: 100,
    height: 80,
    marginBottom: 20,
  },
  windowFrame: {
    width: '100%',
    height: '100%',
    backgroundColor: '#87CEEB',
    borderRadius: 8,
    border: '4px solid #8B4513',
    overflow: 'hidden',
  },
  sky: {
    width: '100%',
    height: '100%',
    position: 'relative',
  },
  cloud: {
    position: 'absolute',
    top: '20%',
    left: '30%',
    width: 30,
    height: 15,
    backgroundColor: '#fff',
    borderRadius: 10,
  },
  curtain: {
    position: 'absolute',
    top: 0,
    width: 20,
    height: '100%',
    backgroundColor: '#DDA0DD',
    borderRadius: 4,
  },
  fireplace: {
    position: 'relative',
    width: 80,
    height: 60,
  },
  fireplaceFrame: {
    width: '100%',
    height: '100%',
    backgroundColor: '#8B4513',
    borderRadius: '8px 8px 0 0',
    border: '3px solid #5D3A1A',
  },
  fireContainer: {
    position: 'absolute',
    bottom: 10,
    left: '50%',
    transform: 'translateX(-50%)',
    width: '60%',
    height: 30,
  },
  flame: {
    position: 'absolute',
    bottom: 0,
    width: 15,
    height: 25,
    borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%',
  },
  heart: {
    position: 'absolute',
    top: 15,
    right: 20,
    fontSize: 24,
  },
};

// Estilos para WorkshopScene
const workshopStyles: Record<string, React.CSSProperties> = {
  gearsContainer: {
    position: 'absolute',
    top: 10,
    right: 10,
  },
  gear: {
    position: 'absolute',
  },
  gearLarge: {
    fontSize: 40,
    top: 0,
    right: 0,
  },
  gearSmall: {
    fontSize: 25,
    top: 25,
    right: 30,
  },
  workbench: {
    position: 'relative',
    width: '90%',
    height: 60,
    backgroundColor: '#DEB887',
    borderRadius: 8,
    marginTop: 40,
    border: '3px solid #8B4513',
  },
  tool: {
    position: 'absolute',
    top: -20,
    fontSize: 28,
  },
  spark: {
    position: 'absolute',
    fontSize: 16,
  },
  blueprint: {
    position: 'absolute',
    bottom: 60,
    left: 20,
    fontSize: 32,
  },
};

// Estilos para LibraryScene
const libraryStyles: Record<string, React.CSSProperties> = {
  bookshelf: {
    display: 'flex',
    gap: 5,
    padding: 10,
    backgroundColor: '#8B4513',
    borderRadius: 8,
    marginBottom: 20,
  },
  book: {
    fontSize: 28,
  },
  owl: {
    position: 'absolute',
    top: 15,
    left: 20,
    fontSize: 36,
  },
  flyingPage: {
    position: 'absolute',
    top: '40%',
    fontSize: 20,
  },
  lamp: {
    position: 'absolute',
    top: 10,
    right: 20,
    fontSize: 28,
  },
  star: {
    position: 'absolute',
    fontSize: 16,
  },
};

// Estilos para contenido frontal
const frontStyles: Record<string, React.CSSProperties> = {
  container: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconLarge: {
    fontSize: 80,
  },
  houseImage: {
    width: 120,
    height: 140,
    objectFit: 'contain',
  },
  smokeContainer: {
    position: 'absolute',
    top: -10,
    width: '100%',
    height: 40,
    pointerEvents: 'none',
  },
  smoke: {
    position: 'absolute',
    width: 10,
    height: 10,
    backgroundColor: 'rgba(150, 150, 150, 0.6)',
    borderRadius: '50%',
  },
  decorGear: {
    position: 'absolute',
    top: -15,
    right: -15,
    fontSize: 30,
    opacity: 0.7,
  },
  decorOwl: {
    position: 'absolute',
    top: -20,
    right: -20,
    fontSize: 30,
  },
  sparkle: {
    position: 'absolute',
    fontSize: 20,
    pointerEvents: 'none',
  },
};
