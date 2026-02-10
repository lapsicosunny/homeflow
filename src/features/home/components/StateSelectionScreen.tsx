import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Grid, ChevronDown, ChevronUp } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import type { UserIntention } from '../types';
import { ProgressSummary } from './ProgressSummary';
import { CreateCustomTaskModal } from '../../tasks/components/CreateCustomTaskModal';

interface StateOption {
  icon: string;
  title: string;
  subtitle: string;
  intention: UserIntention;
  route: string;
  color: string;
}

interface QuickAccess {
  icon: string;
  label: string;
  route: string;
  color: string;
}

// Opciones emocionales prioritarias
const emotionalOptions: StateOption[] = [
  {
    icon: '🤯',
    title: 'Estoy abrumado/a',
    subtitle: 'No sé ni por dónde empezar',
    intention: 'overwhelmed',
    route: '/flow/overwhelmed',
    color: 'from-red-100 to-red-50 border-red-200 hover:border-red-400',
  },
  {
    icon: '😓',
    title: 'Me cuesta arrancar',
    subtitle: 'Sé que debo pero no puedo',
    intention: 'hard_to_start',
    route: '/flow/hard-to-start',
    color: 'from-purple-100 to-purple-50 border-purple-200 hover:border-purple-400',
  },
  {
    icon: '⚡',
    title: 'Tengo algo de energía',
    subtitle: '¿Qué puedo hacer?',
    intention: 'have_energy',
    route: '/flow/energy',
    color: 'from-yellow-100 to-yellow-50 border-yellow-200 hover:border-yellow-400',
  },
  {
    icon: '📝',
    title: 'Necesito planificar',
    subtitle: 'Organizar qué hacer',
    intention: 'need_planning',
    route: '/flow/planning',
    color: 'from-blue-100 to-blue-50 border-blue-200 hover:border-blue-400',
  },
  {
    icon: '🛒',
    title: 'Hacer la compra',
    subtitle: 'Lista y organización',
    intention: 'need_shopping',
    route: '/flow/shopping',
    color: 'from-green-100 to-green-50 border-green-200 hover:border-green-400',
  },
];

// Opciones funcionales secundarias
const functionalOptions: StateOption[] = [
  {
    icon: '✅',
    title: 'Ver mi progreso',
    subtitle: 'Mis logros y racha',
    intention: 'see_progress',
    route: '/progress',
    color: 'from-sage-100 to-sage-50 border-sage-200 hover:border-sage-400',
  },
  {
    icon: '🏠',
    title: 'Ver mi hogar',
    subtitle: 'Estado de cada habitación',
    intention: 'see_home',
    route: '/rooms',
    color: 'from-indigo-100 to-indigo-50 border-indigo-200 hover:border-indigo-400',
  },
  {
    icon: '📚',
    title: 'Aprender',
    subtitle: 'Tips y estrategias TCC',
    intention: 'learn',
    route: '/learn',
    color: 'from-pink-100 to-pink-50 border-pink-200 hover:border-pink-400',
  },
  {
    icon: '⭐',
    title: 'Mis Tareas',
    subtitle: 'Gestionar tareas personalizadas',
    intention: 'my_tasks',
    route: '/my-tasks',
    color: 'from-amber-100 to-amber-50 border-amber-200 hover:border-amber-400',
  },
];

const quickAccesses: QuickAccess[] = [
  {
    icon: '✅',
    label: 'Progreso',
    route: '/progress',
    color: 'from-sage-100 to-sage-50 border-sage-200 hover:border-sage-400',
  },
  {
    icon: '🏠',
    label: 'Mi Hogar',
    route: '/rooms',
    color: 'from-indigo-100 to-indigo-50 border-indigo-200 hover:border-indigo-400',
  },
  {
    icon: '📚',
    label: 'Aprender',
    route: '/learn',
    color: 'from-pink-100 to-pink-50 border-pink-200 hover:border-pink-400',
  },
  {
    icon: '⭐',
    label: 'Mis Tareas',
    route: '/my-tasks',
    color: 'from-amber-100 to-amber-50 border-amber-200 hover:border-amber-400',
  },
];

