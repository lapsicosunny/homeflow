/**
 * LabDashboard - Mi Laboratorio Personal
 *
 * Centro de registro y análisis donde el usuario "estudia su propia mente".
 *
 * Funcionalidades:
 * - Acceso rápido a todas las hojas de registro
 * - Historial de registros con filtros
 * - Estadísticas y patrones detectados
 * - Insights de progreso
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  FlaskConical,
  BookOpen,
  TrendingUp,
  Calendar,
  Filter,
  Search,
  ChevronRight,
  Clock,
  Brain,
  Heart,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
  Plus,
} from 'lucide-react';

import { RECORD_TYPE_INFO, type RecordType, type LabRecord } from '../types';
import {
  EmotionRecordSheet,
  ThoughtRecordSheet,
  ABCRecordSheet,
  SituationRecordSheet,
  GratitudeRecordSheet,
  AchievementRecordSheet,
} from '../sheets';
import {
  LabService,
} from '../services/LabService';

// ============================================================================
// TIPOS
// ============================================================================

interface LabStats {
  totalRecords: number;
  thisWeek: number;
  streak: number;
  topEmotion: string | null;
  averageImprovement: number;
}

// ============================================================================
// COMPONENTE PRINCIPAL
// ============================================================================

const LabDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [activeSheet, setActiveSheet] = useState<RecordType | null>(null);
  const [records, setRecords] = useState<LabRecord[]>([]);
  const [stats, setStats] = useState<LabStats>({
    totalRecords: 0,
    thisWeek: 0,
    streak: 0,
    topEmotion: null,
    averageImprovement: 0,
  });
  const [filterType, setFilterType] = useState<RecordType | 'all'>('all');
  const [showFilters, setShowFilters] = useState(false);

  // Cargar datos al montar
  useEffect(() => {
    loadRecords();
    loadStats();
  }, []);

  const loadRecords = async () => {
    try {
      const allRecords = await LabService.getAllLabRecords('default-user');
      setRecords(allRecords);
    } catch (error) {
      console.error('Error loading records:', error);
      setRecords([]);
    }
  };

  const loadStats = async () => {
    try {
      const quickStats = await LabService.getQuickLabStats('default-user');
      setStats({
        totalRecords: quickStats.totalRecords,
        thisWeek: quickStats.thisWeek,
        streak: quickStats.streak,
        topEmotion: quickStats.topEmotion,
        averageImprovement: 0,
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const handleSaveRecord = async (record: any, type: RecordType) => {
    try {
      switch (type) {
        case 'emotion':
          await LabService.saveEmotionRecord(record);
          break;
        case 'thought':
          await LabService.saveThoughtRecordSheet(record);
          break;
        case 'abc':
          await LabService.saveABCRecord(record);
          break;
        case 'situation':
          await LabService.saveSituationRecord(record);
          break;
        case 'gratitude':
          await LabService.saveGratitudeRecord(record);
          break;
        case 'achievement':
          await LabService.saveAchievementRecord(record);
          break;
      }
      // Recargar después de guardar
      await loadRecords();
      await loadStats();
    } catch (error) {
      console.error('Error saving record:', error);
    }
  };

  const recordTypes = Object.entries(RECORD_TYPE_INFO) as [RecordType, typeof RECORD_TYPE_INFO[RecordType]][];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-700 via-slate-800 to-slate-900 pt-12 pb-6 px-4 rounded-b-3xl shadow-xl">
        <div className="flex items-center gap-3 mb-4">
          <button
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-white/10 rounded-full transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <FlaskConical className="w-6 h-6 text-cyan-400" />
              <h1 className="text-xl font-bold text-white">Mi Laboratorio</h1>
            </div>
            <p className="text-slate-300 text-sm mt-1">
              Donde estudias tu propia mente
            </p>
          </div>
        </div>

        {/* Stats rápidos */}
        <div className="grid grid-cols-3 gap-3 mt-4">
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 text-center">
            <p className="text-2xl font-bold text-white">{stats.totalRecords}</p>
            <p className="text-xs text-slate-300">Registros</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 text-center">
            <p className="text-2xl font-bold text-white">{stats.thisWeek}</p>
            <p className="text-xs text-slate-300">Esta semana</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 text-center">
            <p className="text-2xl font-bold text-white">{stats.streak}</p>
            <p className="text-xs text-slate-300">Racha días</p>
          </div>
        </div>
      </div>

      {/* Contenido */}
      <div className="px-4 -mt-4 pb-20">
        {/* Mensaje motivacional */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl p-4 shadow-sm mb-4"
        >
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-full flex items-center justify-center">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-gray-800 mb-1">¿Por qué registrar?</h3>
              <p className="text-sm text-gray-600">
                El acto de escribir obliga al cerebro a procesar las emociones de forma lógica.
                Ver un pensamiento escrito hace más fácil analizarlo como una hipótesis.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Grid de hojas de registro */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6"
        >
          <h2 className="text-gray-700 font-semibold mb-3 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-500" />
            Hojas de Registro
          </h2>

          <div className="grid grid-cols-2 gap-3">
            {recordTypes.map(([type, info], index) => (
              <motion.button
                key={type}
                onClick={() => setActiveSheet(type)}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 + index * 0.05 }}
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                className={`bg-gradient-to-br ${info.gradient} p-4 rounded-2xl text-white text-left shadow-md hover:shadow-lg transition-shadow`}
              >
                <span className="text-3xl block mb-2">{info.emoji}</span>
                <h3 className="font-semibold text-sm leading-tight">{info.name}</h3>
                <p className="text-white/80 text-xs mt-1 line-clamp-2">
                  {info.description}
                </p>
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Historial reciente */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-gray-700 font-semibold flex items-center gap-2">
              <Clock className="w-5 h-5 text-amber-500" />
              Registros Recientes
            </h2>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="text-gray-500 p-2 hover:bg-gray-100 rounded-full"
            >
              <Filter className="w-4 h-4" />
            </button>
          </div>

          {/* Filtros */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-3 overflow-hidden"
              >
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setFilterType('all')}
                    className={`px-3 py-1.5 rounded-full text-sm ${
                      filterType === 'all'
                        ? 'bg-slate-700 text-white'
                        : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    Todos
                  </button>
                  {recordTypes.map(([type, info]) => (
                    <button
                      key={type}
                      onClick={() => setFilterType(type)}
                      className={`px-3 py-1.5 rounded-full text-sm ${
                        filterType === type
                          ? 'bg-slate-700 text-white'
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {info.emoji} {info.name.split(' ')[0]}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Lista de registros */}
          {records.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center shadow-sm">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FlaskConical className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="font-semibold text-gray-700 mb-2">
                Tu laboratorio está vacío
              </h3>
              <p className="text-gray-500 text-sm mb-4">
                Comienza a registrar tus experiencias para identificar patrones
                y entender mejor tu mente.
              </p>
              <button
                onClick={() => setActiveSheet('emotion')}
                className="bg-gradient-to-r from-purple-500 to-indigo-600 text-white px-4 py-2 rounded-xl font-medium flex items-center gap-2 mx-auto"
              >
                <Plus className="w-4 h-4" />
                Crear primer registro
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {records
                .filter(r => filterType === 'all' || r.type === filterType)
                .slice(0, 10)
                .map((record) => {
                  const info = RECORD_TYPE_INFO[record.type];
                  return (
                    <motion.div
                      key={record.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="bg-white rounded-xl p-3 shadow-sm flex items-center gap-3"
                    >
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center text-xl"
                        style={{ backgroundColor: `${info.color}20` }}
                      >
                        {info.emoji}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-800 text-sm truncate">
                          {info.name}
                        </p>
                        <p className="text-gray-500 text-xs">
                          {new Date(record.timestamp).toLocaleDateString('es', {
                            weekday: 'short',
                            day: 'numeric',
                            month: 'short',
                          })}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-400" />
                    </motion.div>
                  );
                })}
            </div>
          )}
        </motion.div>

        {/* Insights */}
        {stats.totalRecords >= 3 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-6"
          >
            <h2 className="text-gray-700 font-semibold mb-3 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-500" />
              Patrones Detectados
            </h2>

            <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-2xl p-4 border border-purple-100">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center">
                  <TrendingUp className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-800">
                    Análisis en progreso
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Necesitamos al menos 5 registros de la misma semana para
                    detectar patrones significativos.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Botón flotante para nuevo registro */}
      <motion.button
        onClick={() => setActiveSheet('emotion')}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.5, type: 'spring' }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        className="fixed bottom-20 right-4 w-14 h-14 bg-gradient-to-r from-slate-700 to-slate-900 rounded-full shadow-lg flex items-center justify-center z-40"
      >
        <Plus className="w-6 h-6 text-white" />
      </motion.button>

      {/* Modales de hojas de registro */}
      <EmotionRecordSheet
        isOpen={activeSheet === 'emotion'}
        onClose={() => setActiveSheet(null)}
        onSave={(record) => handleSaveRecord(record, 'emotion')}
      />
      <ThoughtRecordSheet
        isOpen={activeSheet === 'thought'}
        onClose={() => setActiveSheet(null)}
        onSave={(record) => handleSaveRecord(record, 'thought')}
      />
      <ABCRecordSheet
        isOpen={activeSheet === 'abc'}
        onClose={() => setActiveSheet(null)}
        onSave={(record) => handleSaveRecord(record, 'abc')}
      />
      <SituationRecordSheet
        isOpen={activeSheet === 'situation'}
        onClose={() => setActiveSheet(null)}
        onSave={(record) => handleSaveRecord(record, 'situation')}
      />
      <GratitudeRecordSheet
        isOpen={activeSheet === 'gratitude'}
        onClose={() => setActiveSheet(null)}
        onSave={(record) => handleSaveRecord(record, 'gratitude')}
      />
      <AchievementRecordSheet
        isOpen={activeSheet === 'achievement'}
        onClose={() => setActiveSheet(null)}
        onSave={(record) => handleSaveRecord(record, 'achievement')}
      />
    </div>
  );
};

export default LabDashboard;
