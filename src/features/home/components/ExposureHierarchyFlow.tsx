/**
 * ExposureHierarchyFlow - Flujo de Exposición Gradual
 *
 * Guía al usuario a crear y trabajar con jerarquías de exposición.
 *
 * Principio TCC: "La evitación mantiene el miedo. La exposición lo reduce."
 */

import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HIERARCHY_TEMPLATES,
  LEVEL_STATUS,
  HierarchyTemplateId,
  LevelStatus,
  createHierarchyFromTemplate,
  getUserExposureHierarchies,
  getExposureHierarchy,
  recordLevelAttempt,
  calculateHierarchyProgress,
  getNextRecommendedAction,
  getMotivationalMessage,
  getDifficultyColor,
  getDifficultyLabel,
  formatAnxietyProgress,
  getExposureStats,
} from '../../../db/operations/exposureHierarchy';
import { ExposureHierarchy, ExposureHierarchyLevel } from '../../../db/database';

// ============================================================================
// TIPOS
// ============================================================================

type View =
  | 'list'
  | 'templates'
  | 'hierarchy'
  | 'attempt'
  | 'result'
  | 'stats';

interface Props {
  userId: string;
  hierarchyId?: string;
  onComplete?: () => void;
}

// ============================================================================
// ESTILOS
// ============================================================================

