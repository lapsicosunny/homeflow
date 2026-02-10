import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Flame, Target } from 'lucide-react';
import { getWeeklyProgress } from '../../../../db/operations/userProgress';
import { useAppStore } from '../../../../shared/store';

// Este componente puede ser conectado con el store real después
// Por ahora usa datos de ejemplo


export const ProgressSummaryCard: React.FC = () => {
  const userId = useAppStore(state => state.userId);
  const [weeklyProgress, setWeeklyProgress] = useState(0);
  const [weeklyGoal, setWeeklyGoal] = useState(0);
  const [weeklyPercentage, setWeeklyPercentage] = useState(0);
  // TODO: conectar tasksCompletedToday y currentStreak si existen endpoints
  const tasksCompletedToday: number = 3;
  const currentStreak: number = 5;

  useEffect(() => {
    if (!userId) return;
    getWeeklyProgress(userId).then(data => {
      setWeeklyProgress(data.weeklyPoints);
      setWeeklyGoal(data.weeklyGoal);
      setWeeklyPercentage(Math.round(data.percentage));
    });
  }, [userId]);

  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -2 }}
      className="bg-white rounded-3xl shadow-xl p-6 max-w-md mx-auto border-2 border-primary-100"
    >
      {/* Header */}
      <div className="text-center mb-4">
        <h3 className="text-lg font-bold text-gray-800 mb-1">
          Tu progreso hoy
        </h3>
        <p className="text-sm text-gray-500">
          Cada paso cuenta 💙
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        {/* Tareas hoy */}
        <motion.div
          whileHover={{ scale: 1.05 }}
          className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-3 text-center"
        >
          <motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Trophy className="w-6 h-6 text-blue-600 mx-auto mb-1" />
          </motion.div>
          <p className="text-2xl font-bold text-blue-700">{tasksCompletedToday}</p>
          <p className="text-xs text-blue-600 font-medium">hoy</p>
        </motion.div>

        {/* Racha */}
        <motion.div
          whileHover={{ scale: 1.05 }}
          className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-3 text-center"
        >
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            <Flame className="w-6 h-6 text-orange-600 mx-auto mb-1" />
          </motion.div>
          <p className="text-2xl font-bold text-orange-700">{currentStreak}</p>
          <p className="text-xs text-orange-600 font-medium">días</p>
        </motion.div>

        {/* Meta semanal */}
        <motion.div
          whileHover={{ scale: 1.05 }}
          className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-3 text-center"
        >
          <Target className="w-6 h-6 text-green-600 mx-auto mb-1" />
          <p className="text-2xl font-bold text-green-700">{weeklyPercentage}%</p>
          <p className="text-xs text-green-600 font-medium">semanal</p>
        </motion.div>
      </div>

      {/* Barra de progreso semanal */}
      <div className="bg-gray-100 rounded-full h-3 overflow-hidden mb-2">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${weeklyPercentage}%` }}
          transition={{ duration: 1, delay: 0.5, type: "spring" }}
          className="h-full bg-gradient-to-r from-primary-400 to-primary-600 rounded-full relative"
        >
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
            animate={{ x: ["-100%", "200%"] }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          />
        </motion.div>
      </div>

      <p className="text-xs text-center text-gray-500">
        {weeklyProgress} de {weeklyGoal} tareas esta semana
      </p>

      {/* Mensaje motivacional */}
      {tasksCompletedToday > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="mt-4 bg-sage-50 rounded-xl p-3 text-center"
        >
          <p className="text-sm text-sage-800 font-medium">
            {tasksCompletedToday === 1 && "¡Buen comienzo! 💚"}
            {tasksCompletedToday === 2 && "¡Vas por buen camino! 🌟"}
            {tasksCompletedToday >= 3 && "¡Increíble día! ✨"}
          </p>
        </motion.div>
      )}
    </motion.div>
  );
};