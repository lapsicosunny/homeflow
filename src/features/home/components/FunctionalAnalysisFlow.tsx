/**
 * FunctionalAnalysisFlow - Flujo de Análisis Funcional (ABC) Mejorado
 *
 * Guía al usuario a través del análisis profundo de sus comportamientos:
 * - Antecedente (A): ¿Qué lo disparó? (situación + triggers internos/externos)
 * - Behavior (B): ¿Qué hiciste? (tipo + duración + frecuencia + automaticidad)
 * - Consecuencia (C): ¿Qué pasó después? (inmediato + corto plazo + largo plazo)
 * - Análisis Profundo: Función del comportamiento + refuerzo + ciclo de mantenimiento
 *
 * Integrado con:
 * - DeepFunctionalAnalysis para análisis avanzado
 * - Sistema de gamificación (puntos + logros)
 *
 * Principio TCC: "Entender el ciclo es el primer paso para cambiarlo"
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  createFunctionalAnalysis,
  BEHAVIOR_TYPES,
  BehaviorType,
  getUserPatternInsights,
  suggestTechniquesFromAnalysis,
} from '../../../db/operations/functionalAnalysis';
import {
  saveDeepAnalysisInsight,
  getOrCreatePatternHistory,
  comparePatternPeriods,
  generateBehaviorPredictions,
  autoGenerateThoughtRecord,
  getHourlyPatterns,
  getDailyPatterns,
  SELF_AWARENESS_POINTS,
} from '../../../db/operations/deepAnalysis';
import { FunctionalAnalysis, db, DeepAnalysisInsight, CognitivePattern } from '../../../db/database';
import { TCC_TECHNIQUES_INFO } from '../../../services/TCCEngine';
import {
  analyzeBehaviorFunction,
  identifyReinforcementType,
  analyzeMaintenanceCycle,
  linkThoughtsToPatterns,
  BEHAVIOR_FUNCTION_INFO,
  REINFORCEMENT_INFO,
  type BehaviorFunction,
  type ReinforcementType,
} from '../../../services/DeepFunctionalAnalysis';

// ============================================================================
// TIPOS
// ============================================================================

type Phase =
  | 'intro'
  | 'antecedent'
  | 'antecedent_deep'
  | 'behavior'
  | 'behavior_deep'
  | 'consequence'
  | 'consequence_deep'
  | 'analysis'
  | 'complete';

interface Props {
  userId: string;
  onComplete?: (analysisId: number) => void;
}

// ============================================================================
// CONSTANTES DE GAMIFICACIÓN
// ============================================================================

const ABC_POINTS = {
  completesBasicABC: 15,
  addsInternalTriggers: 5,
  addsExternalTriggers: 3,
  addsDuration: 3,
  addsFrequency: 3,
  addsAutomaticity: 3,
  addsThoughts: 5,
  addsLongTermConsequence: 5,
  completesDeepAnalysis: 10,
  identifiesPattern: 8,
  firstAnalysis: 20,
  threeAnalyses: 30,
  tenAnalyses: 50,
};

const FREQUENCY_OPTIONS = [
  { value: 'rarely', label: 'Raramente', emoji: '🌙' },
  { value: 'sometimes', label: 'A veces', emoji: '🌤️' },
  { value: 'often', label: 'Frecuente', emoji: '☀️' },
  { value: 'very_often', label: 'Muy frecuente', emoji: '🔥' },
] as const;

const PHYSICAL_SENSATIONS = [
  { id: 'tension', label: 'Tensión muscular', emoji: '💪' },
  { id: 'heart', label: 'Corazón acelerado', emoji: '💓' },
  { id: 'stomach', label: 'Nudo en el estómago', emoji: '🤢' },
  { id: 'breathing', label: 'Respiración agitada', emoji: '😮‍💨' },
  { id: 'sweating', label: 'Sudoración', emoji: '💦' },
  { id: 'fatigue', label: 'Fatiga/Cansancio', emoji: '😴' },
];

const EMOTIONS_BEFORE = [
  { id: 'anxiety', label: 'Ansiedad', emoji: '😰' },
  { id: 'frustration', label: 'Frustración', emoji: '😤' },
  { id: 'sadness', label: 'Tristeza', emoji: '😢' },
  { id: 'guilt', label: 'Culpa', emoji: '😔' },
  { id: 'overwhelm', label: 'Agobio', emoji: '🌊' },
  { id: 'boredom', label: 'Aburrimiento', emoji: '😑' },
  { id: 'fear', label: 'Miedo', emoji: '😨' },
  { id: 'shame', label: 'Vergüenza', emoji: '😳' },
];

// ============================================================================
// ESTILOS
// ============================================================================

const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  },
  header: {
    background: 'white',
    borderBottom: '1px solid #e5e7eb',
    position: 'sticky' as const,
    top: 0,
    zIndex: 10,
  },
  headerInner: {
    maxWidth: 512,
    margin: '0 auto',
    padding: '12px 16px',
    display: 'flex',
    alignItems: 'center',
    gap: 16,
  },
  backButton: {
    padding: 8,
    borderRadius: '50%',
    background: 'transparent',
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressBar: {
    flex: 1,
    height: 8,
    background: '#e5e7eb',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    background: 'linear-gradient(to right, #667eea, #764ba2)',
    borderRadius: 4,
    transition: 'width 0.3s',
  },
  content: {
    maxWidth: 512,
    margin: '0 auto',
    padding: 16,
  },
  card: {
    background: 'white',
    borderRadius: 16,
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    border: '1px solid #f3f4f6',
    padding: 24,
    minHeight: '70vh',
  },
  phaseIcon: {
    width: 48,
    height: 48,
    margin: '0 auto 12px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  phaseTitle: {
    fontSize: 20,
    fontWeight: 700,
    color: '#1f2937',
    textAlign: 'center' as const,
    marginBottom: 4,
  },
  phaseSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center' as const,
    marginBottom: 24,
  },
  textarea: {
    width: '100%',
    padding: 12,
    border: '2px solid #e5e7eb',
    borderRadius: 12,
    fontSize: 15,
    resize: 'none' as const,
    fontFamily: 'inherit',
  },
  button: {
    width: '100%',
    padding: '16px 24px',
    borderRadius: 12,
    border: 'none',
    fontSize: 16,
    fontWeight: 600,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryButton: {
    background: 'linear-gradient(to right, #667eea, #764ba2)',
    color: 'white',
  },
  secondaryButton: {
    background: '#f3f4f6',
    color: '#374151',
  },
  optionGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: 12,
    marginBottom: 16,
  },
  optionCard: {
    padding: 16,
    borderRadius: 12,
    border: '2px solid #e5e7eb',
    background: 'white',
    cursor: 'pointer',
    textAlign: 'left' as const,
    transition: 'all 0.2s',
  },
  optionCardSelected: {
    borderColor: '#667eea',
    background: '#f0f1ff',
  },
  infoBox: {
    background: '#f0f1ff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    border: '1px solid #c7d2fe',
  },
  analysisSection: {
    background: '#f9fafb',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    border: '1px solid #e5e7eb',
  },
  intensitySelector: {
    display: 'flex',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 16,
  },
  intensityButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    border: '2px solid #e5e7eb',
    background: 'white',
    cursor: 'pointer',
    fontSize: 14,
    fontWeight: 500,
  },
  intensityButtonSelected: {
    borderColor: '#667eea',
    background: '#f0f1ff',
    color: '#4f46e5',
  },
  tagGrid: {
    display: 'flex',
    flexWrap: 'wrap' as const,
    gap: 8,
    marginBottom: 16,
  },
  tag: {
    padding: '8px 12px',
    borderRadius: 20,
    border: '2px solid #e5e7eb',
    background: 'white',
    cursor: 'pointer',
    fontSize: 13,
    display: 'flex',
    alignItems: 'center',
    gap: 6,
  },
  tagSelected: {
    borderColor: '#8b5cf6',
    background: '#f3e8ff',
  },
};

// ============================================================================
// COMPONENTE PRINCIPAL
// ============================================================================

export const FunctionalAnalysisFlow: React.FC<Props> = ({
  userId,
  onComplete,
}) => {
  const navigate = useNavigate();

  // Estado del flujo
  const [phase, setPhase] = useState<Phase>('intro');
  const [saving, setSaving] = useState(false);
  const [pointsEarned, setPointsEarned] = useState(0);

  // ============ ANTECEDENTE ============
  const [situation, setSituation] = useState('');
  const [selectedEmotions, setSelectedEmotions] = useState<string[]>([]);
  const [selectedSensations, setSelectedSensations] = useState<string[]>([]);
  const [automaticThoughts, setAutomaticThoughts] = useState('');

  // ============ COMPORTAMIENTO ============
  const [behaviorType, setBehaviorType] = useState<BehaviorType | null>(null);
  const [behaviorDescription, setBehaviorDescription] = useState('');
  const [behaviorIntensity, setBehaviorIntensity] = useState<1 | 2 | 3 | 4 | 5>(3);
  const [duration, setDuration] = useState<number | null>(null);
  const [frequency, setFrequency] = useState<'rarely' | 'sometimes' | 'often' | 'very_often' | null>(null);
  const [automaticity, setAutomaticity] = useState<1 | 2 | 3 | 4 | 5>(3);

  // ============ CONSECUENCIA ============
  const [shortTermFeeling, setShortTermFeeling] = useState('');
  const [hadRelief, setHadRelief] = useState<boolean | null>(null);
  const [reliefLevel, setReliefLevel] = useState<1 | 2 | 3 | 4 | 5>(3);
  const [feltGuilty, setFeltGuilty] = useState<boolean | null>(null);
  const [taskStatus, setTaskStatus] = useState<'postponed' | 'partial' | 'avoided' | 'completed' | null>(null);
  const [longTermImpact, setLongTermImpact] = useState('');

  // ============ ANÁLISIS PROFUNDO ============
  const [behaviorFunctionResult, setBehaviorFunctionResult] = useState<{
    suggestedFunction: BehaviorFunction;
    confidence: number;
    reasoning: string;
  } | null>(null);
  const [reinforcementResult, setReinforcementResult] = useState<{
    type: ReinforcementType;
    explanation: string;
  } | null>(null);
  const [cycleAnalysis, setCycleAnalysis] = useState<{
    cycleStrength: 1 | 2 | 3 | 4 | 5;
    mainFactors: string[];
    breakingPoints: string[];
    prognosis: string;
  } | null>(null);

  // Resultados
  const [savedAnalysis, setSavedAnalysis] = useState<FunctionalAnalysis | null>(null);
  const [suggestions, setSuggestions] = useState<{ technique: string; reason: string }[]>([]);
  const [insights, setInsights] = useState<Awaited<ReturnType<typeof getUserPatternInsights>> | null>(null);

  // Progreso
  const phases: Phase[] = [
    'intro', 'antecedent', 'antecedent_deep',
    'behavior', 'behavior_deep',
    'consequence', 'consequence_deep',
    'analysis', 'complete'
  ];
  const currentPhaseIndex = phases.indexOf(phase);
  const progress = (currentPhaseIndex / (phases.length - 1)) * 100;

  // ============================================================================
  // FUNCIONES DE NAVEGACIÓN Y GUARDADO
  // ============================================================================

  const goBack = () => {
    const currentIndex = phases.indexOf(phase);
    if (currentIndex > 0) {
      setPhase(phases[currentIndex - 1]);
    } else {
      navigate(-1);
    }
  };

  const goNext = () => {
    const currentIndex = phases.indexOf(phase);
    if (currentIndex < phases.length - 1) {
      setPhase(phases[currentIndex + 1]);
    }
  };

  // Correr análisis profundo cuando se tienen los datos
  useEffect(() => {
    if (phase === 'analysis' && behaviorType && hadRelief !== null) {
      // Analizar función del comportamiento
      const thoughts = automaticThoughts ? automaticThoughts.split('\n').filter(t => t.trim()) : [];
      const functionResult = analyzeBehaviorFunction(behaviorType, hadRelief, thoughts);
      setBehaviorFunctionResult(functionResult);

      // Identificar tipo de refuerzo
      const reinforcement = identifyReinforcementType(
        hadRelief,
        taskStatus === 'avoided',
        selectedSensations.length > 0 && hadRelief
      );
      setReinforcementResult(reinforcement);

      // Analizar ciclo de mantenimiento
      const cycle = analyzeMaintenanceCycle({
        consequences: {
          immediate: {
            emotionalChange: {
              before: selectedEmotions as any,
              after: [],
              relief: hadRelief,
              reliefLevel: hadRelief ? reliefLevel : undefined,
            },
          },
          shortTerm: {
            emotionalState: shortTermFeeling,
            taskStatus: taskStatus || 'postponed',
            guilt: feltGuilty || false,
          },
          longTerm: {
            patternStrengthened: true,
          },
        },
        behavior: {
          description: behaviorDescription,
          type: behaviorType,
          intensity: behaviorIntensity,
          automaticity: automaticity,
        },
        reinforcement: {
          type: reinforcement.type,
          isImmediate: true,
          description: '',
          whatIsGained: [],
          whatIsAvoided: [],
          strength: reliefLevel,
        },
        behaviorFunction: {
          primaryFunction: functionResult.suggestedFunction,
          whatDoesItProtectFrom: '',
          whatDoesItProvide: '',
          hiddenNeed: BEHAVIOR_FUNCTION_INFO[functionResult.suggestedFunction].underlyingNeed,
          alternativeWaysToMeetNeed: BEHAVIOR_FUNCTION_INFO[functionResult.suggestedFunction].alternativeStrategies,
        },
        antecedent: {
          situation,
          cognitivePatterns: [],
          internalTriggers: {
            thoughts,
            emotions: selectedEmotions as any,
            physicalSensations: selectedSensations,
            urges: [],
          },
          externalTriggers: {
            events: [],
            cues: [],
          },
        },
      });
      setCycleAnalysis(cycle);
    }
  }, [phase, behaviorType, hadRelief]);

  // Guardar análisis
  const saveAnalysis = async () => {
    if (!behaviorType) return;

    setSaving(true);

    const analysisData: Omit<FunctionalAnalysis, 'id'> = {
      userId,
      timestamp: new Date(),
      antecedent: {
        situation,
        internalTrigger: automaticThoughts || undefined,
        externalTrigger: selectedSensations.join(', ') || undefined,
      },
      behavior: {
        description: behaviorDescription,
        type: behaviorType,
        intensity: behaviorIntensity,
        duration: duration || undefined,
      },
      consequence: {
        shortTerm: {
          feeling: shortTermFeeling,
          relief: hadRelief || false,
          reliefLevel: hadRelief ? reliefLevel : undefined,
        },
        longTerm: longTermImpact ? {
          feeling: longTermImpact,
          problemWorsened: true,
        } : undefined,
      },
      insights: behaviorFunctionResult ? {
        patternIdentified: BEHAVIOR_FUNCTION_INFO[behaviorFunctionResult.suggestedFunction].name,
        maintainingFactors: cycleAnalysis?.mainFactors || [],
        alternativeBehaviors: BEHAVIOR_FUNCTION_INFO[behaviorFunctionResult.suggestedFunction].alternativeStrategies,
      } : undefined,
    };

    try {
      const id = await createFunctionalAnalysis(analysisData);

      const fullAnalysis: FunctionalAnalysis = {
        ...analysisData,
        id,
      };

      setSavedAnalysis(fullAnalysis);

      // ================================================================
      // GUARDAR DEEP ANALYSIS INSIGHT
      // ================================================================
      if (behaviorFunctionResult && reinforcementResult && cycleAnalysis) {
        const now = new Date();

        // Mapear patrones cognitivos desde pensamientos (ahora con confianza)
        const thoughtPatterns = automaticThoughts
          ? linkThoughtsToPatterns([automaticThoughts])
          : [];

        // Convertir al formato esperado por DeepAnalysisInsight
        // Ahora usa la confianza real de cada patrón detectado
        const cognitivePatterns: Array<{
          pattern: CognitivePattern;
          connection: string;
          strength: number;
        }> = [];

        thoughtPatterns.forEach(tp => {
          // Usar patternDetails si está disponible para obtener confianza real
          if (tp.patternDetails && tp.patternDetails.length > 0) {
            tp.patternDetails
              .filter(pd => pd.confidence >= 40)  // Solo patrones significativos
              .forEach(pd => {
                cognitivePatterns.push({
                  pattern: pd.pattern,
                  connection: pd.reframe,
                  strength: pd.confidence,  // Confianza real calculada
                });
              });
          } else {
            // Fallback para compatibilidad
            tp.patterns.forEach(pattern => {
              cognitivePatterns.push({
                pattern,
                connection: tp.reframe,
                strength: 70,
              });
            });
          }
        });

        // Mapear cycleStrength numérico a string
        const cycleStrengthMap: Record<number, 'weak' | 'moderate' | 'strong' | 'very_strong'> = {
          1: 'weak',
          2: 'weak',
          3: 'moderate',
          4: 'strong',
          5: 'very_strong',
        };

        const deepInsight: Omit<DeepAnalysisInsight, 'id'> = {
          userId,
          functionalAnalysisId: id,
          timestamp: now,
          behaviorFunction: behaviorFunctionResult.suggestedFunction,
          behaviorFunctionConfidence: behaviorFunctionResult.confidence,
          reinforcementType: reinforcementResult.type,
          reinforcementConfidence: 80, // Estimación por defecto
          cycleStrength: cycleStrengthMap[cycleAnalysis.cycleStrength] || 'moderate',
          breakingPoints: cycleAnalysis.breakingPoints,
          maintenanceFactors: cycleAnalysis.mainFactors,
          linkedCognitivePatterns: cognitivePatterns,
          hourOfDay: now.getHours(),
          dayOfWeek: now.getDay(),
          weekOfYear: Math.ceil((now.getTime() - new Date(now.getFullYear(), 0, 1).getTime()) / (7 * 24 * 60 * 60 * 1000)),
        };

        const insightId = await saveDeepAnalysisInsight(deepInsight);

        // Auto-generar Thought Record si hay patrones cognitivos
        if (cognitivePatterns.length > 0) {
          await autoGenerateThoughtRecord(
            { ...deepInsight, id: insightId },
            fullAnalysis
          );
        }

        // Generar predicciones si tenemos suficientes análisis
        await generateBehaviorPredictions(userId);

        // Obtener comparación histórica
        const comparison = await comparePatternPeriods(userId);
        console.log('Historical comparison:', comparison);
      }

      // Obtener sugerencias
      const techSuggestions = suggestTechniquesFromAnalysis(fullAnalysis);
      setSuggestions(techSuggestions);

      // Obtener insights
      const userInsights = await getUserPatternInsights(userId);
      setInsights(userInsights);

      // Calcular puntos totales
      let totalPoints = ABC_POINTS.completesBasicABC;
      if (selectedEmotions.length > 0) totalPoints += ABC_POINTS.addsInternalTriggers;
      if (selectedSensations.length > 0) totalPoints += ABC_POINTS.addsExternalTriggers;
      if (duration) totalPoints += ABC_POINTS.addsDuration;
      if (frequency) totalPoints += ABC_POINTS.addsFrequency;
      if (automaticity !== 3) totalPoints += ABC_POINTS.addsAutomaticity;
      if (automaticThoughts) totalPoints += ABC_POINTS.addsThoughts;
      if (longTermImpact) totalPoints += ABC_POINTS.addsLongTermConsequence;
      totalPoints += ABC_POINTS.completesDeepAnalysis;

      // Agregar puntos de autoconocimiento del deep analysis
      totalPoints += SELF_AWARENESS_POINTS.completeDeepAnalysis;

      setPointsEarned(totalPoints);

      // Actualizar progreso del usuario
      await updateUserProgress(userId, totalPoints);

      goNext();
    } catch (err) {
      console.error('Error saving analysis:', err);
    } finally {
      setSaving(false);
    }
  };

  // Actualizar progreso del usuario
  const updateUserProgress = async (usrId: string, points: number) => {
    try {
      const progress = await db.userProgress.get(usrId);

      if (!progress) {
        await db.userProgress.add({
          userId: usrId,
          totalPointsEarned: points + ABC_POINTS.firstAnalysis,
          weeklyPoints: points + ABC_POINTS.firstAnalysis,
          weeklyGoal: 10,
          currentStreak: 0,
          longestStreak: 0,
          totalTasksCompleted: 0,
          highImpactTasks: [],
          achievements: ['first_abc_analysis'],
        });
      } else {
        const totalAnalyses = (progress.totalFunctionalAnalyses || 0) + 1;
        let bonusPoints = 0;
        const newAchievements = [...(progress.achievements || [])];

        if (totalAnalyses === 3 && !newAchievements.includes('three_abc_analyses')) {
          bonusPoints += ABC_POINTS.threeAnalyses;
          newAchievements.push('three_abc_analyses');
        }
        if (totalAnalyses === 10 && !newAchievements.includes('ten_abc_analyses')) {
          bonusPoints += ABC_POINTS.tenAnalyses;
          newAchievements.push('ten_abc_analyses');
        }

        await db.userProgress.update(usrId, {
          totalPointsEarned: (progress.totalPointsEarned || 0) + points + bonusPoints,
          weeklyPoints: (progress.weeklyPoints || 0) + points + bonusPoints,
          totalFunctionalAnalyses: totalAnalyses,
          achievements: newAchievements,
        });
      }
    } catch (err) {
      console.error('Error updating progress:', err);
    }
  };

  // ============================================================================
  // RENDERIZADO DE FASES
  // ============================================================================

  const renderIntro = () => (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <div style={{ ...styles.phaseIcon, background: 'linear-gradient(135deg, #667eea, #764ba2)' }}>
          <span style={{ fontSize: 24 }}>🔬</span>
        </div>
        <h2 style={styles.phaseTitle}>Análisis ABC Profundo</h2>
        <p style={styles.phaseSubtitle}>Investiguemos qué pasó para entender tus patrones</p>
      </div>

      <div style={{ flex: 1 }}>
        <div style={{ ...styles.infoBox, background: '#f0f1ff' }}>
          <h3 style={{ fontWeight: 600, color: '#4f46e5', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
            📍 ¿Qué es el Análisis ABC?
          </h3>
          <div style={{ fontSize: 14, color: '#4338ca' }}>
            <p><strong>A</strong> - Antecedente: ¿Qué lo disparó? (situación + emociones + pensamientos)</p>
            <p><strong>B</strong> - Behavior: ¿Qué hiciste? (tipo + duración + automaticidad)</p>
            <p><strong>C</strong> - Consecuencia: ¿Qué pasó? (inmediato + a largo plazo)</p>
          </div>
        </div>

        <div style={{ ...styles.infoBox, background: '#fef3c7' }}>
          <h3 style={{ fontWeight: 600, color: '#92400e', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
            ⭐ Gana puntos por autoconocimiento
          </h3>
          <div style={{ fontSize: 14, color: '#78350f' }}>
            <p>+15 pts por completar el análisis básico</p>
            <p>+5-10 pts extra por añadir detalles profundos</p>
            <p>+20 pts bonus por tu primer análisis</p>
          </div>
        </div>

        <div style={{ ...styles.infoBox, background: '#d1fae5' }}>
          <h3 style={{ fontWeight: 600, color: '#065f46', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
            💡 ¿Por qué funciona?
          </h3>
          <p style={{ fontSize: 14, color: '#047857' }}>
            Entender el ciclo de tus comportamientos te da poder para cambiarlo.
          </p>
        </div>
      </div>

      <motion.button
        style={{ ...styles.button, ...styles.primaryButton }}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={goNext}
      >
        Empezar análisis →
      </motion.button>
    </div>
  );

  const renderAntecedent = () => (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <div style={{ ...styles.phaseIcon, background: '#dbeafe' }}>
          <span style={{ fontSize: 24 }}>📍</span>
        </div>
        <h2 style={styles.phaseTitle}>Paso 1: ¿Qué pasó antes?</h2>
        <p style={styles.phaseSubtitle}>Describe la situación que disparó tu comportamiento</p>
      </div>

      <div style={{ flex: 1 }}>
        <textarea
          style={{ ...styles.textarea, height: 128, marginBottom: 12 }}
          placeholder="Ej: Estaba en mi habitación y vi todo el desorden acumulado. Pensé 'esto es demasiado'..."
          value={situation}
          onChange={(e) => setSituation(e.target.value)}
        />
        <p style={{ fontSize: 12, color: '#9ca3af' }}>
          Tip: Incluye dónde estabas, qué hora era, y qué estaba pasando alrededor.
        </p>
      </div>

      <div style={{ display: 'flex', gap: 12 }}>
        <motion.button
          style={{ ...styles.button, ...styles.secondaryButton, flex: 1 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={goBack}
        >
          ← Atrás
        </motion.button>
        <motion.button
          style={{
            ...styles.button,
            ...styles.primaryButton,
            flex: 1,
            opacity: situation.trim() ? 1 : 0.5,
          }}
          whileHover={situation.trim() ? { scale: 1.02 } : {}}
          whileTap={situation.trim() ? { scale: 0.98 } : {}}
          onClick={goNext}
          disabled={!situation.trim()}
        >
          Continuar →
        </motion.button>
      </div>
    </div>
  );

  const renderAntecedentDeep = () => (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ textAlign: 'center', marginBottom: 16 }}>
        <div style={{ ...styles.phaseIcon, background: '#ede9fe' }}>
          <span style={{ fontSize: 24 }}>🧠</span>
        </div>
        <h2 style={styles.phaseTitle}>Profundicemos en el momento</h2>
        <p style={styles.phaseSubtitle}>¿Qué sentías en tu cuerpo y mente? (opcional pero +10 pts)</p>
      </div>

      <div style={{ flex: 1, overflowY: 'auto' }}>
        <div style={{ marginBottom: 20 }}>
          <label style={{ display: 'block', fontSize: 14, fontWeight: 500, color: '#374151', marginBottom: 8 }}>
            ¿Qué emociones sentías? (selecciona varias)
          </label>
          <div style={styles.tagGrid}>
            {EMOTIONS_BEFORE.map((emotion) => (
              <motion.button
                key={emotion.id}
                style={{
                  ...styles.tag,
                  ...(selectedEmotions.includes(emotion.id) ? styles.tagSelected : {}),
                }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setSelectedEmotions((prev) =>
                    prev.includes(emotion.id)
                      ? prev.filter((e) => e !== emotion.id)
                      : [...prev, emotion.id]
                  );
                }}
              >
                <span>{emotion.emoji}</span>
                <span>{emotion.label}</span>
              </motion.button>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: 20 }}>
          <label style={{ display: 'block', fontSize: 14, fontWeight: 500, color: '#374151', marginBottom: 8 }}>
            ¿Sensaciones físicas? (selecciona varias)
          </label>
          <div style={styles.tagGrid}>
            {PHYSICAL_SENSATIONS.map((sensation) => (
              <motion.button
                key={sensation.id}
                style={{
                  ...styles.tag,
                  ...(selectedSensations.includes(sensation.id) ? { ...styles.tagSelected, borderColor: '#ec4899', background: '#fce7f3' } : {}),
                }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setSelectedSensations((prev) =>
                    prev.includes(sensation.id)
                      ? prev.filter((s) => s !== sensation.id)
                      : [...prev, sensation.id]
                  );
                }}
              >
                <span>{sensation.emoji}</span>
                <span>{sensation.label}</span>
              </motion.button>
            ))}
          </div>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 14, fontWeight: 500, color: '#374151', marginBottom: 8 }}>
            ¿Qué pensamientos pasaron por tu mente? (+5 pts)
          </label>
          <textarea
            style={{ ...styles.textarea, height: 96 }}
            placeholder='"Esto es demasiado", "No voy a poder", "¿Para qué intentar?"...'
            value={automaticThoughts}
            onChange={(e) => setAutomaticThoughts(e.target.value)}
          />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
        <motion.button
          style={{ ...styles.button, ...styles.secondaryButton, flex: 1 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={goBack}
        >
          ← Atrás
        </motion.button>
        <motion.button
          style={{ ...styles.button, ...styles.primaryButton, flex: 1 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={goNext}
        >
          Continuar →
        </motion.button>
      </div>
    </div>
  );

  const renderBehavior = () => (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ textAlign: 'center', marginBottom: 16 }}>
        <div style={{ ...styles.phaseIcon, background: '#fef3c7' }}>
          <span style={{ fontSize: 24 }}>🎯</span>
        </div>
        <h2 style={styles.phaseTitle}>Paso 2: ¿Qué hiciste?</h2>
        <p style={styles.phaseSubtitle}>Elige el tipo de comportamiento</p>
      </div>

      <div style={{ flex: 1, overflowY: 'auto' }}>
        <div style={styles.optionGrid}>
          {Object.entries(BEHAVIOR_TYPES).map(([key, info]) => (
            <motion.button
              key={key}
              style={{
                ...styles.optionCard,
                ...(behaviorType === key ? styles.optionCardSelected : {}),
              }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setBehaviorType(key as BehaviorType)}
            >
              <div style={{ fontSize: 28, marginBottom: 8 }}>{info.emoji}</div>
              <div style={{ fontWeight: 600, color: '#1f2937', marginBottom: 4 }}>{info.name}</div>
              <div style={{ fontSize: 12, color: '#6b7280' }}>{info.description}</div>
            </motion.button>
          ))}
        </div>

        {behaviorType && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
          >
            <textarea
              style={{ ...styles.textarea, height: 80, marginBottom: 16 }}
              placeholder="Describe específicamente qué hiciste..."
              value={behaviorDescription}
              onChange={(e) => setBehaviorDescription(e.target.value)}
            />

            <div style={{ marginBottom: 8 }}>
              <label style={{ display: 'block', fontSize: 14, color: '#6b7280', marginBottom: 8 }}>
                Intensidad (1 = leve, 5 = muy intenso)
              </label>
              <div style={styles.intensitySelector}>
                {[1, 2, 3, 4, 5].map((level) => (
                  <button
                    key={level}
                    style={{
                      ...styles.intensityButton,
                      ...(behaviorIntensity === level ? styles.intensityButtonSelected : {}),
                    }}
                    onClick={() => setBehaviorIntensity(level as 1 | 2 | 3 | 4 | 5)}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </div>

      <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
        <motion.button
          style={{ ...styles.button, ...styles.secondaryButton, flex: 1 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={goBack}
        >
          ← Atrás
        </motion.button>
        <motion.button
          style={{
            ...styles.button,
            ...styles.primaryButton,
            flex: 1,
            opacity: behaviorType && behaviorDescription.trim() ? 1 : 0.5,
          }}
          whileHover={behaviorType && behaviorDescription.trim() ? { scale: 1.02 } : {}}
          whileTap={behaviorType && behaviorDescription.trim() ? { scale: 0.98 } : {}}
          onClick={goNext}
          disabled={!behaviorType || !behaviorDescription.trim()}
        >
          Continuar →
        </motion.button>
      </div>
    </div>
  );

  const renderBehaviorDeep = () => (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ textAlign: 'center', marginBottom: 16 }}>
        <div style={{ ...styles.phaseIcon, background: '#ffedd5' }}>
          <span style={{ fontSize: 24 }}>⚡</span>
        </div>
        <h2 style={styles.phaseTitle}>Detalles del comportamiento</h2>
        <p style={styles.phaseSubtitle}>Estos detalles ayudan a entender mejor el patrón (+9 pts)</p>
      </div>

      <div style={{ flex: 1, overflowY: 'auto' }}>
        <div style={{ marginBottom: 20 }}>
          <label style={{ display: 'block', fontSize: 14, fontWeight: 500, color: '#374151', marginBottom: 8 }}>
            🕐 ¿Cuánto duró aproximadamente? (minutos)
          </label>
          <div style={{ display: 'flex', gap: 8 }}>
            {[5, 15, 30, 60, 120].map((mins) => (
              <button
                key={mins}
                style={{
                  ...styles.intensityButton,
                  flex: 1,
                  ...(duration === mins ? styles.intensityButtonSelected : {}),
                }}
                onClick={() => setDuration(mins)}
              >
                {mins >= 60 ? `${mins / 60}h` : `${mins}m`}
              </button>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: 20 }}>
          <label style={{ display: 'block', fontSize: 14, fontWeight: 500, color: '#374151', marginBottom: 8 }}>
            🔄 ¿Con qué frecuencia te pasa esto?
          </label>
          <div style={styles.optionGrid}>
            {FREQUENCY_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                style={{
                  ...styles.optionCard,
                  padding: 12,
                  ...(frequency === opt.value ? styles.optionCardSelected : {}),
                }}
                onClick={() => setFrequency(opt.value)}
              >
                <span style={{ marginRight: 8 }}>{opt.emoji}</span>
                <span style={{ fontSize: 14 }}>{opt.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 14, fontWeight: 500, color: '#374151', marginBottom: 8 }}>
            ⚡ ¿Qué tan automático fue? (1 = muy pensado, 5 = piloto automático)
          </label>
          <div style={styles.intensitySelector}>
            {[1, 2, 3, 4, 5].map((level) => (
              <button
                key={level}
                style={{
                  ...styles.intensityButton,
                  ...(automaticity === level ? styles.intensityButtonSelected : {}),
                }}
                onClick={() => setAutomaticity(level as 1 | 2 | 3 | 4 | 5)}
              >
                {level}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#9ca3af' }}>
            <span>Decidido</span>
            <span>Automático</span>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
        <motion.button
          style={{ ...styles.button, ...styles.secondaryButton, flex: 1 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={goBack}
        >
          ← Atrás
        </motion.button>
        <motion.button
          style={{ ...styles.button, ...styles.primaryButton, flex: 1 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={goNext}
        >
          Continuar →
        </motion.button>
      </div>
    </div>
  );

  const renderConsequence = () => (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ textAlign: 'center', marginBottom: 16 }}>
        <div style={{ ...styles.phaseIcon, background: '#d1fae5' }}>
          <span style={{ fontSize: 24 }}>📊</span>
        </div>
        <h2 style={styles.phaseTitle}>Paso 3: ¿Qué pasó después?</h2>
        <p style={styles.phaseSubtitle}>Describe cómo te sentiste inmediatamente después</p>
      </div>

      <div style={{ flex: 1, overflowY: 'auto' }}>
        <textarea
          style={{ ...styles.textarea, height: 96, marginBottom: 16 }}
          placeholder="Ej: Me sentí aliviado por un momento, pero luego culpable..."
          value={shortTermFeeling}
          onChange={(e) => setShortTermFeeling(e.target.value)}
        />

        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', fontSize: 14, fontWeight: 500, color: '#374151', marginBottom: 8 }}>
            ¿Sentiste alivio inmediato?
          </label>
          <div style={{ display: 'flex', gap: 12 }}>
            <motion.button
              style={{
                ...styles.optionCard,
                flex: 1,
                textAlign: 'center',
                ...(hadRelief === true ? { borderColor: '#10b981', background: '#d1fae5' } : {}),
              }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setHadRelief(true)}
            >
              <div style={{ fontSize: 28, marginBottom: 4 }}>😌</div>
              <div style={{ fontSize: 14 }}>Sí, hubo alivio</div>
            </motion.button>
            <motion.button
              style={{
                ...styles.optionCard,
                flex: 1,
                textAlign: 'center',
                ...(hadRelief === false ? { borderColor: '#ef4444', background: '#fee2e2' } : {}),
              }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setHadRelief(false)}
            >
              <div style={{ fontSize: 28, marginBottom: 4 }}>😕</div>
              <div style={{ fontSize: 14 }}>No hubo alivio</div>
            </motion.button>
          </div>
        </div>

        {hadRelief && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
          >
            <label style={{ display: 'block', fontSize: 14, fontWeight: 500, color: '#374151', marginBottom: 8 }}>
              ¿Qué tanto alivio? (1 = poco, 5 = mucho)
            </label>
            <div style={styles.intensitySelector}>
              {[1, 2, 3, 4, 5].map((level) => (
                <button
                  key={level}
                  style={{
                    ...styles.intensityButton,
                    ...(reliefLevel === level ? { ...styles.intensityButtonSelected, borderColor: '#10b981', background: '#d1fae5' } : {}),
                  }}
                  onClick={() => setReliefLevel(level as 1 | 2 | 3 | 4 | 5)}
                >
                  {level}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </div>

      <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
        <motion.button
          style={{ ...styles.button, ...styles.secondaryButton, flex: 1 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={goBack}
        >
          ← Atrás
        </motion.button>
        <motion.button
          style={{
            ...styles.button,
            ...styles.primaryButton,
            flex: 1,
            opacity: shortTermFeeling.trim() && hadRelief !== null ? 1 : 0.5,
          }}
          whileHover={shortTermFeeling.trim() && hadRelief !== null ? { scale: 1.02 } : {}}
          whileTap={shortTermFeeling.trim() && hadRelief !== null ? { scale: 0.98 } : {}}
          onClick={goNext}
          disabled={!shortTermFeeling.trim() || hadRelief === null}
        >
          Continuar →
        </motion.button>
      </div>
    </div>
  );

  const renderConsequenceDeep = () => (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ textAlign: 'center', marginBottom: 16 }}>
        <div style={{ ...styles.phaseIcon, background: '#ccfbf1' }}>
          <span style={{ fontSize: 24 }}>⚠️</span>
        </div>
        <h2 style={styles.phaseTitle}>Consecuencias a largo plazo</h2>
        <p style={styles.phaseSubtitle}>¿Cómo te afectó después? (+5 pts)</p>
      </div>

      <div style={{ flex: 1, overflowY: 'auto' }}>
        <div style={{ marginBottom: 20 }}>
          <label style={{ display: 'block', fontSize: 14, fontWeight: 500, color: '#374151', marginBottom: 8 }}>
            ¿Sentiste culpa después?
          </label>
          <div style={{ display: 'flex', gap: 12 }}>
            <motion.button
              style={{
                ...styles.optionCard,
                flex: 1,
                textAlign: 'center',
                padding: 12,
                ...(feltGuilty === true ? { borderColor: '#f59e0b', background: '#fef3c7' } : {}),
              }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setFeltGuilty(true)}
            >
              😔 Sí
            </motion.button>
            <motion.button
              style={{
                ...styles.optionCard,
                flex: 1,
                textAlign: 'center',
                padding: 12,
                ...(feltGuilty === false ? { borderColor: '#6b7280', background: '#f3f4f6' } : {}),
              }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setFeltGuilty(false)}
            >
              😐 No
            </motion.button>
          </div>
        </div>

        <div style={{ marginBottom: 20 }}>
          <label style={{ display: 'block', fontSize: 14, fontWeight: 500, color: '#374151', marginBottom: 8 }}>
            ¿Qué pasó con lo que tenías que hacer?
          </label>
          <div style={styles.optionGrid}>
            {[
              { value: 'postponed', label: 'Lo pospuse', emoji: '⏰' },
              { value: 'partial', label: 'Hice algo', emoji: '📝' },
              { value: 'avoided', label: 'Lo evité', emoji: '🙈' },
              { value: 'completed', label: 'Lo terminé', emoji: '✅' },
            ].map((opt) => (
              <button
                key={opt.value}
                style={{
                  ...styles.optionCard,
                  padding: 12,
                  ...(taskStatus === opt.value ? { borderColor: '#14b8a6', background: '#ccfbf1' } : {}),
                }}
                onClick={() => setTaskStatus(opt.value as any)}
              >
                <span style={{ marginRight: 8 }}>{opt.emoji}</span>
                <span style={{ fontSize: 14 }}>{opt.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 14, fontWeight: 500, color: '#374151', marginBottom: 8 }}>
            ¿Cómo te afecta esto a largo plazo? (opcional)
          </label>
          <textarea
            style={{ ...styles.textarea, height: 80 }}
            placeholder="Ej: Se acumula más trabajo, me siento peor conmigo mismo..."
            value={longTermImpact}
            onChange={(e) => setLongTermImpact(e.target.value)}
          />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
        <motion.button
          style={{ ...styles.button, ...styles.secondaryButton, flex: 1 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={goBack}
        >
          ← Atrás
        </motion.button>
        <motion.button
          style={{ ...styles.button, ...styles.primaryButton, flex: 1 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={saveAnalysis}
          disabled={saving}
        >
          {saving ? 'Analizando...' : 'Ver mi análisis ✨'}
        </motion.button>
      </div>
    </div>
  );

  const renderAnalysis = () => (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ textAlign: 'center', marginBottom: 16 }}>
        <div style={{ ...styles.phaseIcon, background: '#e0e7ff' }}>
          <span style={{ fontSize: 24 }}>💡</span>
        </div>
        <h2 style={styles.phaseTitle}>Tu Análisis Profundo</h2>
        <p style={styles.phaseSubtitle}>Esto es lo que descubrimos sobre tu patrón</p>
      </div>

      <div style={{ flex: 1, overflowY: 'auto' }}>
        {/* Resumen ABC */}
        <div style={styles.analysisSection}>
          <h3 style={{ fontWeight: 600, color: '#1f2937', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
            📍 Resumen ABC
          </h3>
          <div style={{ fontSize: 14, lineHeight: 1.6 }}>
            <p><strong style={{ color: '#3b82f6' }}>A:</strong> {situation.substring(0, 100)}...</p>
            <p><strong style={{ color: '#f59e0b' }}>B:</strong> {behaviorType && BEHAVIOR_TYPES[behaviorType].name} - {behaviorDescription.substring(0, 50)}...</p>
            <p><strong style={{ color: '#10b981' }}>C:</strong> {shortTermFeeling.substring(0, 50)}...</p>
          </div>
        </div>

        {/* Función del comportamiento */}
        {behaviorFunctionResult && (
          <div style={{ ...styles.analysisSection, background: '#f3e8ff', borderColor: '#c4b5fd' }}>
            <h3 style={{ fontWeight: 600, color: '#6d28d9', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
              🧠 Función del Comportamiento
            </h3>
            <p style={{ fontSize: 15, fontWeight: 600, color: '#7c3aed', marginBottom: 4 }}>
              {BEHAVIOR_FUNCTION_INFO[behaviorFunctionResult.suggestedFunction].name}
            </p>
            <p style={{ fontSize: 13, color: '#6d28d9', marginBottom: 8 }}>
              {BEHAVIOR_FUNCTION_INFO[behaviorFunctionResult.suggestedFunction].description}
            </p>
            <p style={{ fontSize: 12, color: '#7c3aed', fontStyle: 'italic' }}>
              Necesidad subyacente: {BEHAVIOR_FUNCTION_INFO[behaviorFunctionResult.suggestedFunction].underlyingNeed}
            </p>
          </div>
        )}

        {/* Tipo de refuerzo */}
        {reinforcementResult && (
          <div style={{ ...styles.analysisSection, background: '#fef3c7', borderColor: '#fcd34d' }}>
            <h3 style={{ fontWeight: 600, color: '#92400e', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
              ⚡ Lo que mantiene el ciclo
            </h3>
            <p style={{ fontSize: 14, color: '#78350f' }}>
              <span style={{ fontSize: 20, marginRight: 8 }}>{REINFORCEMENT_INFO[reinforcementResult.type].emoji}</span>
              <strong>{REINFORCEMENT_INFO[reinforcementResult.type].name}</strong>
            </p>
            <p style={{ fontSize: 13, color: '#92400e', marginTop: 4 }}>
              {reinforcementResult.explanation}
            </p>
          </div>
        )}

        {/* Fortaleza del ciclo */}
        {cycleAnalysis && (
          <div style={{ ...styles.analysisSection, background: '#ffe4e6', borderColor: '#fda4af' }}>
            <h3 style={{ fontWeight: 600, color: '#9f1239', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
              🔄 Fortaleza del Patrón
            </h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              {[1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: '50%',
                    background: i <= cycleAnalysis.cycleStrength ? '#e11d48' : '#fecdd3',
                  }}
                />
              ))}
              <span style={{ fontSize: 14, color: '#9f1239', marginLeft: 8 }}>
                {cycleAnalysis.cycleStrength}/5
              </span>
            </div>
            <p style={{ fontSize: 13, color: '#be123c' }}>{cycleAnalysis.prognosis}</p>
          </div>
        )}

        {/* Puntos de ruptura */}
        {cycleAnalysis && cycleAnalysis.breakingPoints.length > 0 && (
          <div style={{ ...styles.analysisSection, background: '#d1fae5', borderColor: '#6ee7b7' }}>
            <h3 style={{ fontWeight: 600, color: '#047857', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
              🎯 Cómo romper el ciclo
            </h3>
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              {cycleAnalysis.breakingPoints.slice(0, 3).map((point, i) => (
                <li key={i} style={{ fontSize: 13, color: '#065f46', marginBottom: 4 }}>
                  {point}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Técnicas sugeridas */}
        {suggestions.length > 0 && (
          <div style={{ marginTop: 16 }}>
            <h3 style={{ fontWeight: 600, color: '#1f2937', marginBottom: 12 }}>
              Técnicas recomendadas:
            </h3>
            {suggestions.slice(0, 3).map(({ technique, reason }) => {
              const info = TCC_TECHNIQUES_INFO[technique as keyof typeof TCC_TECHNIQUES_INFO];
              if (!info) return null;
              return (
                <motion.button
                  key={technique}
                  style={{
                    ...styles.optionCard,
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    marginBottom: 8,
                  }}
                  whileHover={{ scale: 1.01 }}
                  onClick={() => navigate(info.route)}
                >
                  <span style={{ fontSize: 28 }}>{info.emoji}</span>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontWeight: 600, color: '#1f2937', margin: 0 }}>{info.name}</p>
                    <p style={{ fontSize: 12, color: '#6b7280', margin: 0 }}>{reason}</p>
                  </div>
                  <span style={{ color: '#9ca3af' }}>→</span>
                </motion.button>
              );
            })}
          </div>
        )}
      </div>

      <motion.button
        style={{ ...styles.button, ...styles.primaryButton, marginTop: 16 }}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={goNext}
      >
        Finalizar ✓
      </motion.button>
    </div>
  );

  const renderComplete = () => (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', delay: 0.2 }}
        style={{
          width: 96,
          height: 96,
          background: 'linear-gradient(135deg, #10b981, #059669)',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 24,
        }}
      >
        <span style={{ fontSize: 48 }}>🏆</span>
      </motion.div>

      <h2 style={{ fontSize: 24, fontWeight: 700, color: '#1f2937', marginBottom: 8 }}>¡Análisis Completo!</h2>
      <p style={{ color: '#6b7280', marginBottom: 24 }}>
        Has dado un paso importante en el autoconocimiento
      </p>

      {/* Puntos ganados */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4 }}
        style={{
          background: 'linear-gradient(135deg, #fef3c7, #fde68a)',
          borderRadius: 16,
          padding: 20,
          marginBottom: 24,
          width: '100%',
          maxWidth: 280,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          <span style={{ fontSize: 24 }}>⭐</span>
          <span style={{ fontSize: 28, fontWeight: 700, color: '#92400e' }}>+{pointsEarned} pts</span>
        </div>
        <p style={{ fontSize: 14, color: '#78350f', marginTop: 8 }}>¡Puntos de autoconocimiento!</p>
      </motion.div>

      <div style={{ ...styles.infoBox, background: '#e0e7ff', width: '100%', marginBottom: 24 }}>
        <h3 style={{ fontWeight: 600, color: '#3730a3', marginBottom: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          💡 Lo que aprendiste hoy
        </h3>
        <p style={{ fontSize: 14, color: '#4338ca' }}>
          Identificaste tu ciclo de comportamiento y entendiste qué lo mantiene.
          Reconocer patrones es el primer paso para cambiarlos.
        </p>
      </div>

      <div style={{ width: '100%' }}>
        <motion.button
          style={{ ...styles.button, ...styles.primaryButton, marginBottom: 12 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => {
            if (onComplete && savedAnalysis?.id) {
              onComplete(savedAnalysis.id);
            }
            navigate('/dashboard');
          }}
        >
          Volver al Inicio
        </motion.button>

        <motion.button
          style={{ ...styles.button, ...styles.secondaryButton }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => {
            // Reset all state
            setPhase('intro');
            setSituation('');
            setSelectedEmotions([]);
            setSelectedSensations([]);
            setAutomaticThoughts('');
            setBehaviorType(null);
            setBehaviorDescription('');
            setBehaviorIntensity(3);
            setDuration(null);
            setFrequency(null);
            setAutomaticity(3);
            setShortTermFeeling('');
            setHadRelief(null);
            setReliefLevel(3);
            setFeltGuilty(null);
            setTaskStatus(null);
            setLongTermImpact('');
            setSavedAnalysis(null);
            setSuggestions([]);
            setInsights(null);
            setBehaviorFunctionResult(null);
            setReinforcementResult(null);
            setCycleAnalysis(null);
            setPointsEarned(0);
          }}
        >
          🔄 Hacer otro análisis
        </motion.button>
      </div>
    </div>
  );

  // Renderizado principal
  const renderPhase = () => {
    switch (phase) {
      case 'intro': return renderIntro();
      case 'antecedent': return renderAntecedent();
      case 'antecedent_deep': return renderAntecedentDeep();
      case 'behavior': return renderBehavior();
      case 'behavior_deep': return renderBehaviorDeep();
      case 'consequence': return renderConsequence();
      case 'consequence_deep': return renderConsequenceDeep();
      case 'analysis': return renderAnalysis();
      case 'complete': return renderComplete();
      default: return renderIntro();
    }
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerInner}>
          <button style={styles.backButton} onClick={goBack}>
            <span style={{ fontSize: 20, color: '#667eea' }}>←</span>
          </button>

          <div style={styles.progressBar}>
            <motion.div
              style={styles.progressFill}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>
      </div>

      {/* Content */}
      <div style={styles.content}>
        <div style={styles.card}>
          <AnimatePresence mode="wait">
            <motion.div
              key={phase}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              style={{ height: '100%' }}
            >
              {renderPhase()}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default FunctionalAnalysisFlow;
