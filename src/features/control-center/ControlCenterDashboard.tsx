/**
 * ControlCenterDashboard - Centro de Control Personal
 *
 * Dashboard unificado que reemplaza LandDashboard y DashboardScreen.
 * Proporciona acceso intuitivo a todas las funcionalidades TCC con:
 * - Selector de estado emocional prominente
 * - Recomendación TCC personalizada
 * - Acceso a todas las técnicas
 * - Gamificación en tiempo real
 * - Accesos rápidos
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

// Componente de Asistente TCC
 import { TCCAssistant } from './components/TCCAssistant';

// Sistema de Gamificación Unificado
import { GamificationHeader, CelebrationToast } from '../gamification';

import { MoodLevel, TCCTechnique, RouteType } from '../../db/database';
import { getQuickDashboardStats } from '../../services/PersonalAnalyticsService';
import {
  getRecommendedMicroSessions,
  getMicroSession,
  type MicroSessionType,
} from '../../services/MicroSessionService';
import {
  selectIntervention,
  TCC_TECHNIQUES_INFO,
  type InterventionSuggestion,
} from '../../services/TCCEngine';
import { ArrowBigLeftDash, BarChart3, BookOpen, Brain, Calendar, ChevronRight, Clock, Flame, Heart, ListTodo, MessageCircle, Play, RefreshCw, Sparkles, Target, TrendingUp, Zap } from 'lucide-react';

// ============================================================================
// TIPOS
// ============================================================================

interface DashboardStats {
  todayPoints: number;
  weeklyPoints: number;
  weeklyGoal: number;
  weeklyProgress: number;
  currentStreak: number;
  wellnessScore: number;
  topTechnique: TCCTechnique | null;
}

interface TechniqueCard {
  id: TCCTechnique | 'micro_session' | 'behavioral_experiment';
  name: string;
  emoji: string;
  description: string;
  route: string;
  color: string;
  category: 'intervene' | 'analyze' | 'relax' | 'track';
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

const TECHNIQUE_CARDS: TechniqueCard[] = [
  // Intervenir
  {
    id: 'cognitive_restructuring',
    name: 'Detective',
    emoji: '🔍',
    description: 'Analiza tus pensamientos',
    route: '/library/detective',
    color: '#667eea',
    category: 'intervene',
  },
  {
    id: 'functional_analysis',
    name: 'Análisis ABC',
    emoji: '🔬',
    description: 'Entiende tus patrones',
    route: '/library/analysis',
    color: '#764ba2',
    category: 'analyze',
  },
  {
    id: 'behavioral_experiment' as any,
    name: 'Experimento',
    emoji: '🧪',
    description: 'Prueba tus creencias',
    route: '/workshop/experiment',
    color: '#f093fb',
    category: 'intervene',
  },
  {
    id: 'self_compassion',
    name: 'Autocompasión',
    emoji: '💚',
    description: 'Sé amable contigo',
    route: '/library/compassion',
    color: '#4facfe',
    category: 'relax',
  },
  {
    id: 'relaxation',
    name: 'Relajación',
    emoji: '🧘',
    description: 'Técnicas de calma',
    route: '/relax',
    color: '#43e97b',
    category: 'relax',
  },
  {
    id: 'gradual_exposure',
    name: 'Exposición',
    emoji: '🪜',
    description: 'Supera tus miedos',
    route: '/workshop/exposure',
    color: '#fa709a',
    category: 'intervene',
  },
  {
    id: 'problem_solving',
    name: 'Resolver',
    emoji: '🧩',
    description: 'Soluciona problemas',
    route: '/workshop/problem-solving',
    color: '#fee140',
    category: 'analyze',
  },
  {
    id: 'micro_session' as any,
    name: 'Micro-sesión',
    emoji: '⚡',
    description: '1-3 minutos',
    route: '/micro-session',
    color: '#a8edea',
    category: 'relax',
  },
];

const QUICK_ACTIONS = [
  { id: 'lab', icon: BookOpen, label: 'Laboratorio', route: '/lab', color: '#0ea5e9' },
  { id: 'tasks', icon: ListTodo, label: 'Mis Tareas', route: '/my-tasks', color: '#667eea' },
  { id: 'plan', icon: Calendar, label: 'Planificar', route: '/workshop/schedule', color: '#764ba2' },
  { id: 'progress', icon: BarChart3, label: 'Progreso', route: '/progress', color: '#4facfe' },
];

// Mapeo de mood a ruta de tarea guiada
const MOOD_TO_GUIDED_ROUTE: Record<MoodLevel, { route: string; label: string; emoji: string }> = {
  very_bad: { route: '/route/overwhelmed', label: 'Micro-tarea para abrumado', emoji: '😰' },
  bad: { route: '/route/overwhelmed', label: 'Micro-tarea suave', emoji: '😓' },
  neutral: { route: '/route/hardtostart', label: 'Ayuda para empezar', emoji: '🚀' },
  good: { route: '/route/haveenergy', label: 'Tarea con energía', emoji: '⚡' },
  very_good: { route: '/route/good', label: 'Desafío motivado', emoji: '💪' },
};

// ============================================================================
// COMPONENTES AUXILIARES
// ============================================================================

const StatsBar: React.FC<{ stats: DashboardStats }> = ({ stats }) => (
  <motion.div
    initial={{ opacity: 0, y: -20 }}
    animate={{ opacity: 1, y: 0 }}
    className="flex justify-between items-center px-4 py-3 bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm mb-4"
  >
    <div className="flex items-center gap-2">
      <Flame className="w-5 h-5 text-orange-500" />
      <span className="font-semibold text-gray-800">{stats.currentStreak}</span>
      <span className="text-xs text-gray-500">días</span>
    </div>
    <div className="flex items-center gap-2">
      <Sparkles className="w-5 h-5 text-purple-500" />
      <span className="font-semibold text-gray-800">{stats.todayPoints}</span>
      <span className="text-xs text-gray-500">hoy</span>
    </div>
    <div className="flex items-center gap-2">
      <Target className="w-5 h-5 text-green-500" />
      <span className="font-semibold text-gray-800">{Math.round(stats.weeklyProgress)}%</span>
      <span className="text-xs text-gray-500">meta</span>
    </div>
  </motion.div>
);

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
    <p className="text-center text-gray-600 mb-3 font-medium">¿Cómo te sientes?</p>
    <div className="flex justify-center gap-3">
      {MOOD_OPTIONS.map((mood) => (
        <motion.button
          key={mood.value}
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

const RecommendationCard: React.FC<{
  suggestion: InterventionSuggestion | null;
  microSession: MicroSessionType | null;
  selectedMood: MoodLevel;
  onStartTechnique: () => void;
  onStartGuidedTask: () => void;
  onRefresh: () => void;
  loading: boolean;
}> = ({ suggestion, microSession, selectedMood, onStartTechnique, onStartGuidedTask, onRefresh, loading }) => {
  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl p-5 text-white mb-4"
      >
        <div className="flex items-center justify-center h-24">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          >
            <RefreshCw className="w-8 h-8" />
          </motion.div>
        </div>
      </motion.div>
    );
  }

  const technique = suggestion ? TCC_TECHNIQUES_INFO[suggestion.technique] : null;
  const guidedRoute = MOOD_TO_GUIDED_ROUTE[selectedMood];

  const displayName = technique?.name || 'Técnica recomendada';
  const displayEmoji = technique?.emoji || '✨';
  const displayDuration = technique?.durationMinutes || 5;
  const displayConfidence = suggestion?.confidence || 75;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="mb-4"
    >
      {/* Opción 1: Tarea Guiada (Principal) */}
      <div className="bg-gradient-to-br from-emerald-500 via-teal-500 to-emerald-600 rounded-2xl p-5 text-white shadow-lg mb-3">
        <div className="flex items-center gap-3 mb-3">
          <span className="text-4xl">{guidedRoute.emoji}</span>
          <div className="flex-1">
            <h3 className="font-bold text-lg">Empezar con una tarea</h3>
            <p className="text-white/80 text-sm">
              {guidedRoute.label} • Validación + Timer + Feedback
            </p>
          </div>
        </div>

        <p className="text-white/90 text-sm mb-4 bg-white/10 rounded-xl p-3">
          💡 Te guiaré paso a paso con una micro-tarea adaptada a cómo te sientes ahora
        </p>

        <motion.button
          onClick={onStartGuidedTask}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="w-full bg-white text-emerald-600 font-semibold py-3 rounded-xl flex items-center justify-center gap-2 shadow-md"
        >
          <Play className="w-5 h-5" />
          Comenzar tarea guiada
        </motion.button>
      </div>

      {/* Opción 2: Técnica TCC */}
      <div className="bg-gradient-to-br from-purple-500 via-indigo-500 to-purple-600 rounded-2xl p-4 text-white shadow-lg">
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-center gap-3">
            <span className="text-3xl">{displayEmoji}</span>
            <div>
              <h3 className="font-semibold">{displayName}</h3>
              <p className="text-white/80 text-xs flex items-center gap-2">
                <Clock className="w-3 h-3" />
                {displayDuration} min
                <span className="bg-white/20 px-2 py-0.5 rounded-full text-xs">
                  {Math.round(displayConfidence * 100)}% efectivo
                </span>
              </p>
            </div>
          </div>
          <motion.button
            onClick={onRefresh}
            whileHover={{ rotate: 180 }}
            className="p-1.5 hover:bg-white/10 rounded-full transition-colors"
            title="Ver otra técnica"
          >
            <RefreshCw className="w-4 h-4" />
          </motion.button>
        </div>

        <motion.button
          onClick={onStartTechnique}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="w-full bg-white/20 hover:bg-white/30 text-white font-medium py-2.5 rounded-xl flex items-center justify-center gap-2 transition-colors"
        >
          <Brain className="w-4 h-4" />
          Usar técnica TCC
        </motion.button>
      </div>
    </motion.div>
  );
};