const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
    padding: 20,
    display: 'flex',
    flexDirection: 'column',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  backButton: {
    background: 'rgba(255,255,255,0.2)',
    border: 'none',
    borderRadius: '50%',
    width: 40,
    height: 40,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    color: 'white',
    fontSize: 18,
  },
  headerTitle: {
    flex: 1,
    color: 'white',
    fontSize: 18,
    fontWeight: 600,
  },
  content: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
  },
  card: {
    background: 'white',
    borderRadius: 24,
    padding: 24,
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflowY: 'auto',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 700,
    color: '#333',
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
  },
  emptyState: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    padding: 20,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 600,
    color: '#333',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
  },
  hierarchyList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  },
  hierarchyCard: {
    background: '#f8f9fa',
    borderRadius: 16,
    padding: 16,
    cursor: 'pointer',
    border: '2px solid transparent',
    transition: 'all 0.2s',
  },
  hierarchyHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  hierarchyEmoji: {
    fontSize: 32,
  },
  hierarchyInfo: {
    flex: 1,
  },
  hierarchyName: {
    fontSize: 16,
    fontWeight: 600,
    color: '#333',
  },
  hierarchyProgress: {
    fontSize: 12,
    color: '#666',
  },
  progressBarContainer: {
    height: 6,
    background: '#e0e0e0',
    borderRadius: 3,
    overflow: 'hidden',
    marginTop: 8,
  },
  progressBarFill: {
    height: '100%',
    background: 'linear-gradient(90deg, #11998e, #38ef7d)',
    borderRadius: 3,
    transition: 'width 0.3s',
  },
  templateGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: 12,
  },
  templateCard: {
    background: '#f8f9fa',
    borderRadius: 16,
    padding: 16,
    cursor: 'pointer',
    textAlign: 'center',
    border: '2px solid transparent',
    transition: 'all 0.2s',
  },
  templateCardSelected: {
    background: '#e8f5e9',
    borderColor: '#4CAF50',
  },
  templateEmoji: {
    fontSize: 40,
    marginBottom: 8,
  },
  templateName: {
    fontSize: 14,
    fontWeight: 600,
    color: '#333',
    marginBottom: 4,
  },
  templateDescription: {
    fontSize: 12,
    color: '#666',
  },
  ladderContainer: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
    padding: '20px 0',
  },
  levelCard: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 12,
    background: '#f8f9fa',
    border: '2px solid #e0e0e0',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  levelCardAvailable: {
    background: '#e8f5e9',
    borderColor: '#4CAF50',
  },
  levelCardCompleted: {
    background: '#e3f2fd',
    borderColor: '#2196F3',
  },
  levelCardLocked: {
    opacity: 0.6,
    cursor: 'not-allowed',
  },
  levelNumber: {
    width: 36,
    height: 36,
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 700,
    fontSize: 16,
    color: 'white',
  },
  levelInfo: {
    flex: 1,
  },
  levelTitle: {
    fontSize: 14,
    fontWeight: 600,
    color: '#333',
  },
  levelDescription: {
    fontSize: 12,
    color: '#666',
  },
  levelStatus: {
    fontSize: 20,
  },
  motivationalBanner: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    borderRadius: 16,
    padding: 16,
    color: 'white',
    marginBottom: 16,
    textAlign: 'center',
  },
  motivationalText: {
    fontSize: 14,
    fontStyle: 'italic',
  },
  attemptSection: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
  },
  attemptLevelCard: {
    background: '#f8f9fa',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    textAlign: 'center',
  },
  attemptLevelEmoji: {
    fontSize: 48,
    marginBottom: 8,
  },
  attemptLevelTitle: {
    fontSize: 20,
    fontWeight: 700,
    color: '#333',
    marginBottom: 4,
  },
  attemptLevelDescription: {
    fontSize: 14,
    color: '#666',
  },
  anxietySlider: {
    marginBottom: 20,
  },
  sliderLabel: {
    fontSize: 14,
    fontWeight: 600,
    color: '#333',
    marginBottom: 12,
    display: 'flex',
    justifyContent: 'space-between',
  },
  anxietyValue: {
    fontSize: 32,
    fontWeight: 700,
    textAlign: 'center',
    marginBottom: 8,
  },
  resultCard: {
    background: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
    borderRadius: 20,
    padding: 24,
    color: 'white',
    textAlign: 'center',
    marginBottom: 20,
  },
  resultEmoji: {
    fontSize: 64,
    marginBottom: 12,
  },
  resultTitle: {
    fontSize: 22,
    fontWeight: 700,
    marginBottom: 8,
  },
  resultMessage: {
    fontSize: 14,
    opacity: 0.9,
    marginBottom: 16,
  },
  statBadge: {
    display: 'inline-block',
    background: 'rgba(255,255,255,0.2)',
    borderRadius: 20,
    padding: '6px 14px',
    fontSize: 13,
    margin: 4,
  },
  button: {
    width: '100%',
    padding: '16px 24px',
    borderRadius: 12,
    border: 'none',
    fontSize: 16,
    fontWeight: 600,
    cursor: 'pointer',
    marginTop: 'auto',
  },
  primaryButton: {
    background: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
    color: 'white',
  },
  secondaryButton: {
    background: '#f0f0f0',
    color: '#333',
    marginTop: 8,
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    background: '#f8f9fa',
    borderRadius: 12,
    padding: 16,
    textAlign: 'center',
  },
  statValue: {
    fontSize: 28,
    fontWeight: 700,
    color: '#11998e',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  completedToggle: {
    display: 'flex',
    gap: 10,
    marginBottom: 16,
  },
  toggleButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    border: '2px solid #e0e0e0',
    background: 'white',
    fontSize: 14,
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
};

// ============================================================================
// COMPONENTE PRINCIPAL
// ============================================================================