export const StateSelectionScreen: React.FC = () => {
  const navigate = useNavigate();
  const [showCreateTaskModal, setShowCreateTaskModal] = useState(false);
  const [showQuickAccessModal, setShowQuickAccessModal] = useState(false);
  const [showProgress, setShowProgress] = useState(false);
  const [searchParams] = useSearchParams();

  const mode = searchParams.get('mode') || 'full';
  const displayOptions = mode === 'simple'
    ? emotionalOptions
    : [...emotionalOptions, ...functionalOptions];

  const handleQuickAccess = (access: QuickAccess) => {
    setShowQuickAccessModal(false);
    navigate(access.route);
  };

  const handleTaskCreated = () => {
    setShowCreateTaskModal(false);
  };

  const handleSelect = (option: StateOption) => {
    navigate(option.route);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-sage-50 p-4">
      <div className="max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center pt-8 pb-6"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.1 }}
            className="text-6xl mb-4"
          >
            🏠
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-3xl font-bold text-gray-800 mb-3"
          >
            ¿Cómo te sientes hoy?
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-lg text-gray-600"
          >
            {mode === 'simple'
              ? 'Elige lo que mejor encaja contigo'
              : 'Selecciona una opción para continuar'}
          </motion.p>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-lg text-gray-600"
          >
            Tus tareas se adaptarán a tu estado
          </motion.p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mb-6"
        >
          <button
            onClick={() => setShowProgress(!showProgress)}
            className="w-full flex items-center justify-between px-4 py-3 bg-white rounded-lg shadow-sm hover:shadow-md transition-all border-2 border-gray-100"
          >
            <span className="text-sm font-medium text-gray-700">
              {showProgress ? 'Ocultar progreso' : 'Ver mi progreso'}
            </span>
            {showProgress ? (
              <ChevronUp className="w-5 h-5 text-gray-400" />
            ) : (
              <ChevronDown className="w-5 h-5 text-gray-400" />
            )}
          </button>
          <AnimatePresence>
            {showProgress && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <div className="pt-4">
                  <ProgressSummary />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <div className="grid grid-cols-1 gap-4 mb-8">
          {displayOptions.map((option, index) => (
            <motion.button
              key={option.intention + index}
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 + index * 0.1 }}
              whileHover={{ scale: 1.02, x: 5 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleSelect(option)}
              className={`
                w-full bg-gradient-to-br ${option.color}
                border-2 rounded-2xl p-6 text-left
                transition-all duration-200 shadow-sm hover:shadow-lg
              `}
            >
              <div className="flex items-center gap-4">
                <span className="text-5xl">{option.icon}</span>
                <div className="flex-1">
                  <h3 className="font-bold text-gray-800 text-xl mb-1">
                    {option.title}
                  </h3>
                  <p className="text-gray-600 text-sm">{option.subtitle}</p>
                </div>
              </div>
            </motion.button>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
          className="text-center"
        >
          <button
            onClick={() => setShowQuickAccessModal(true)}
            className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-700 transition-colors text-sm"
          >
            <Grid className="w-4 h-4" />
            <span>Ir directo a...</span>
          </button>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="text-center text-sm text-gray-400 mt-8"
        >
          Cada día es diferente. Tus tareas se adaptan a ti.
        </motion.p>
      </div>

      <motion.button
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ delay: 0.8, type: 'spring', stiffness: 260, damping: 20 }}
        whileHover={{ scale: 1.1, rotate: 90 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setShowCreateTaskModal(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-primary-600 hover:bg-primary-700 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center z-50"
        aria-label="Crear tarea personalizada"
      >
        <Plus className="w-6 h-6" />
      </motion.button>

      <CreateCustomTaskModal
        isOpen={showCreateTaskModal}
        onClose={() => setShowCreateTaskModal(false)}
        onSuccess={handleTaskCreated}
      />

      <AnimatePresence>
        {showQuickAccessModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowQuickAccessModal(false)}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl"
            >
              <h3 className="text-2xl font-bold text-gray-800 mb-2">Accesos directos</h3>
              <p className="text-gray-600 mb-6 text-sm">Ve directamente a donde necesites</p>

              <div className="grid grid-cols-2 gap-3">
                {quickAccesses.map((access, index) => (
                  <motion.button
                    key={access.route}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.05 }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleQuickAccess(access)}
                    className={`
                      bg-gradient-to-br ${access.color}
                      border-2 rounded-xl p-4 text-center
                      transition-all duration-200 shadow-sm hover:shadow-md
                    `}
                  >
                    <div className="text-3xl mb-2">{access.icon}</div>
                    <div className="text-sm font-medium text-gray-800">{access.label}</div>
                  </motion.button>
                ))}
              </div>

              <button
                onClick={() => setShowQuickAccessModal(false)}
                className="mt-6 w-full py-3 text-gray-600 hover:text-gray-800 font-medium transition-colors"
              >
                Cancelar
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