const TechniqueGrid: React.FC<{
  techniques: TechniqueCard[];
  onSelect: (route: string) => void;
}> = ({ techniques, onSelect }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: 0.3 }}
    className="mb-4"
  >
    <h3 className="text-gray-700 font-semibold mb-3 flex items-center gap-2">
      <Brain className="w-5 h-5 text-purple-500" />
      Herramientas TCC
    </h3>
    <div className="grid grid-cols-4 gap-3">
      {techniques.map((tech, index) => (
        <motion.button
          key={tech.id}
          onClick={() => onSelect(tech.route)}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 + index * 0.05 }}
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.95 }}
          className="bg-white/90 backdrop-blur-sm rounded-xl p-3 flex flex-col items-center gap-1 shadow-sm hover:shadow-md transition-shadow"
        >
          <span className="text-2xl">{tech.emoji}</span>
          <span className="text-xs text-gray-700 font-medium text-center leading-tight">
            {tech.name}
          </span>
        </motion.button>
      ))}
    </div>
  </motion.div>
);

const QuickActions: React.FC<{
  actions: typeof QUICK_ACTIONS;
  onSelect: (route: string) => void;
}> = ({ actions, onSelect }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: 0.4 }}
    className="mb-4"
  >
    <h3 className="text-gray-700 font-semibold mb-3 flex items-center gap-2">
      <Zap className="w-5 h-5 text-yellow-500" />
      Acceso Rápido
    </h3>
    <div className="grid grid-cols-4 gap-3">
      {actions.map((action, index) => {
        const Icon = action.icon;
        return (
          <motion.button
            key={action.id}
            onClick={() => onSelect(action.route)}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 + index * 0.05 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="bg-white/90 backdrop-blur-sm rounded-xl p-3 flex flex-col items-center gap-2 shadow-sm"
          >
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center"
              style={{ backgroundColor: `${action.color}20` }}
            >
              <Icon className="w-5 h-5" style={{ color: action.color }} />
            </div>
            <span className="text-xs text-gray-700 font-medium">{action.label}</span>
          </motion.button>
        );
      })}
    </div>
  </motion.div>
);

