/**
 * TCCInterventionSelector - Selector de Intervenciones TCC
 *
 * Componente que muestra sugerencias de técnicas TCC basadas
 * en el contexto del usuario (estado emocional, energía, ruta, etc.)
 *
 * Usa el TCCEngine para obtener recomendaciones personalizadas.
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  selectIntervention,
  getQuickSuggestion,
  logIntervention,
  TCC_TECHNIQUES_INFO,
  UNIFIED_BARRIERS,
  InterventionSuggestion,
  UserContext,
  getCurrentTimeSlot,
} from '../../../services/TCCEngine';
import { MoodLevel, EnergyLevel, RouteType, TCCTechnique } from '../../../db/database';

// ============================================================================
// TIPOS
// ============================================================================

interface TCCInterventionSelectorProps {
  userId: string;
  currentRoute: RouteType;
  initialMood?: MoodLevel;
  initialEnergy?: EnergyLevel;
  onTechniqueSelected?: (technique: TCCTechnique) => void;
  compact?: boolean;
  showAlternatives?: boolean;
  autoFetch?: boolean;
}

// ============================================================================
// ESTILOS
// ============================================================================

const styles: Record<string, React.CSSProperties> = {
  container: {
    width: '100%',
    padding: 16,
  },
  compactContainer: {
    padding: 12,
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
  },
  headerEmoji: {
    fontSize: 28,
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 600,
    color: '#333',
    margin: 0,
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#666',
    margin: '4px 0 0 0',
  },
  suggestionCard: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    borderRadius: 16,
    padding: 20,
    color: 'white',
    marginBottom: 16,
    boxShadow: '0 4px 15px rgba(102, 126, 234, 0.3)',
  },
  suggestionHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  techniqueEmoji: {
    fontSize: 40,
    filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.2))',
  },
  techniqueInfo: {
    flex: 1,
  },
  techniqueName: {
    fontSize: 20,
    fontWeight: 700,
    margin: 0,
  },
  techniqueDuration: {
    fontSize: 13,
    opacity: 0.9,
    margin: '4px 0 0 0',
  },
  confidenceBadge: {
    background: 'rgba(255,255,255,0.2)',
    borderRadius: 20,
    padding: '4px 10px',
    fontSize: 12,
  },
  reason: {
    fontSize: 14,
    lineHeight: 1.5,
    opacity: 0.95,
    marginBottom: 12,
  },
  validationMessage: {
    background: 'rgba(255,255,255,0.15)',
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    fontStyle: 'italic',
    marginBottom: 16,
  },
  startButton: {
    width: '100%',
    background: 'white',
    color: '#667eea',
    border: 'none',
    borderRadius: 12,
    padding: '14px 20px',
    fontSize: 16,
    fontWeight: 600,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    transition: 'transform 0.2s',
  },
  alternativesSection: {
    marginTop: 16,
  },
  alternativesTitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
    fontWeight: 500,
  },
  alternativesList: {
    display: 'flex',
    gap: 10,
    flexWrap: 'wrap' as const,
  },
  alternativeChip: {
    background: '#f5f5f5',
    borderRadius: 20,
    padding: '8px 14px',
    fontSize: 13,
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    cursor: 'pointer',
    border: '1px solid #e0e0e0',
    transition: 'all 0.2s',
  },
  barrierTag: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 4,
    background: 'rgba(255,255,255,0.2)',
    borderRadius: 15,
    padding: '4px 10px',
    fontSize: 12,
    marginTop: 8,
  },
  loadingContainer: {
    textAlign: 'center' as const,
    padding: 40,
  },
  loadingSpinner: {
    width: 40,
    height: 40,
    border: '3px solid #f0f0f0',
    borderTop: '3px solid #667eea',
    borderRadius: '50%',
    margin: '0 auto 16px',
    animation: 'spin 1s linear infinite',
  },
  loadingText: {
    color: '#666',
    fontSize: 14,
  },
  errorContainer: {
    background: '#ffebee',
    borderRadius: 12,
    padding: 16,
    textAlign: 'center' as const,
  },
  errorText: {
    color: '#c62828',
    fontSize: 14,
  },
  retryButton: {
    marginTop: 12,
    background: '#c62828',
    color: 'white',
    border: 'none',
    borderRadius: 8,
    padding: '8px 16px',
    cursor: 'pointer',
  },
  moodEnergySelector: {
    display: 'flex',
    gap: 12,
    marginBottom: 16,
  },
  selectorGroup: {
    flex: 1,
  },
  selectorLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 6,
    fontWeight: 500,
  },
  selectorOptions: {
    display: 'flex',
    gap: 6,
  },
  selectorOption: {
    flex: 1,
    padding: '8px 4px',
    background: '#f5f5f5',
    border: '2px solid transparent',
    borderRadius: 8,
    fontSize: 18,
    cursor: 'pointer',
    textAlign: 'center' as const,
    transition: 'all 0.2s',
  },
  selectorOptionActive: {
    background: '#e8f5e9',
    borderColor: '#4CAF50',
  },
};

// ============================================================================
// MOOD Y ENERGY OPTIONS
// ============================================================================

const MOOD_OPTIONS: { value: MoodLevel; emoji: string; label: string }[] = [
  { value: 'very_bad', emoji: '😢', label: 'Muy mal' },
  { value: 'bad', emoji: '😟', label: 'Mal' },
  { value: 'neutral', emoji: '😐', label: 'Normal' },
  { value: 'good', emoji: '😊', label: 'Bien' },
  { value: 'very_good', emoji: '😄', label: 'Muy bien' },
];

const ENERGY_OPTIONS: { value: EnergyLevel; emoji: string; label: string }[] = [
  { value: 'very_low', emoji: '🔋', label: 'Muy baja' },
  { value: 'low', emoji: '🔋', label: 'Baja' },
  { value: 'medium', emoji: '🔋', label: 'Media' },
  { value: 'high', emoji: '🔋', label: 'Alta' },
  { value: 'very_high', emoji: '⚡', label: 'Muy alta' },
];

// ============================================================================
// COMPONENTE PRINCIPAL
// ============================================================================

export const TCCInterventionSelector: React.FC<TCCInterventionSelectorProps> = ({
  userId,
  currentRoute,
  initialMood = 'neutral',
  initialEnergy = 'medium',
  onTechniqueSelected,
  compact = false,
  showAlternatives = true,
  autoFetch = true,
}) => {
  const navigate = useNavigate();

  // Estado
  const [mood, setMood] = useState<MoodLevel>(initialMood);
  const [energy, setEnergy] = useState<EnergyLevel>(initialEnergy);
  const [suggestion, setSuggestion] = useState<InterventionSuggestion | null>(null);
  const [loading, setLoading] = useState(autoFetch);
  const [error, setError] = useState<string | null>(null);
  const [showSelector, setShowSelector] = useState(!autoFetch);

  // Efecto para cargar sugerencia
  useEffect(() => {
    if (autoFetch) {
      fetchSuggestion();
    }
  }, []);

  // Función para obtener sugerencia
  const fetchSuggestion = async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await getQuickSuggestion(userId, currentRoute, mood, energy);
      setSuggestion(result);
    } catch (err) {
      console.error('Error fetching TCC suggestion:', err);
      setError('No pudimos obtener una sugerencia. Intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  // Función para seleccionar técnica y navegar
  const handleSelectTechnique = async (technique: TCCTechnique) => {
    const info = TCC_TECHNIQUES_INFO[technique];

    // Log de la intervención (inicio)
    try {
      await logIntervention(userId, {
        technique,
        context: {
          userId,
          currentMood: mood,
          currentEnergy: energy,
          currentRoute,
          timeOfDay: getCurrentTimeSlot(),
          detectedBarriers: suggestion?.barrier ? [suggestion.barrier.id] : [],
        },
        completed: false,
        moodBefore: mood,
        suggestedByEngine: technique === suggestion?.technique,
        userChoseAlternative: technique !== suggestion?.technique,
      });
    } catch (err) {
      console.error('Error logging intervention:', err);
    }

    // Callback si existe
    if (onTechniqueSelected) {
      onTechniqueSelected(technique);
    }

    // Navegar a la ruta de la técnica
    navigate(info.route);
  };

  // Renderizar loading
  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.loadingSpinner} />
        <p style={styles.loadingText}>Analizando el mejor enfoque para ti...</p>
      </div>
    );
  }

  // Renderizar error
  if (error) {
    return (
      <div style={styles.errorContainer}>
        <p style={styles.errorText}>{error}</p>
        <button style={styles.retryButton} onClick={fetchSuggestion}>
          Reintentar
        </button>
      </div>
    );
  }

  // Renderizar selector de mood/energy
  if (showSelector) {
    return (
      <div style={{ ...styles.container, ...(compact ? styles.compactContainer : {}) }}>
        <div style={styles.header}>
          <span style={styles.headerEmoji}>🎯</span>
          <div style={styles.headerText}>
            <h3 style={styles.headerTitle}>Cuéntame cómo estás</h3>
            <p style={styles.headerSubtitle}>
              Para darte la mejor recomendación
            </p>
          </div>
        </div>

        <div style={styles.moodEnergySelector}>
          {/* Selector de ánimo */}
          <div style={styles.selectorGroup}>
            <div style={styles.selectorLabel}>¿Cómo te sientes?</div>
            <div style={styles.selectorOptions}>
              {MOOD_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  style={{
                    ...styles.selectorOption,
                    ...(mood === option.value ? styles.selectorOptionActive : {}),
                  }}
                  onClick={() => setMood(option.value)}
                  title={option.label}
                >
                  {option.emoji}
                </button>
              ))}
            </div>
          </div>

          {/* Selector de energía */}
          <div style={styles.selectorGroup}>
            <div style={styles.selectorLabel}>¿Cuánta energía tienes?</div>
            <div style={styles.selectorOptions}>
              {ENERGY_OPTIONS.map((option, index) => (
                <button
                  key={option.value}
                  style={{
                    ...styles.selectorOption,
                    ...(energy === option.value ? styles.selectorOptionActive : {}),
                    opacity: 0.3 + (index * 0.15),
                  }}
                  onClick={() => setEnergy(option.value)}
                  title={option.label}
                >
                  {option.emoji}
                </button>
              ))}
            </div>
          </div>
        </div>

        <motion.button
          style={styles.startButton as any}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => {
            setShowSelector(false);
            fetchSuggestion();
          }}
        >
          Ver mi recomendación
        </motion.button>
      </div>
    );
  }

  // Renderizar sugerencia
  if (!suggestion) return null;

  const techniqueInfo = TCC_TECHNIQUES_INFO[suggestion.technique];

  return (
    <div style={{ ...styles.container, ...(compact ? styles.compactContainer : {}) }}>
      <AnimatePresence mode="wait">
        <motion.div
          key={suggestion.technique}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          {/* Header */}
          {!compact && (
            <div style={styles.header}>
              <span style={styles.headerEmoji}>💡</span>
              <div style={styles.headerText}>
                <h3 style={styles.headerTitle}>Te recomiendo</h3>
                <p style={styles.headerSubtitle}>
                  Basado en tu estado actual
                </p>
              </div>
            </div>
          )}

          {/* Tarjeta de sugerencia principal */}
          <motion.div
            style={styles.suggestionCard}
            whileHover={{ scale: 1.01 }}
          >
            <div style={styles.suggestionHeader}>
              <span style={styles.techniqueEmoji}>{techniqueInfo.emoji}</span>
              <div style={styles.techniqueInfo}>
                <h4 style={styles.techniqueName}>{techniqueInfo.name}</h4>
                <p style={styles.techniqueDuration}>
                  ~{suggestion.estimatedDuration} minutos
                </p>
              </div>
              <div style={styles.confidenceBadge}>
                {Math.round(suggestion.confidence * 100)}% match
              </div>
            </div>

            <p style={styles.reason}>{suggestion.reason}</p>

            <div style={styles.validationMessage}>
              "{suggestion.validationMessage}"
            </div>

            {/* Badge de barrera si existe */}
            {suggestion.barrier && (
              <div style={styles.barrierTag}>
                <span>{suggestion.barrier.emoji}</span>
                <span>{suggestion.barrier.name}</span>
              </div>
            )}

            <motion.button
              style={styles.startButton as any}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => handleSelectTechnique(suggestion.technique)}
            >
              <span>Empezar ahora</span>
              <span>→</span>
            </motion.button>
          </motion.div>

          {/* Alternativas */}
          {showAlternatives && suggestion.alternativeTechniques.length > 0 && (
            <div style={styles.alternativesSection}>
              <p style={styles.alternativesTitle}>
                También podrías probar:
              </p>
              <div style={styles.alternativesList}>
                {suggestion.alternativeTechniques.map((tech) => {
                  const info = TCC_TECHNIQUES_INFO[tech];
                  return (
                    <motion.button
                      key={tech}
                      style={styles.alternativeChip as any}
                      whileHover={{ scale: 1.05, background: '#e8f5e9' }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleSelectTechnique(tech)}
                    >
                      <span>{info.emoji}</span>
                      <span>{info.name}</span>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Botón para cambiar parámetros */}
          <motion.button
            style={{
              marginTop: 16,
              background: 'transparent',
              border: 'none',
              color: '#666',
              fontSize: 13,
              cursor: 'pointer',
              padding: 8,
              width: '100%',
            } as any}
            whileHover={{ color: '#333' }}
            onClick={() => setShowSelector(true)}
          >
            ↻ Ajustar mi estado
          </motion.button>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

// ============================================================================
// COMPONENTE COMPACTO PARA INTEGRACIÓN
// ============================================================================

interface QuickTCCSuggestionProps {
  userId: string;
  route: RouteType;
  mood: MoodLevel;
  energy: EnergyLevel;
  onSelect?: (technique: TCCTechnique) => void;
}

export const QuickTCCSuggestion: React.FC<QuickTCCSuggestionProps> = ({
  userId,
  route,
  mood,
  energy,
  onSelect,
}) => {
  const navigate = useNavigate();
  const [suggestion, setSuggestion] = useState<InterventionSuggestion | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const result = await getQuickSuggestion(userId, route, mood, energy);
        setSuggestion(result);
      } catch (err) {
        console.error('Error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [userId, route, mood, energy]);

  if (loading || !suggestion) return null;

  const info = TCC_TECHNIQUES_INFO[suggestion.technique];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        borderRadius: 12,
        padding: 14,
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        cursor: 'pointer',
      }}
      onClick={() => {
        if (onSelect) onSelect(suggestion.technique);
        navigate(info.route);
      }}
    >
      <span style={{ fontSize: 28 }}>{info.emoji}</span>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 600 }}>{info.name}</div>
        <div style={{ fontSize: 12, opacity: 0.9 }}>
          {suggestion.reason.split(',')[0]}
        </div>
      </div>
      <span style={{ fontSize: 20 }}>→</span>
    </motion.div>
  );
};

export default TCCInterventionSelector;
