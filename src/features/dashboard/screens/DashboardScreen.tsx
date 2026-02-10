/**
 * DashboardScreen - Dashboard Unificado con Tarjetas Flip 3D
 *
 * Combina la interfaz visual del dashboard original (tarjetas flip, elementos flotantes)
 * con la funcionalidad completa del Control Center (gamificación, TCC, analytics).
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Brain,
  MessageCircle,
  RefreshCw,
  Play,
  Clock,
} from 'lucide-react';

// Componentes visuales del dashboard original
import { DashboardFlipCard } from '../components/_old/DashboardFlipCard';
import { FloatingElements } from '../../explore/components/FloatingElements';
import { ProgressSummaryCard } from '../components/_old/ProgressSummaryCard';

// Componentes del Control Center
import { TCCAssistant } from '../../control-center/components/TCCAssistant';
import { GamificationHeader, CelebrationToast } from '../../gamification';

// Tipos y servicios
import { MoodLevel, TCCTechnique, RouteType } from '../../../db/database';
import { getQuickDashboardStats } from '../../../services/PersonalAnalyticsService';
import {
  selectIntervention,
  TCC_TECHNIQUES_INFO,
  type InterventionSuggestion,
} from '../../../services/TCCEngine';

// ============================================================================
// TIPOS E INTERFACES
// ============================================================================

interface DashboardOption {
  id: string;
  icon: string;
  Imagen: string;
  title: string;
  color: string;
  route: string;
  illustration: React.ReactNode;
  description: string;
}

interface DashboardStats {
  todayPoints: number;
  weeklyPoints: number;
  weeklyGoal: number;
  weeklyProgress: number;
  currentStreak: number;
  wellnessScore: number;
  topTechnique: TCCTechnique | null;
}

// ============================================================================
// CONSTANTES
// ============================================================================

const MOOD_OPTIONS: Array<{
  value: MoodLevel;
  emoji: string;
  label: string;
  color: string;
}> = [
  { value: 'very_bad', emoji: '😔', label: 'Muy mal', color: '#e74c3c' },
  { value: 'bad', emoji: '😕', label: 'Mal', color: '#e67e22' },
  { value: 'neutral', emoji: '😐', label: 'Normal', color: '#f39c12' },
  { value: 'good', emoji: '🙂', label: 'Bien', color: '#27ae60' },
  { value: 'very_good', emoji: '😊', label: 'Muy bien', color: '#2ecc71' },
];

// Opciones del dashboard con técnicas TCC
const DASHBOARD_OPTIONS: DashboardOption[] = [
  {
    id: 'detective',
    icon: 'pergamino',
    Imagen: 'pergamino.png',
    title: 'Detective de Pensamientos',
    color: 'from-purple-400 to-indigo-500',
    route: '/library/detective',
    illustration: <div className="text-6xl">🔍</div>,
    description: 'Analiza y transforma tus pensamientos negativos con técnicas de reestructuración cognitiva',
  },
  {
    id: 'analysis',
    icon: 'pergaminoenrrollado',
    Imagen: 'pergaminoenrrollado.png',
    title: 'Análisis ABC',
    color: 'from-indigo-400 to-purple-500',
    route: '/library/analysis',
    illustration: <div className="text-6xl">🔬</div>,
    description: 'Descubre los patrones detrás de tus emociones y comportamientos',
  },
  {
    id: 'experiment',
    icon: 'posima',
    Imagen: 'posima.png',
    title: 'Experimento Conductual',
    color: 'from-pink-400 to-rose-500',
    route: '/workshop/experiment',
    illustration: <div className="text-6xl">🧪</div>,
    description: 'Pon a prueba tus creencias con experimentos seguros y controlados',
  },
  {
    id: 'compassion',
    icon: 'florloto',
    Imagen: 'florloto.png',
    title: 'Autocompasión',
    color: 'from-emerald-400 to-teal-500',
    route: '/library/compassion',
    illustration: <div className="text-6xl">💚</div>,
    description: 'Cultiva una relación amable y comprensiva contigo mismo',
  },
  {
    id: 'relaxation',
    icon: 'vela',
    Imagen: 'vela.png',
    title: 'Relajación',
    color: 'from-cyan-400 to-blue-500',
    route: '/relax',
    illustration: <div className="text-6xl">🧘</div>,
    description: 'Técnicas de respiración y relajación para calmar tu mente',
  },
  {
    id: 'exposure',
    icon: 'relojarena',
    Imagen: 'relojarena.png',
    title: 'Exposición Gradual',
    color: 'from-orange-400 to-amber-500',
    route: '/workshop/exposure',
    illustration: <div className="text-6xl">🪜</div>,
    description: 'Enfrenta tus miedos paso a paso con un plan seguro',
  },
  {
    id: 'problem-solving',
    icon: 'puzzle',
    Imagen: 'puzzle.png',
    title: 'Resolución de Problemas',
    color: 'from-yellow-400 to-orange-500',
    route: '/workshop/problem-solving',
    illustration: <div className="text-6xl">🧩</div>,
    description: 'Aprende a abordar problemas de forma estructurada y efectiva',
  },
  {
    id: 'micro-session',
    icon: 'brillo portal',
    Imagen: 'brillo portal.png',
    title: 'Micro-sesión',
    color: 'from-teal-400 to-cyan-500',
    route: '/micro-session',
    illustration: <div className="text-6xl">⚡</div>,
    description: 'Ejercicios rápidos de 1-3 minutos para cualquier momento',
  },
  {
    id: 'tasks',
    icon: 'libroviejo',
    Imagen: 'libroviejo.png',
    title: 'Mis Tareas',
    color: 'from-violet-400 to-purple-500',
    route: '/my-tasks',
    illustration: <div className="text-6xl">📋</div>,
    description: 'Gestiona y completa tus tareas con técnicas de activación conductual',
  },
  {
    id: 'schedule',
    icon: 'juegoconstruccion',
    Imagen: 'juegoconstruccion.png',
    title: 'Planificar',
    color: 'from-blue-400 to-indigo-500',
    route: '/workshop/schedule',
    illustration: <div className="text-6xl">📅</div>,
    description: 'Crea un plan estructurado para tu día con técnicas TCC',
  },
];

// Mapeo de mood a ruta guiada
const MOOD_TO_GUIDED_ROUTE: Record<MoodLevel, { route: string; label: string }> = {
  very_bad: { route: '/route/overwhelmed', label: 'Micro-tarea para abrumado' },
  bad: { route: '/route/overwhelmed', label: 'Micro-tarea suave' },
  neutral: { route: '/route/hardtostart', label: 'Ayuda para empezar' },
  good: { route: '/route/haveenergy', label: 'Tarea con energía' },
  very_good: { route: '/route/good', label: 'Desafío motivado' },
};

// ============================================================================
// COMPONENTES AUXILIARES
// ============================================================================

const MoodSelector: React.FC<{
  selectedMood: MoodLevel;
  onMoodChange: (mood: MoodLevel) => void;
}> = ({ selectedMood, onMoodChange }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: 0.1 }}
    className="bg-white/90 backdrop-blur-sm rounded-2xl p-4 shadow-sm mb-4"
  >
    <p className="text-center text-gray-600 mb-3 font-medium">¿Cómo te sientes ahora?</p>
    <div className="flex justify-center gap-3">
      {MOOD_OPTIONS.map((mood) => (
        <motion.button
          key={mood.value}
          type="button"
          onClick={() => onMoodChange(mood.value)}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          className={`
            w-12 h-12 rounded-full flex items-center justify-center text-2xl
            transition-all duration-200 border-2
            ${selectedMood === mood.value
              ? 'border-purple-500 bg-purple-50 shadow-md'
              : 'border-transparent bg-gray-50 hover:bg-gray-100'
            }
          `}
          title={mood.label}
        >
          {mood.emoji}
        </motion.button>
      ))}
    </div>
  </motion.div>
);

const RecommendationBanner: React.FC<{
  suggestion: InterventionSuggestion | null;
  selectedMood: MoodLevel;
  onStartTechnique: () => void;
  onStartGuidedTask: () => void;
  onRefresh: () => void;
  loading: boolean;
}> = ({ suggestion, selectedMood, onStartTechnique, onStartGuidedTask, onRefresh, loading }) => {
  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl p-5 text-white mb-4 flex items-center justify-center min-h-[100px]"
      >
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        >
          <RefreshCw className="w-8 h-8" />
        </motion.div>
      </motion.div>
    );
  }

  const technique = suggestion ? TCC_TECHNIQUES_INFO[suggestion.technique] : null;
  const guidedRoute = MOOD_TO_GUIDED_ROUTE[selectedMood];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="mb-4"
    >
      {/* Tarea Guiada */}
      <div className="bg-gradient-to-br from-emerald-500 via-teal-500 to-emerald-600 rounded-2xl p-5 text-white shadow-lg mb-3">
        <div className="flex items-center gap-3 mb-3">
          <span className="text-4xl">🎯</span>
          <div className="flex-1">
            <h3 className="font-bold text-lg">Empezar con una tarea</h3>
            <p className="text-white/80 text-sm">{guidedRoute.label}</p>
          </div>
        </div>
        <motion.button
          type="button"
          onClick={onStartGuidedTask}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="w-full bg-white text-emerald-600 font-semibold py-3 rounded-xl flex items-center justify-center gap-2 shadow-md"
        >
          <Play className="w-5 h-5" />
          Comenzar tarea guiada
        </motion.button>
      </div>

      {/* Técnica TCC */}
      {technique && (
        <div className="bg-gradient-to-br from-purple-500 via-indigo-500 to-purple-600 rounded-2xl p-4 text-white shadow-lg">
          <div className="flex items-start justify-between mb-2">
            <div className="flex items-center gap-3">
              <span className="text-3xl">{technique.emoji}</span>
              <div>
                <h4 className="font-semibold">{technique.name}</h4>
                <p className="text-white/80 text-xs flex items-center gap-2">
                  <Clock className="w-3 h-3" />
                  {technique.durationMinutes} min
                </p>
              </div>
            </div>
            <motion.button
              type="button"
              onClick={onRefresh}
              whileHover={{ rotate: 180 }}
              className="p-1.5 hover:bg-white/10 rounded-full transition-colors"
              title="Ver otra técnica"
            >
              <RefreshCw className="w-4 h-4" />
            </motion.button>
          </div>
          <motion.button
            type="button"
            onClick={onStartTechnique}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full bg-white/20 hover:bg-white/30 text-white font-medium py-2.5 rounded-xl flex items-center justify-center gap-2 transition-colors"
          >
            <Brain className="w-4 h-4" />
            Usar técnica TCC
          </motion.button>
        </div>
      )}
    </motion.div>
  );
};