const ProgressPreview: React.FC<{
  stats: DashboardStats;
  onViewMore: () => void;
}> = ({ stats, onViewMore }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: 0.5 }}
    className="bg-white/90 backdrop-blur-sm rounded-2xl p-4 shadow-sm"
  >
    <div className="flex items-center justify-between mb-3">
      <h3 className="text-gray-700 font-semibold flex items-center gap-2">
        <TrendingUp className="w-5 h-5 text-green-500" />
        Tu Progreso
      </h3>
      <motion.button
        onClick={onViewMore}
        whileHover={{ x: 3 }}
        className="text-purple-600 text-sm font-medium flex items-center gap-1"
      >
        Ver más
        <ChevronRight className="w-4 h-4" />
      </motion.button>
    </div>

    {/* Barra de progreso semanal */}
    <div className="mb-3">
      <div className="flex justify-between text-sm mb-1">
        <span className="text-gray-600">Meta semanal</span>
        <span className="text-gray-800 font-medium">
          {stats.weeklyPoints}/{stats.weeklyGoal} pts
        </span>
      </div>
      <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(stats.weeklyProgress, 100)}%` }}
          transition={{ delay: 0.6, duration: 0.8, ease: 'easeOut' }}
          className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full"
        />
      </div>
    </div>

    {/* Wellness Score */}
    <div className="flex items-center justify-between bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-3">
      <div className="flex items-center gap-2">
        <Heart className="w-5 h-5 text-green-500" />
        <span className="text-gray-700 font-medium">Bienestar</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-2xl font-bold text-green-600">{stats.wellnessScore}</span>
        <span className="text-gray-500 text-sm">/100</span>
      </div>
    </div>
  </motion.div>
);

// ============================================================================
// COMPONENTE PRINCIPAL
// ============================================================================

const ControlCenterDashboard: React.FC = () => {
  const navigate = useNavigate();
  const userId = 'default-user'; // TODO: Obtener de contexto de auth

  // Estado
  const [selectedMood, setSelectedMood] = useState<MoodLevel>('neutral');
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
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
  const [microSession, setMicroSession] = useState<MicroSessionType | null>(null);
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
      // Mapear mood a ruta
      const routeMap: Record<MoodLevel, RouteType> = {
        very_bad: 'overwhelmed',
        bad: 'overwhelmed',
        neutral: 'hardtostart',
        good: 'tengoalgodeenergia',
        very_good: 'good',
      };

      const route = routeMap[selectedMood];

      // Obtener sugerencia del motor TCC
      const interventionSuggestion = await selectIntervention({
        userId,
        currentRoute: route,
        currentMood: selectedMood,
        currentEnergy: selectedMood === 'very_bad' ? 'very_low' : selectedMood === 'bad' ? 'low' : 'medium',
        timeOfDay: getCurrentTimeSlot(),
        detectedBarriers: [],
      });

      setSuggestion(interventionSuggestion);

      // También obtener micro-sesión recomendada
      const microSessions = getRecommendedMicroSessions({
        mood: selectedMood,
        route,
        energyLevel: selectedMood === 'very_bad' ? 1 : selectedMood === 'bad' ? 2 : 3,
        availableSeconds: 180,
      });

      setMicroSession(microSessions[0]?.type || null);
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
    } else if (microSession) {
      navigate(`/micro-session/${microSession}`);
    }
  };

  const handleStartGuidedTask = () => {
    // Navegar a la ruta de tarea guiada según el mood actual
    const guidedRoute = MOOD_TO_GUIDED_ROUTE[selectedMood];
    navigate(guidedRoute.route);
  };

  const handleTechniqueSelect = (route: string) => {
    navigate(route);
  };

  const handleViewProgress = () => {
    navigate('/progress');
  };

  // Helper para obtener TimeSlot actual
  function getCurrentTimeSlot(): 'morning' | 'afternoon' | 'evening' | 'night' {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return 'morning';
    if (hour >= 12 && hour < 17) return 'afternoon';
    if (hour >= 17 && hour < 21) return 'evening';
    return 'night';
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-indigo-50 to-blue-50">
      {/* Header con gradiente */}
      <div className="bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-700 pt-12 pb-6 px-4 rounded-b-3xl shadow-lg">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center text-white mb-2"
        >
          <h1 className="text-2xl font-bold">Centro de Control</h1>
          <p className="text-white/80 text-sm">Tu espacio de bienestar personal</p>
        </motion.div>
      </div>

      {/* Toast de celebración global */}
      <CelebrationToast position="top" />

      {/* Contenido principal */}
      <div className="px-4 -mt-4">
        {/* Gamification Header - Sistema unificado */}
        <GamificationHeader showProgress={true} />

        {/* Mood Selector */}
        <MoodSelector selectedMood={selectedMood} onMoodChange={setSelectedMood} />

        {/* Recommendation Card - Tarea Guiada + Técnica TCC */}
        <RecommendationCard
          suggestion={suggestion}
          microSession={microSession}
          selectedMood={selectedMood}
          onStartTechnique={handleStartTechnique}
          onStartGuidedTask={handleStartGuidedTask}
          onRefresh={updateRecommendation}
          loading={loading}
        />

        {/* Technique Grid */}
        <TechniqueGrid
          techniques={TECHNIQUE_CARDS}
          onSelect={handleTechniqueSelect}
        />

        {/* Quick Actions */}
        <QuickActions
          actions={QUICK_ACTIONS}
          onSelect={handleTechniqueSelect}
        />

        {/* Progress Preview */}
        <ProgressPreview stats={stats} onViewMore={handleViewProgress} />

        {/* Espaciado inferior para navegación */}
        <div className="h-24" />
      </div>

      {/* Botón Flotante - Asistente TCC */}
      <motion.button
        onClick={() => setIsAssistantOpen(true)}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.6, type: 'spring', stiffness: 300 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        className="fixed bottom-20 right-4 w-14 h-14 bg-gradient-to-r from-purple-600 to-indigo-600
          rounded-full shadow-lg flex items-center justify-center z-40"
      >
        <MessageCircle className="w-6 h-6 text-white" />
        <span className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full border-2 border-white" />
      </motion.button>

      {/* Tooltip del botón flotante */}
      <AnimatePresence>
        {!isAssistantOpen && (
          <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            transition={{ delay: 1 }}
            className="fixed bottom-22 right-20 bg-gray-800 text-white text-xs px-3 py-1.5 rounded-lg shadow-lg z-40"
          >
            ¿Necesitas ayuda?
            <div className="absolute right-[-6px] top-1/2 -translate-y-1/2 w-0 h-0
              border-t-4 border-b-4 border-l-6
              border-t-transparent border-b-transparent border-l-gray-800" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal del Asistente TCC */}
      <TCCAssistant
        isOpen={isAssistantOpen}
        onClose={() => setIsAssistantOpen(false)}
      />
    </div>
  );
};

export default ControlCenterDashboard;
