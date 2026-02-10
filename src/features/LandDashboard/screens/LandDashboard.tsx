/**
 * LandDashboard - Magic Cards Version
 * Dashboard principal con cartas mágicas interactivas
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MagicCard } from '../components/MagicCard';
import {
  HomeScene,
  WorkshopScene,
  LibraryScene,
  HomeFront,
  WorkshopFront,
  LibraryFront
} from '../components/CardScenes';
import { AnimatedBackground } from '../components/AnimatedBackground';
import { CardOptionsModal, CardOption } from '../components/CardOptionsModal';

// Importar imágenes de casitas
import casita1 from '../../../assets/casitas/casita 1.png';
import casita2 from '../../../assets/casitas/casita 2.png';
import casita3 from '../../../assets/casitas/casita 3.png';
import casita4 from '../../../assets/casitas/casita 4.png';
import casita5 from '../../../assets/casitas/casita 5.png';
import casita6 from '../../../assets/casitas/casita 6.png';
import casita7 from '../../../assets/casitas/casita 7.png';

// Casitas para cada carta
const HOUSE_IMAGES: Record<number, string> = {
  1: casita1,
  2: casita2,
  3: casita3,
  4: casita4,
  5: casita5,
  6: casita6,
  7: casita7
};

// Casitas específicas para Taller y Biblioteca (diferentes a la del usuario)
const WORKSHOP_HOUSE = casita4; // Casa moderna para el taller
const LIBRARY_HOUSE = casita2;  // Casa del saber para la biblioteca

const HOUSE_STORAGE_KEY = '@homeflow:selectedHouse';

// Opciones para el modal de Taller
const WORKSHOP_OPTIONS: CardOption[] = [
  {
    id: 'schedule',
    icon: '📅',
    title: 'Planificar mi día',
    description: 'Crea un plan estructurado con técnicas TCC',
    route: '/workshop/schedule'
  },
  {
    id: 'exposure',
    icon: '🪜',
    title: 'Exposición Gradual',
    description: 'Supera tus evitaciones paso a paso',
    route: '/workshop/exposure'
  },
  {
    id: 'plan',
    icon: '📋',
    title: 'Mis tareas',
    description: 'Ver y gestionar mis tareas guardadas',
    route: '/my-tasks'
  },
  {
    id: 'build',
    icon: '🔨',
    title: 'Crear tarea personalizada',
    description: 'Construye una tarea desde cero',
    route: '/createtask'
  }
];

// Opciones para el modal de Biblioteca
const LIBRARY_OPTIONS: CardOption[] = [
  {
    id: 'detective',
    icon: '🔍',
    title: 'Detective de Pensamientos',
    description: 'Investiga y transforma pensamientos negativos',
    route: '/library/detective'
  },
  {
    id: 'analysis',
    icon: '🔬',
    title: 'Análisis ABC',
    description: 'Entiende tus patrones de comportamiento',
    route: '/library/analysis'
  },
  {
    id: 'garden',
    icon: '🌻',
    title: 'Mi Jardín Mental',
    description: 'Ve tu progreso y pensamientos transformados',
    route: '/library/garden'
  },
  {
    id: 'blog',
    icon: '📝',
    title: 'Blog',
    description: 'Lee artículos sobre productividad y bienestar',
    route: '/blog'
  },
  {
    id: 'learn',
    icon: '🎓',
    title: 'Centro de aprendizaje',
    description: 'Descubre recursos y guías útiles',
    route: '/learn'
  }
];

export const LandDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [selectedHouseId, setSelectedHouseId] = useState<number>(1);

  // Estado para los modales
  const [workshopModalOpen, setWorkshopModalOpen] = useState(false);
  const [libraryModalOpen, setLibraryModalOpen] = useState(false);

  // Cargar la casita seleccionada por el usuario
  useEffect(() => {
    const houseId = localStorage.getItem(HOUSE_STORAGE_KEY);
    if (houseId) {
      setSelectedHouseId(parseInt(houseId, 10));
    }
  }, []);

  // Obtener imagen de la casa del usuario
  const userHouseImage = HOUSE_IMAGES[selectedHouseId] || HOUSE_IMAGES[1];

  // Navegación directa para Mi Casa -> DashboardScreen
  const handleHomeEnter = () => {
    navigate('/mi-casa');
  };

  // Abrir modal de Taller
  const handleWorkshopEnter = () => {
    console.log('Workshop Enter clicked - opening modal');
    setWorkshopModalOpen(true);
  };

  // Abrir modal de Biblioteca
  const handleLibraryEnter = () => {
    console.log('Library Enter clicked - opening modal');
    setLibraryModalOpen(true);
  };

  // Manejar selección de opción
  const handleSelectOption = (route: string) => {
    setWorkshopModalOpen(false);
    setLibraryModalOpen(false);
    navigate(route);
  };

  return (
    <div style={styles.container}>
      {/* Fondo animado */}
      <AnimatedBackground />

      {/* Header */}
      <motion.div
        style={styles.header}
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <h1 style={styles.title}>¿Qué te gustaría hacer hoy?</h1>
        <p style={styles.subtitle}>Elige una carta para comenzar tu aventura</p>
      </motion.div>

      {/* Cards Container */}
      <div style={styles.cardsContainer}>
        {/* Carta Mi Casa */}
        <MagicCard
          type="home"
          title="Mi Casa"
          subtitle="Tu espacio personal"
          frontContent={<HomeFront houseImage={userHouseImage} />}
          backContent={<HomeScene />}
          gradientColors={['#E8F5E9', '#C8E6C9', '#A5D6A7']}
          onEnter={handleHomeEnter}
          delay={0}
        />

        {/* Carta Taller */}
        <MagicCard
          type="workshop"
          title="Taller"
          subtitle="Crea y planifica"
          frontContent={<WorkshopFront houseImage={WORKSHOP_HOUSE} />}
          backContent={<WorkshopScene />}
          gradientColors={['#FFF3E0', '#FFE0B2', '#FFCC80']}
          onEnter={handleWorkshopEnter}
          delay={1}
        />

        {/* Carta Biblioteca */}
        <MagicCard
          type="library"
          title="Biblioteca"
          subtitle="Aprende y descubre"
          frontContent={<LibraryFront houseImage={LIBRARY_HOUSE} />}
          backContent={<LibraryScene />}
          gradientColors={['#E3F2FD', '#BBDEFB', '#90CAF9']}
          onEnter={handleLibraryEnter}
          delay={2}
        />
      </div>

      {/* Footer hint */}
      <motion.div
        style={styles.footer}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 0.6 }}
      >
        <motion.span
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          ✨ Toca cualquier carta para descubrir qué hay dentro ✨
        </motion.span>
      </motion.div>

      {/* Modal de Taller */}
      <CardOptionsModal
        isOpen={workshopModalOpen}
        onClose={() => setWorkshopModalOpen(false)}
        title="🔧 Taller"
        subtitle="¿Qué te gustaría hacer?"
        options={WORKSHOP_OPTIONS}
        onSelectOption={handleSelectOption}
        gradientColors={['#FFF3E0', '#FFE0B2']}
      />

      {/* Modal de Biblioteca */}
      <CardOptionsModal
        isOpen={libraryModalOpen}
        onClose={() => setLibraryModalOpen(false)}
        title="📚 Biblioteca"
        subtitle="Explora y aprende"
        options={LIBRARY_OPTIONS}
        onSelectOption={handleSelectOption}
        gradientColors={['#E3F2FD', '#BBDEFB']}
      />
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    position: 'relative',
    width: '100vw',
    height: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
  },
  header: {
    textAlign: 'center',
    marginBottom: 40,
    zIndex: 10,
  },
  title: {
    fontSize: 32,
    fontWeight: 700,
    color: '#fff',
    margin: 0,
    textShadow: '0 2px 10px rgba(0,0,0,0.2)',
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
    margin: '10px 0 0 0',
  },
  cardsContainer: {
    display: 'flex',
    gap: 40,
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
    padding: '0 20px',
    zIndex: 10,
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    textAlign: 'center',
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
    zIndex: 10,
  },
};

export default LandDashboard;