// ============================================================================
// COMPONENTE PRINCIPAL
// ============================================================================

export const DashboardScreen: React.FC = () => {
  const navigate = useNavigate();
  const userId = 'default-user'; // TODO: Obtener de contexto de auth

  // Estado
  const [selectedMood, setSelectedMood] = useState<MoodLevel>('neutral');
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  const [stats, setStats] = useState<DashboardStats>({
    todayPoints: 0,
    weeklyPoints: 0,
    weeklyGoal: 100,
    weeklyProgress: 0,
    currentStreak: 0,
    wellnessScore: 50,
    topTechnique: null,
  });
  const [suggestion, setSuggestion] = useState<InterventionSuggestion | null>(null);
  const [loading, setLoading] = useState(true);

  // Cargar datos iniciales
  useEffect(() => {
    loadDashboardData();
  }, []);

  // Actualizar recomendación cuando cambia el mood
  useEffect(() => {
    updateRecommendation();
  }, [selectedMood]);

  const loadDashboardData = async () => {
    try {
      const dashboardStats = await getQuickDashboardStats(userId);
      setStats({
        todayPoints: dashboardStats.todayPoints,
        weeklyPoints: dashboardStats.weeklyPoints,
        weeklyGoal: dashboardStats.weeklyGoal,
        weeklyProgress: dashboardStats.weeklyProgress,
        currentStreak: dashboardStats.currentStreak,
        wellnessScore: dashboardStats.wellnessScore,
        topTechnique: dashboardStats.topTechnique,
      });
    } catch (error) {
      console.error('Error loading dashboard stats:', error);
    }
  };

  const updateRecommendation = async () => {
    setLoading(true);
    try {
      const routeMap: Record<MoodLevel, RouteType> = {
        very_bad: 'overwhelmed',
        bad: 'overwhelmed',
        neutral: 'hardtostart',
        good: 'tengoalgodeenergia',
        very_good: 'good',
      };

      const route = routeMap[selectedMood];

      const interventionSuggestion = await selectIntervention({
        userId,
        currentRoute: route,
        currentMood: selectedMood,
        currentEnergy: selectedMood === 'very_bad' ? 'very_low' : selectedMood === 'bad' ? 'low' : 'medium',
        timeOfDay: getCurrentTimeSlot(),
        detectedBarriers: [],
      });

      setSuggestion(interventionSuggestion);
    } catch (error) {
      console.error('Error updating recommendation:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStartTechnique = () => {
    if (suggestion) {
      const routes: Record<TCCTechnique, string> = {
        behavioral_activation: '/route/overwhelmed',
        gradual_exposure: '/workshop/exposure',
        cognitive_restructuring: '/library/detective',
        activity_scheduling: '/workshop/schedule',
        functional_analysis: '/library/analysis',
        micro_tasks: '/my-tasks',
        momentum_building: '/route/hardtostart',
        self_compassion: '/library/compassion',
        problem_solving: '/workshop/problem-solving',
        relaxation: '/relax',
      };
      navigate(routes[suggestion.technique] || '/');
    }
  };

  const handleStartGuidedTask = () => {
    const guidedRoute = MOOD_TO_GUIDED_ROUTE[selectedMood];
    navigate(guidedRoute.route);
  };

  const handleCardClick = (route: string) => {
    navigate(route);
  };

  function getCurrentTimeSlot(): 'morning' | 'afternoon' | 'evening' | 'night' {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return 'morning';
    if (hour >= 12 && hour < 17) return 'afternoon';
    if (hour >= 17 && hour < 21) return 'evening';
    return 'night';
  }

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-purple-50 via-indigo-50 to-blue-50 overflow-x-hidden pb-20">
      {/* Fondo con elementos flotantes */}
      <FloatingElements />

      {/* Header con gradiente */}
      <div className="bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-700 pt-12 pb-6 px-4 rounded-b-3xl shadow-lg">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center text-white mb-2"
        >
          <h1 className="text-2xl font-bold">Mi Centro de Control</h1>
          <p className="text-white/80 text-sm">Elige una técnica para comenzar</p>
        </motion.div>
      </div>

      {/* Toast de celebración */}
      <CelebrationToast position="top" />

      {/* Contenido principal */}
      <div className="px-4 -mt-4">
        {/* Sistema de gamificación */}
        <GamificationHeader showProgress={true} />

        {/* Selector de mood */}
        <MoodSelector selectedMood={selectedMood} onMoodChange={setSelectedMood} />

        {/* Banner de recomendación */}
        <RecommendationBanner
          suggestion={suggestion}
          selectedMood={selectedMood}
          onStartTechnique={handleStartTechnique}
          onStartGuidedTask={handleStartGuidedTask}
          onRefresh={updateRecommendation}
          loading={loading}
        />

        {/* Resumen de progreso */}
        <ProgressSummaryCard />

        {/* Grid de tarjetas flip 3D */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-4"
        >
          <h3 className="text-gray-700 font-semibold mb-3 flex items-center gap-2">
            <Brain className="w-5 h-5 text-purple-500" />
            Herramientas TCC
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {DASHBOARD_OPTIONS.map((option, index) => (
              <DashboardFlipCard
                key={option.id}
                {...option}
                index={index}
                onHover={() => setHoveredCard(option.id)}
                onLeave={() => setHoveredCard(null)}
                onBackAction={() => handleCardClick(option.route)}
              />
            ))}
          </div>
        </motion.div>

        {/* Espaciado inferior */}
        <div className="h-24" />
      </div>

      {/* Botón Flotante - Asistente TCC */}
      <motion.button
        type="button"
        onClick={() => setIsAssistantOpen(true)}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.6, type: 'spring', stiffness: 300 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        className="fixed bottom-20 right-4 w-14 h-14 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-full shadow-lg flex items-center justify-center z-40"
      >
        <MessageCircle className="w-6 h-6 text-white" />
        <span className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full border-2 border-white" />
      </motion.button>

      {/* Modal del Asistente TCC */}
      <TCCAssistant
        isOpen={isAssistantOpen}
        onClose={() => setIsAssistantOpen(false)}
      />
    </div>
  );
};