export const ExposureHierarchyFlow: React.FC<Props> = ({
  userId,
  hierarchyId: initialHierarchyId,
  onComplete,
}) => {
  const navigate = useNavigate();
  const { id: paramId } = useParams<{ id: string }>();

  // Estado
  const [view, setView] = useState<View>('list');
  const [hierarchies, setHierarchies] = useState<ExposureHierarchy[]>([]);
  const [currentHierarchy, setCurrentHierarchy] = useState<ExposureHierarchy | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<HierarchyTemplateId | null>(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<Awaited<ReturnType<typeof getExposureStats>> | null>(null);

  // Estado del intento
  const [attemptLevelIndex, setAttemptLevelIndex] = useState<number | null>(null);
  const [anxietyBefore, setAnxietyBefore] = useState(50);
  const [anxietyAfter, setAnxietyAfter] = useState(50);
  const [notes, setNotes] = useState('');
  const [attemptCompleted, setAttemptCompleted] = useState(true);

  // Estado del resultado
  const [attemptResult, setAttemptResult] = useState<Awaited<ReturnType<typeof recordLevelAttempt>> | null>(null);

  // Efectos
  useEffect(() => {
    loadHierarchies();
  }, [userId]);

  useEffect(() => {
    const hierarchyIdToLoad = initialHierarchyId || paramId;
    if (hierarchyIdToLoad) {
      loadHierarchy(Number(hierarchyIdToLoad));
    }
  }, [initialHierarchyId, paramId]);

  const loadHierarchies = async () => {
    setLoading(true);
    try {
      const result = await getUserExposureHierarchies(userId, {
        includeCompleted: true,
      });
      setHierarchies(result);
    } catch (err) {
      console.error('Error loading hierarchies:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadHierarchy = async (id: number) => {
    try {
      const hierarchy = await getExposureHierarchy(id);
      if (hierarchy) {
        setCurrentHierarchy(hierarchy);
        setView('hierarchy');
      }
    } catch (err) {
      console.error('Error loading hierarchy:', err);
    }
  };

  const loadStats = async () => {
    try {
      const result = await getExposureStats(userId);
      setStats(result);
      setView('stats');
    } catch (err) {
      console.error('Error loading stats:', err);
    }
  };

  const createNewHierarchy = async () => {
    if (!selectedTemplate) return;

    try {
      const id = await createHierarchyFromTemplate(userId, selectedTemplate);
      await loadHierarchies();
      await loadHierarchy(id);
    } catch (err) {
      console.error('Error creating hierarchy:', err);
    }
  };

  const startAttempt = (levelIndex: number) => {
    const level = currentHierarchy?.levels[levelIndex];
    if (!level || level.status === 'locked') return;

    setAttemptLevelIndex(levelIndex);
    setAnxietyBefore(level.predictedAnxiety);
    setAnxietyAfter(level.predictedAnxiety);
    setNotes('');
    setAttemptCompleted(true);
    setView('attempt');
  };

  const submitAttempt = async () => {
    if (!currentHierarchy || attemptLevelIndex === null) return;

    try {
      const result = await recordLevelAttempt(
        currentHierarchy.id!,
        attemptLevelIndex,
        {
          completed: attemptCompleted,
          anxietyBefore,
          anxietyAfter,
          notes: notes || undefined,
        }
      );

      setAttemptResult(result);
      await loadHierarchy(currentHierarchy.id!);
      setView('result');
    } catch (err) {
      console.error('Error submitting attempt:', err);
    }
  };

  // ============================================================================
  // RENDERIZADO
  // ============================================================================

  const renderList = () => (
    <>
      <h2 style={styles.sectionTitle}>Mis Escaleras</h2>
      <p style={styles.sectionSubtitle}>
        Supera tus miedos paso a paso
      </p>

      {hierarchies.length === 0 ? (
        <div style={styles.emptyState}>
          <div style={styles.emptyEmoji}>🪜</div>
          <div style={styles.emptyTitle}>Aún no tienes escaleras</div>
          <div style={styles.emptyText}>
            Crea tu primera escalera de exposición para empezar.
          </div>
        </div>
      ) : (
        <div style={styles.hierarchyList}>
          {hierarchies.map((hierarchy) => {
            const progress = calculateHierarchyProgress(hierarchy);
            const template = Object.values(HIERARCHY_TEMPLATES).find(
              t => t.targetBehavior === hierarchy.targetBehavior
            );

            return (
              <motion.div
                key={hierarchy.id}
                style={styles.hierarchyCard}
                whileHover={{ scale: 1.02 }}
                onClick={() => loadHierarchy(hierarchy.id!)}
              >
                <div style={styles.hierarchyHeader}>
                  <span style={styles.hierarchyEmoji}>
                    {template?.emoji || '🪜'}
                  </span>
                  <div style={styles.hierarchyInfo}>
                    <div style={styles.hierarchyName}>{hierarchy.targetBehavior}</div>
                    <div style={styles.hierarchyProgress}>
                      {progress.percentComplete}% completado •
                      Nivel {hierarchy.currentLevelIndex + 1}/{hierarchy.levels.length}
                    </div>
                  </div>
                  <span>→</span>
                </div>
                <div style={styles.progressBarContainer}>
                  <div
                    style={{
                      ...styles.progressBarFill,
                      width: `${progress.percentComplete}%`,
                    }}
                  />
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      <motion.button
        style={{ ...styles.button, ...styles.primaryButton, marginTop: 20 } as React.CSSProperties}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => setView('templates')}
      >
        + Nueva escalera
      </motion.button>

      <motion.button
        style={{ ...styles.button, ...styles.secondaryButton } as React.CSSProperties}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={loadStats}
      >
        📊 Ver estadísticas
      </motion.button>
    </>
  );

  const renderTemplates = () => (
    <>
      <h2 style={styles.sectionTitle}>Elige una plantilla</h2>
      <p style={styles.sectionSubtitle}>
        Selecciona una situación para trabajar
      </p>

      <div style={styles.templateGrid}>
        {Object.entries(HIERARCHY_TEMPLATES)
          .filter(([key]) => key !== 'custom')
          .map(([key, template]) => (
            <motion.div
              key={key}
              style={{
                ...styles.templateCard,
                ...(selectedTemplate === key ? styles.templateCardSelected : {}),
              }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setSelectedTemplate(key as HierarchyTemplateId)}
            >
              <div style={styles.templateEmoji}>{template.emoji}</div>
              <div style={styles.templateName}>{template.name}</div>
              <div style={styles.templateDescription}>{template.description}</div>
            </motion.div>
          ))}
      </div>

      <motion.button
        style={{
          ...styles.button,
          ...styles.primaryButton,
          marginTop: 20,
          opacity: selectedTemplate ? 1 : 0.5,
        } as React.CSSProperties}
        whileHover={selectedTemplate ? { scale: 1.02 } : {}}
        whileTap={selectedTemplate ? { scale: 0.98 } : {}}
        onClick={createNewHierarchy}
        disabled={!selectedTemplate}
      >
        Crear escalera
      </motion.button>
    </>
  );

  const renderHierarchy = () => {
    if (!currentHierarchy) return null;

    const progress = calculateHierarchyProgress(currentHierarchy);
    const nextAction = getNextRecommendedAction(currentHierarchy);
    const motivational = getMotivationalMessage(currentHierarchy);

    return (
      <>
        <div style={{ marginBottom: 16 }}>
          <h2 style={styles.sectionTitle}>{currentHierarchy.targetBehavior}</h2>
          <p style={styles.sectionSubtitle}>
            {progress.percentComplete}% completado
          </p>
        </div>

        <div style={styles.motivationalBanner}>
          <div style={styles.motivationalText}>{motivational}</div>
        </div>

        {nextAction.action !== 'complete' && nextAction.level && (
          <motion.div
            style={{
              background: '#e8f5e9',
              borderRadius: 12,
              padding: 12,
              marginBottom: 16,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              cursor: 'pointer',
            }}
            whileHover={{ scale: 1.02 }}
            onClick={() => {
              const index = currentHierarchy.levels.findIndex(
                l => l.id === nextAction.level?.id
              );
              if (index >= 0) startAttempt(index);
            }}
          >
            <span style={{ fontSize: 24 }}>💡</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#2e7d32' }}>
                Siguiente paso recomendado
              </div>
              <div style={{ fontSize: 12, color: '#666' }}>
                {nextAction.reason}
              </div>
            </div>
            <span>→</span>
          </motion.div>
        )}

        <div style={styles.ladderContainer}>
          {[...currentHierarchy.levels].reverse().map((level, reverseIndex) => {
            const realIndex = currentHierarchy.levels.length - 1 - reverseIndex;
            const statusInfo = LEVEL_STATUS[level.status as LevelStatus];
            const isLocked = level.status === 'locked';
            const isAvailable = level.status === 'available' || level.status === 'in_progress';
            const isCompleted = level.status === 'completed';

            return (
              <motion.div
                key={level.id}
                style={{
                  ...styles.levelCard,
                  ...(isAvailable ? styles.levelCardAvailable : {}),
                  ...(isCompleted ? styles.levelCardCompleted : {}),
                  ...(isLocked ? styles.levelCardLocked : {}),
                }}
                whileHover={!isLocked ? { scale: 1.02 } : {}}
                onClick={() => !isLocked && startAttempt(realIndex)}
              >
                <div
                  style={{
                    ...styles.levelNumber,
                    background: getDifficultyColor(level.predictedDifficulty),
                  }}
                >
                  {level.order}
                </div>
                <div style={styles.levelInfo}>
                  <div style={styles.levelTitle}>{level.description}</div>
                  <div style={styles.levelDescription}>
                    {getDifficultyLabel(level.predictedDifficulty)}
                    {level.attempts.length > 0 && ` • ${level.attempts.length} intento(s)`}
                  </div>
                </div>
                <div style={styles.levelStatus}>{statusInfo.emoji}</div>
              </motion.div>
            );
          })}
        </div>

        <motion.button
          style={{ ...styles.button, ...styles.secondaryButton } as React.CSSProperties}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => {
            setCurrentHierarchy(null);
            setView('list');
          }}
        >
          Volver a mis escaleras
        </motion.button>
      </>
    );
  };

  const renderAttempt = () => {
    if (attemptLevelIndex === null || !currentHierarchy) return null;
    const level = currentHierarchy.levels[attemptLevelIndex];

    return (
      <div style={styles.attemptSection}>
        <div style={styles.attemptLevelCard}>
          <div style={styles.attemptLevelEmoji}>🎯</div>
          <div style={styles.attemptLevelTitle}>{level.description}</div>
          <div style={styles.attemptLevelDescription}>
            Dificultad: {getDifficultyLabel(level.predictedDifficulty)}
          </div>
        </div>

        <div style={styles.anxietySlider}>
          <div style={styles.sliderLabel}>
            <span>Ansiedad ANTES (0-100)</span>
            <span>{anxietyBefore}</span>
          </div>
          <div style={styles.anxietyValue}>
            {anxietyBefore <= 30 ? '😌' : anxietyBefore <= 60 ? '😐' : '😰'}
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={anxietyBefore}
            onChange={(e) => setAnxietyBefore(Number(e.target.value))}
            style={{ width: '100%' }}
          />
        </div>

        <div style={styles.completedToggle}>
          <motion.button
            style={{
              ...styles.toggleButton,
              borderColor: attemptCompleted ? '#4CAF50' : '#e0e0e0',
              background: attemptCompleted ? '#e8f5e9' : 'white',
            } as React.CSSProperties}
            whileTap={{ scale: 0.95 }}
            onClick={() => setAttemptCompleted(true)}
          >
            ✅ Completé el nivel
          </motion.button>
          <motion.button
            style={{
              ...styles.toggleButton,
              borderColor: !attemptCompleted ? '#F44336' : '#e0e0e0',
              background: !attemptCompleted ? '#ffebee' : 'white',
            } as React.CSSProperties}
            whileTap={{ scale: 0.95 }}
            onClick={() => setAttemptCompleted(false)}
          >
            ❌ No lo completé
          </motion.button>
        </div>

        <div style={styles.anxietySlider}>
          <div style={styles.sliderLabel}>
            <span>Ansiedad DESPUÉS (0-100)</span>
            <span>{anxietyAfter}</span>
          </div>
          <div style={styles.anxietyValue}>
            {anxietyAfter <= 30 ? '😌' : anxietyAfter <= 60 ? '😐' : '😰'}
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={anxietyAfter}
            onChange={(e) => setAnxietyAfter(Number(e.target.value))}
            style={{ width: '100%' }}
          />
        </div>

        <motion.button
          style={{ ...styles.button, ...styles.primaryButton } as React.CSSProperties}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={submitAttempt}
        >
          Registrar intento
        </motion.button>
      </div>
    );
  };

  const renderResult = () => {
    if (!attemptResult) return null;

    const anxietyProgress = formatAnxietyProgress(anxietyBefore, anxietyAfter);

    return (
      <>
        <div style={styles.resultCard}>
          <div style={styles.resultEmoji}>
            {attemptResult.levelCompleted ? '🎉' : attemptCompleted ? '👍' : '🌱'}
          </div>
          <div style={styles.resultTitle}>
            {attemptResult.levelCompleted ? '¡Nivel completado!' :
             attemptCompleted ? '¡Buen intento!' : '¡Sigue adelante!'}
          </div>
          <div style={styles.resultMessage}>
            {attemptResult.feedback}
          </div>

          <div>
            <span style={styles.statBadge}>
              {anxietyProgress.emoji} Ansiedad: {anxietyProgress.text}
            </span>
            {attemptResult.nextLevelUnlocked && (
              <span style={styles.statBadge}>
                🔓 Nuevo nivel desbloqueado
              </span>
            )}
          </div>
        </div>

        <motion.button
          style={{ ...styles.button, ...styles.primaryButton } as React.CSSProperties}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setView('hierarchy')}
        >
          Ver mi escalera
        </motion.button>

        <motion.button
          style={{ ...styles.button, ...styles.secondaryButton } as React.CSSProperties}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => {
            setAttemptResult(null);
            setView('attempt');
          }}
        >
          Intentar de nuevo
        </motion.button>
      </>
    );
  };

  const renderStats = () => (
    <>
      <h2 style={styles.sectionTitle}>Tus Estadísticas</h2>
      <p style={styles.sectionSubtitle}>
        Tu progreso en exposición gradual
      </p>

      {stats ? (
        <div style={styles.statsGrid}>
          <div style={styles.statCard}>
            <div style={styles.statValue}>{stats.totalHierarchies}</div>
            <div style={styles.statLabel}>Escaleras creadas</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statValue}>{stats.completedHierarchies}</div>
            <div style={styles.statLabel}>Completadas</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statValue}>{stats.totalAttempts}</div>
            <div style={styles.statLabel}>Intentos totales</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statValue}>{stats.overallSuccessRate}%</div>
            <div style={styles.statLabel}>Tasa de éxito</div>
          </div>
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: 40, color: '#666' }}>
          Cargando estadísticas...
        </div>
      )}

      <motion.button
        style={{ ...styles.button, ...styles.secondaryButton } as React.CSSProperties}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => setView('list')}
      >
        Volver
      </motion.button>
    </>
  );

  const renderView = () => {
    switch (view) {
      case 'list': return renderList();
      case 'templates': return renderTemplates();
      case 'hierarchy': return renderHierarchy();
      case 'attempt': return renderAttempt();
      case 'result': return renderResult();
      case 'stats': return renderStats();
      default: return renderList();
    }
  };

  const handleBack = () => {
    switch (view) {
      case 'templates':
        setView('list');
        break;
      case 'hierarchy':
        setCurrentHierarchy(null);
        setView('list');
        break;
      case 'attempt':
        setAttemptLevelIndex(null);
        setView('hierarchy');
        break;
      case 'result':
        setAttemptResult(null);
        setView('hierarchy');
        break;
      case 'stats':
        setView('list');
        break;
      default:
        navigate(-1);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <button style={styles.backButton} onClick={handleBack}>
          ←
        </button>
        <span style={styles.headerTitle}>
          {view === 'stats' ? 'Estadísticas' :
           view === 'hierarchy' && currentHierarchy ? currentHierarchy.targetBehavior :
           'Exposición Gradual'}
        </span>
      </div>

      <div style={styles.content}>
        <AnimatePresence mode="wait">
          <motion.div
            key={view}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
            style={styles.card}
          >
            {loading && view === 'list' ? (
              <div style={{ textAlign: 'center', padding: 40, color: '#666' }}>
                Cargando...
              </div>
            ) : (
              renderView()
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default ExposureHierarchyFlow;
