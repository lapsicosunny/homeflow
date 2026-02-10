/**
 * SelfCompassionFlow - Flujo de Autocompasión (TCC)
 *
 * Basado en el modelo de Kristin Neff con 3 componentes:
 * 1. Mindfulness - Reconocer el sufrimiento sin juzgar
 * 2. Common Humanity - Conectar con la experiencia humana compartida
 * 3. Self-Kindness - Tratarse con amabilidad
 *
 * Complementa al Detective de Pensamientos enfocándose en la RELACIÓN
 * con uno mismo, no solo en el contenido de los pensamientos.
 *
 * Principio TCC: "No puedes cambiar lo que no aceptas primero"
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  createCompassionSession,
  updateCompassionSession,
  getCompassionPhrases,
  createPersonalPhrase,
  recordPhraseUse,
  toggleFavoritePhrase,
  getOrCreateCompassionStats,
  suggestPhrases,
  COMPASSION_POINTS,
  TRIGGER_INFO,
  PREDEFINED_PHRASES,
} from '../../../db/operations/selfCompassion';
import {
  SelfCompassionSession,
  CompassionPhrase,
  SelfCriticismTrigger,
  SelfCompassionComponent,
} from '../../../db/database';

// ============================================================================
// TIPOS
// ============================================================================

type Phase =
  | 'intro'
  | 'suffering'
  | 'suffering_voice'
  | 'mindfulness'
  | 'mindfulness_practice'
  | 'humanity'
  | 'humanity_connection'
  | 'kindness'
  | 'kindness_action'
  | 'complete';

interface Props {
  userId?: string;
  linkedThoughtRecordId?: number;
  linkedFunctionalAnalysisId?: number;
  initialSituation?: string;
  onComplete?: (sessionId: number) => void;
}

// ============================================================================
// CONSTANTES
// ============================================================================

const EMOTIONS = [
  { id: 'frustration', label: 'Frustración', emoji: '😤' },
  { id: 'shame', label: 'Vergüenza', emoji: '😳' },
  { id: 'guilt', label: 'Culpa', emoji: '😔' },
  { id: 'sadness', label: 'Tristeza', emoji: '😢' },
  { id: 'anxiety', label: 'Ansiedad', emoji: '😰' },
  { id: 'anger', label: 'Enojo', emoji: '😠' },
  { id: 'hopelessness', label: 'Desesperanza', emoji: '😞' },
  { id: 'exhaustion', label: 'Agotamiento', emoji: '😩' },
];

const BODY_LOCATIONS = [
  { id: 'chest', label: 'Pecho/Corazón', emoji: '💔' },
  { id: 'stomach', label: 'Estómago', emoji: '🤢' },
  { id: 'throat', label: 'Garganta', emoji: '😶' },
  { id: 'shoulders', label: 'Hombros/Cuello', emoji: '💪' },
  { id: 'head', label: 'Cabeza', emoji: '🤕' },
  { id: 'whole_body', label: 'Todo el cuerpo', emoji: '🫠' },
];

// ============================================================================
// ESTILOS
// ============================================================================

const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(180deg, #fdf4ff 0%, #fae8ff 50%, #f5d0fe 100%)',
    padding: 20,
    display: 'flex',
    flexDirection: 'column',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    marginBottom: 20,
  },
  backButton: {
    background: 'none',
    border: 'none',
    fontSize: 24,
    cursor: 'pointer',
    padding: 8,
  },
  progress: {
    flex: 1,
    height: 6,
    background: '#e9d5ff',
    borderRadius: 3,
    marginLeft: 12,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    background: 'linear-gradient(90deg, #a855f7, #ec4899)',
    borderRadius: 3,
    transition: 'width 0.3s ease',
  },
  content: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
  },
  phaseIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 16px',
    boxShadow: '0 4px 12px rgba(168, 85, 247, 0.3)',
  },
  phaseTitle: {
    fontSize: 22,
    fontWeight: 700,
    color: '#581c87',
    marginBottom: 8,
    textAlign: 'center' as const,
  },
  phaseSubtitle: {
    fontSize: 14,
    color: '#7e22ce',
    textAlign: 'center' as const,
    marginBottom: 24,
  },
  textarea: {
    width: '100%',
    padding: 16,
    borderRadius: 16,
    border: '2px solid #e9d5ff',
    fontSize: 16,
    resize: 'none' as const,
    fontFamily: 'inherit',
    background: 'white',
  },
  button: {
    padding: '16px 24px',
    borderRadius: 16,
    border: 'none',
    fontSize: 16,
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  primaryButton: {
    background: 'linear-gradient(135deg, #a855f7, #ec4899)',
    color: 'white',
    boxShadow: '0 4px 12px rgba(168, 85, 247, 0.4)',
  },
  secondaryButton: {
    background: 'white',
    color: '#7e22ce',
    border: '2px solid #e9d5ff',
  },
  chipContainer: {
    display: 'flex',
    flexWrap: 'wrap' as const,
    gap: 8,
    marginBottom: 16,
  },
  chip: {
    padding: '10px 16px',
    borderRadius: 20,
    border: '2px solid #e9d5ff',
    background: 'white',
    fontSize: 14,
    cursor: 'pointer',
    transition: 'all 0.2s',
    display: 'flex',
    alignItems: 'center',
    gap: 6,
  },
  chipSelected: {
    background: '#f3e8ff',
    borderColor: '#a855f7',
  },
  infoBox: {
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
  },
  slider: {
    width: '100%',
    height: 8,
    borderRadius: 4,
    background: '#e9d5ff',
    appearance: 'none' as const,
    cursor: 'pointer',
  },
  phraseCard: {
    padding: 16,
    borderRadius: 16,
    background: 'white',
    border: '2px solid #e9d5ff',
    marginBottom: 12,
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  phraseCardSelected: {
    borderColor: '#a855f7',
    background: '#faf5ff',
  },
};

// ============================================================================
// COMPONENTE PRINCIPAL
// ============================================================================

export const SelfCompassionFlow: React.FC<Props> = ({
  userId = 'default-user',
  linkedThoughtRecordId,
  linkedFunctionalAnalysisId,
  initialSituation = '',
  onComplete,
}) => {
  const navigate = useNavigate();

  // Estado de fase
  const [phase, setPhase] = useState<Phase>('intro');
  const [sessionId, setSessionId] = useState<number | null>(null);

  // FASE 1: Sufrimiento
  const [situation, setSituation] = useState(initialSituation);
  const [selectedTrigger, setSelectedTrigger] = useState<SelfCriticismTrigger | null>(null);
  const [selfCriticalThought, setSelfCriticalThought] = useState('');
  const [criticismIntensity, setCriticismIntensity] = useState(5);
  const [selectedEmotions, setSelectedEmotions] = useState<string[]>([]);
  const [bodyLocation, setBodyLocation] = useState<string | null>(null);

  // FASE 2: Mindfulness
  const [acknowledgment, setAcknowledgment] = useState('');
  const [namedEmotions, setNamedEmotions] = useState<string[]>([]);
  const [overIdentificationBefore, setOverIdentificationBefore] = useState(5);
  const [overIdentificationAfter, setOverIdentificationAfter] = useState<number | null>(null);

  // FASE 3: Humanidad Compartida
  const [sharedExperience, setSharedExperience] = useState('');
  const [isolationBefore, setIsolationBefore] = useState(5);
  const [isolationAfter, setIsolationAfter] = useState<number | null>(null);
  const [selectedHumanityPhrase, setSelectedHumanityPhrase] = useState<string | null>(null);

  // FASE 4: Amabilidad
  const [friendAdvice, setFriendAdvice] = useState('');
  const [selfMessage, setSelfMessage] = useState('');
  const [selectedCompassionPhrase, setSelectedCompassionPhrase] = useState<string | null>(null);
  const [kindAction, setKindAction] = useState('');
  const [selfCriticismAfter, setSelfCriticismAfter] = useState<number | null>(null);

  // Frases disponibles
  const [availablePhrases, setAvailablePhrases] = useState<CompassionPhrase[]>([]);

  // UI
  const [saving, setSaving] = useState(false);
  const [pointsEarned, setPointsEarned] = useState(0);

  // Calcular progreso
  const phases: Phase[] = [
    'intro', 'suffering', 'suffering_voice', 'mindfulness', 'mindfulness_practice',
    'humanity', 'humanity_connection', 'kindness', 'kindness_action', 'complete'
  ];
  const progressPercent = (phases.indexOf(phase) / (phases.length - 1)) * 100;

  // Cargar frases al inicio
  useEffect(() => {
    const loadPhrases = async () => {
      const phrases = await getCompassionPhrases(userId);
      setAvailablePhrases(phrases);
    };
    loadPhrases();
  }, [userId]);

  // Navegación
  const goNext = () => {
    const currentIndex = phases.indexOf(phase);
    if (currentIndex < phases.length - 1) {
      setPhase(phases[currentIndex + 1]);
    }
  };

  const goBack = () => {
    const currentIndex = phases.indexOf(phase);
    if (currentIndex > 0) {
      setPhase(phases[currentIndex - 1]);
    } else {
      navigate(-1);
    }
  };

  // Crear sesión después de fase suffering_voice
  const createSession = async () => {
    if (!selectedTrigger) return;

    setSaving(true);
    try {
      const session: Omit<SelfCompassionSession, 'id' | 'metrics' | 'completedAt'> = {
        userId,
        timestamp: new Date(),
        suffering: {
          situation,
          trigger: selectedTrigger,
          selfCriticalThought,
          criticismIntensity: criticismIntensity as 1|2|3|4|5|6|7|8|9|10,
          emotionsFelt: selectedEmotions,
          bodyFeelings: bodyLocation || undefined,
        },
        mindfulness: {
          acknowledgment: '',
          namedEmotions: [],
          overIdentificationBefore,
        },
        commonHumanity: {
          sharedExperience: '',
          isolationBefore,
        },
        selfKindness: {
          friendAdvice: '',
          selfMessage: '',
          compassionPhrase: '',
        },
        connections: {
          linkedThoughtRecordId,
          linkedFunctionalAnalysisId,
        },
        status: 'in_progress',
      };

      const id = await createCompassionSession(session);
      setSessionId(id);
      goNext();
    } catch (err) {
      console.error('Error creating session:', err);
    } finally {
      setSaving(false);
    }
  };

  // Guardar sesión completa
  const completeSession = async () => {
    if (!sessionId) return;

    setSaving(true);
    try {
      await updateCompassionSession(sessionId, {
        mindfulness: {
          acknowledgment,
          namedEmotions,
          overIdentificationBefore,
          overIdentificationAfter: overIdentificationAfter || undefined,
        },
        commonHumanity: {
          sharedExperience,
          isolationBefore,
          isolationAfter: isolationAfter || undefined,
          connectionPhrase: selectedHumanityPhrase || undefined,
        },
        selfKindness: {
          friendAdvice,
          selfMessage,
          compassionPhrase: selectedCompassionPhrase || '',
          kindAction: kindAction || undefined,
          selfCriticismAfter: selfCriticismAfter as 1|2|3|4|5|6|7|8|9|10 || undefined,
        },
        status: 'completed',
        metrics: {
          criticismChange: (selfCriticismAfter || criticismIntensity) - criticismIntensity,
          isolationChange: (isolationAfter || isolationBefore) - isolationBefore,
          overIdentificationChange: (overIdentificationAfter || overIdentificationBefore) - overIdentificationBefore,
          overallImprovement: 0, // Se calcula en la operación
          timeSpentSeconds: 0, // TODO: Implementar timer
        },
      });

      // Calcular puntos
      let points = COMPASSION_POINTS.completeFullSession;
      if (acknowledgment) points += COMPASSION_POINTS.completeMindfulness;
      if (sharedExperience) points += COMPASSION_POINTS.completeHumanity;
      if (selfMessage) points += COMPASSION_POINTS.completeSelfKindness;
      if (kindAction) points += COMPASSION_POINTS.completeKindAction;

      setPointsEarned(points);
      goNext();

      if (onComplete) {
        onComplete(sessionId);
      }
    } catch (err) {
      console.error('Error completing session:', err);
    } finally {
      setSaving(false);
    }
  };

  // Toggle emoción
  const toggleEmotion = (emotionId: string) => {
    setSelectedEmotions(prev =>
      prev.includes(emotionId)
        ? prev.filter(e => e !== emotionId)
        : [...prev, emotionId]
    );
  };

  // ============================================================================
  // RENDERIZADO DE FASES
  // ============================================================================

  const renderIntro = () => (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <div style={{ ...styles.phaseIcon, background: 'linear-gradient(135deg, #a855f7, #ec4899)' }}>
          <span style={{ fontSize: 28 }}>💜</span>
        </div>
        <h2 style={styles.phaseTitle}>Espacio de Autocompasión</h2>
        <p style={styles.phaseSubtitle}>Un momento para tratarte con la misma amabilidad que darías a un amigo</p>
      </div>

      <div style={{ flex: 1 }}>
        <div style={{ ...styles.infoBox, background: '#faf5ff' }}>
          <h3 style={{ fontWeight: 600, color: '#7e22ce', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
            🌸 Los 3 pilares de la autocompasión
          </h3>
          <div style={{ fontSize: 14, color: '#6b21a8' }}>
            <p style={{ marginBottom: 8 }}><strong>1. Mindfulness</strong> - Reconocer el dolor sin juzgarlo</p>
            <p style={{ marginBottom: 8 }}><strong>2. Humanidad Compartida</strong> - Recordar que no estás solo/a</p>
            <p><strong>3. Amabilidad</strong> - Tratarte con gentileza</p>
          </div>
        </div>

        <div style={{ ...styles.infoBox, background: '#fef3c7' }}>
          <h3 style={{ fontWeight: 600, color: '#92400e', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
            ⭐ Gana puntos por autocuidado
          </h3>
          <div style={{ fontSize: 14, color: '#78350f' }}>
            <p>+20 pts por completar el ejercicio</p>
            <p>+15 pts extra por tomar una acción amable</p>
          </div>
        </div>

        <div style={{ ...styles.infoBox, background: '#d1fae5' }}>
          <p style={{ fontSize: 14, color: '#047857', fontStyle: 'italic' }}>
            "No puedes odiar tu camino hacia el cambio. Solo puedes amarte hacia él."
          </p>
        </div>
      </div>

      <motion.button
        style={{ ...styles.button, ...styles.primaryButton }}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={goNext}
      >
        Comenzar 💜
      </motion.button>
    </div>
  );

  const renderSuffering = () => (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <div style={{ ...styles.phaseIcon, background: '#fce7f3' }}>
          <span style={{ fontSize: 24 }}>🌧️</span>
        </div>
        <h2 style={styles.phaseTitle}>¿Qué situación difícil enfrentas?</h2>
        <p style={styles.phaseSubtitle}>Describe lo que pasó o está pasando</p>
      </div>

      <div style={{ flex: 1 }}>
        <textarea
          style={{ ...styles.textarea, height: 100, marginBottom: 16 }}
          placeholder="Ej: No pude limpiar mi habitación aunque me lo había prometido..."
          value={situation}
          onChange={(e) => setSituation(e.target.value)}
        />

        <p style={{ fontSize: 14, color: '#7e22ce', marginBottom: 12, fontWeight: 600 }}>
          ¿Con qué se relaciona más?
        </p>

        <div style={styles.chipContainer}>
          {Object.entries(TRIGGER_INFO).slice(0, 8).map(([key, info]) => (
            <motion.button
              key={key}
              style={{
                ...styles.chip,
                ...(selectedTrigger === key ? styles.chipSelected : {}),
              }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setSelectedTrigger(key as SelfCriticismTrigger)}
            >
              {info.emoji} {info.name}
            </motion.button>
          ))}
        </div>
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
            opacity: situation.trim() && selectedTrigger ? 1 : 0.5,
          }}
          whileHover={situation.trim() && selectedTrigger ? { scale: 1.02 } : {}}
          whileTap={situation.trim() && selectedTrigger ? { scale: 0.98 } : {}}
          onClick={goNext}
          disabled={!situation.trim() || !selectedTrigger}
        >
          Continuar →
        </motion.button>
      </div>
    </div>
  );

  const renderSufferingVoice = () => (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <div style={{ ...styles.phaseIcon, background: '#fee2e2' }}>
          <span style={{ fontSize: 24 }}>🗣️</span>
        </div>
        <h2 style={styles.phaseTitle}>¿Qué te dices a ti mismo/a?</h2>
        <p style={styles.phaseSubtitle}>Escucha esa voz crítica interna</p>
      </div>

      <div style={{ flex: 1, overflowY: 'auto' }}>
        {selectedTrigger && TRIGGER_INFO[selectedTrigger].commonThoughts.length > 0 && (
          <div style={{ ...styles.infoBox, background: '#fef2f2', marginBottom: 16 }}>
            <p style={{ fontSize: 12, color: '#991b1b', marginBottom: 8 }}>
              Pensamientos comunes en esta situación:
            </p>
            <div style={{ fontSize: 14, color: '#7f1d1d', fontStyle: 'italic' }}>
              {TRIGGER_INFO[selectedTrigger].commonThoughts.map((t, i) => (
                <p key={i} style={{ marginBottom: 4 }}>"{t}"</p>
              ))}
            </div>
          </div>
        )}

        <textarea
          style={{ ...styles.textarea, height: 80, marginBottom: 16 }}
          placeholder="¿Qué te dice esa voz crítica? Ej: 'Soy un/a flojo/a, nunca hago nada bien...'"
          value={selfCriticalThought}
          onChange={(e) => setSelfCriticalThought(e.target.value)}
        />

        <p style={{ fontSize: 14, color: '#7e22ce', marginBottom: 8 }}>
          ¿Qué tan fuerte es esa voz ahora? ({criticismIntensity}/10)
        </p>
        <input
          type="range"
          min="1"
          max="10"
          value={criticismIntensity}
          onChange={(e) => setCriticismIntensity(parseInt(e.target.value))}
          style={styles.slider}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#9ca3af', marginBottom: 16 }}>
          <span>Suave</span>
          <span>Muy fuerte</span>
        </div>

        <p style={{ fontSize: 14, color: '#7e22ce', marginBottom: 8 }}>
          ¿Qué emociones sientes?
        </p>
        <div style={styles.chipContainer}>
          {EMOTIONS.map(emotion => (
            <motion.button
              key={emotion.id}
              style={{
                ...styles.chip,
                ...(selectedEmotions.includes(emotion.id) ? styles.chipSelected : {}),
              }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => toggleEmotion(emotion.id)}
            >
              {emotion.emoji} {emotion.label}
            </motion.button>
          ))}
        </div>

        <p style={{ fontSize: 14, color: '#7e22ce', marginBottom: 8 }}>
          ¿Dónde lo sientes en el cuerpo?
        </p>
        <div style={styles.chipContainer}>
          {BODY_LOCATIONS.map(loc => (
            <motion.button
              key={loc.id}
              style={{
                ...styles.chip,
                ...(bodyLocation === loc.id ? styles.chipSelected : {}),
              }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setBodyLocation(bodyLocation === loc.id ? null : loc.id)}
            >
              {loc.emoji} {loc.label}
            </motion.button>
          ))}
        </div>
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
            opacity: selfCriticalThought.trim() ? 1 : 0.5,
          }}
          whileHover={selfCriticalThought.trim() ? { scale: 1.02 } : {}}
          whileTap={selfCriticalThought.trim() ? { scale: 0.98 } : {}}
          onClick={createSession}
          disabled={!selfCriticalThought.trim() || saving}
        >
          {saving ? 'Guardando...' : 'Continuar →'}
        </motion.button>
      </div>
    </div>
  );

  const renderMindfulness = () => (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <div style={{ ...styles.phaseIcon, background: '#dbeafe' }}>
          <span style={{ fontSize: 24 }}>🧘</span>
        </div>
        <h2 style={styles.phaseTitle}>Mindfulness: Reconocer sin juzgar</h2>
        <p style={styles.phaseSubtitle}>Primero, vamos a simplemente notar lo que está pasando</p>
      </div>

      <div style={{ flex: 1 }}>
        <div style={{ ...styles.infoBox, background: '#eff6ff', marginBottom: 20 }}>
          <p style={{ fontSize: 14, color: '#1e40af', marginBottom: 8 }}>
            Intenta decirte suavemente:
          </p>
          <p style={{ fontSize: 16, color: '#1e3a8a', fontStyle: 'italic', fontWeight: 500 }}>
            "Este es un momento de sufrimiento. Esto es difícil."
          </p>
        </div>

        <p style={{ fontSize: 14, color: '#7e22ce', marginBottom: 8 }}>
          Con tus propias palabras, ¿cómo reconocerías este momento?
        </p>
        <textarea
          style={{ ...styles.textarea, height: 80, marginBottom: 16 }}
          placeholder="Ej: Estoy sintiendo mucha presión ahora mismo..."
          value={acknowledgment}
          onChange={(e) => setAcknowledgment(e.target.value)}
        />

        <p style={{ fontSize: 14, color: '#7e22ce', marginBottom: 8 }}>
          ¿Qué tan "atrapado/a" en el problema te sientes? ({overIdentificationBefore}/10)
        </p>
        <input
          type="range"
          min="1"
          max="10"
          value={overIdentificationBefore}
          onChange={(e) => setOverIdentificationBefore(parseInt(e.target.value))}
          style={styles.slider}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#9ca3af' }}>
          <span>Puedo verlo con distancia</span>
          <span>Estoy totalmente atrapado/a</span>
        </div>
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

  const renderMindfulnessPractice = () => (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <div style={{ ...styles.phaseIcon, background: '#dbeafe' }}>
          <span style={{ fontSize: 24 }}>🌬️</span>
        </div>
        <h2 style={styles.phaseTitle}>Respiración consciente</h2>
        <p style={styles.phaseSubtitle}>Tomemos un momento para respirar</p>
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          style={{
            width: 120,
            height: 120,
            borderRadius: 60,
            background: 'linear-gradient(135deg, #93c5fd, #c4b5fd)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 24,
          }}
        >
          <span style={{ fontSize: 48 }}>🫁</span>
        </motion.div>

        <p style={{ fontSize: 16, color: '#6b21a8', textAlign: 'center', marginBottom: 8 }}>
          Inhala... Exhala...
        </p>
        <p style={{ fontSize: 14, color: '#9ca3af', textAlign: 'center' }}>
          Observa tu respiración por un momento
        </p>

        <div style={{ ...styles.infoBox, background: '#faf5ff', marginTop: 24, width: '100%' }}>
          <p style={{ fontSize: 14, color: '#7e22ce', fontStyle: 'italic', textAlign: 'center' }}>
            {PREDEFINED_PHRASES.mindfulness[Math.floor(Math.random() * PREDEFINED_PHRASES.mindfulness.length)]}
          </p>
        </div>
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
          style={{ ...styles.button, ...styles.primaryButton, flex: 1 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={goNext}
        >
          Me siento más presente →
        </motion.button>
      </div>
    </div>
  );

  const renderHumanity = () => (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <div style={{ ...styles.phaseIcon, background: '#dcfce7' }}>
          <span style={{ fontSize: 24 }}>🌍</span>
        </div>
        <h2 style={styles.phaseTitle}>Humanidad Compartida</h2>
        <p style={styles.phaseSubtitle}>No estás solo/a en esto</p>
      </div>

      <div style={{ flex: 1 }}>
        <div style={{ ...styles.infoBox, background: '#f0fdf4', marginBottom: 16 }}>
          <p style={{ fontSize: 14, color: '#166534' }}>
            Miles de personas en este momento están sintiendo algo similar.
            El sufrimiento y la imperfección son parte de la experiencia humana compartida.
          </p>
        </div>

        <p style={{ fontSize: 14, color: '#7e22ce', marginBottom: 8 }}>
          ¿Qué tan solo/a te sientes en esto? ({isolationBefore}/10)
        </p>
        <input
          type="range"
          min="1"
          max="10"
          value={isolationBefore}
          onChange={(e) => setIsolationBefore(parseInt(e.target.value))}
          style={styles.slider}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#9ca3af', marginBottom: 16 }}>
          <span>Sé que otros sienten esto</span>
          <span>Me siento completamente solo/a</span>
        </div>

        <p style={{ fontSize: 14, color: '#7e22ce', marginBottom: 8 }}>
          Completa: "Otros también sienten esto cuando..."
        </p>
        <textarea
          style={{ ...styles.textarea, height: 80, marginBottom: 16 }}
          placeholder="Ej: ...cuando se sienten abrumados por sus responsabilidades"
          value={sharedExperience}
          onChange={(e) => setSharedExperience(e.target.value)}
        />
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

  const renderHumanityConnection = () => (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <div style={{ ...styles.phaseIcon, background: '#dcfce7' }}>
          <span style={{ fontSize: 24 }}>🤝</span>
        </div>
        <h2 style={styles.phaseTitle}>Frase de conexión</h2>
        <p style={styles.phaseSubtitle}>Elige una que resuene contigo</p>
      </div>

      <div style={{ flex: 1, overflowY: 'auto' }}>
        {PREDEFINED_PHRASES.common_humanity.map((phrase, index) => (
          <motion.div
            key={index}
            style={{
              ...styles.phraseCard,
              ...(selectedHumanityPhrase === phrase ? styles.phraseCardSelected : {}),
            }}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            onClick={() => setSelectedHumanityPhrase(phrase)}
          >
            <p style={{ fontSize: 15, color: '#166534' }}>{phrase}</p>
          </motion.div>
        ))}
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

  const renderKindness = () => (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <div style={{ ...styles.phaseIcon, background: '#fce7f3' }}>
          <span style={{ fontSize: 24 }}>💝</span>
        </div>
        <h2 style={styles.phaseTitle}>Amabilidad hacia ti</h2>
        <p style={styles.phaseSubtitle}>¿Qué le dirías a un amigo querido?</p>
      </div>

      <div style={{ flex: 1 }}>
        <div style={{ ...styles.infoBox, background: '#fdf2f8', marginBottom: 16 }}>
          <p style={{ fontSize: 14, color: '#9d174d' }}>
            Imagina que tu mejor amigo/a te cuenta exactamente lo que estás viviendo.
            ¿Qué le dirías?
          </p>
        </div>

        <textarea
          style={{ ...styles.textarea, height: 80, marginBottom: 16 }}
          placeholder="Ej: Te diría que está bien, que no tienes que ser perfecto..."
          value={friendAdvice}
          onChange={(e) => setFriendAdvice(e.target.value)}
        />

        <p style={{ fontSize: 14, color: '#7e22ce', marginBottom: 8 }}>
          Ahora, ¿puedes decirte lo mismo a ti?
        </p>
        <textarea
          style={{ ...styles.textarea, height: 80, marginBottom: 16 }}
          placeholder="Habla contigo mismo/a como lo harías con ese amigo..."
          value={selfMessage}
          onChange={(e) => setSelfMessage(e.target.value)}
        />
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

  const renderKindnessAction = () => (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <div style={{ ...styles.phaseIcon, background: '#fce7f3' }}>
          <span style={{ fontSize: 24 }}>🌸</span>
        </div>
        <h2 style={styles.phaseTitle}>Gesto de amabilidad</h2>
        <p style={styles.phaseSubtitle}>¿Qué pequeña cosa amable puedes hacer por ti ahora?</p>
      </div>

      <div style={{ flex: 1, overflowY: 'auto' }}>
        <p style={{ fontSize: 14, color: '#7e22ce', marginBottom: 12 }}>
          Elige una frase de autocompasión:
        </p>

        {PREDEFINED_PHRASES.self_kindness.map((phrase, index) => (
          <motion.div
            key={index}
            style={{
              ...styles.phraseCard,
              ...(selectedCompassionPhrase === phrase ? styles.phraseCardSelected : {}),
            }}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            onClick={() => setSelectedCompassionPhrase(phrase)}
          >
            <p style={{ fontSize: 15, color: '#be185d' }}>{phrase}</p>
          </motion.div>
        ))}

        <p style={{ fontSize: 14, color: '#7e22ce', marginBottom: 8, marginTop: 16 }}>
          ¿Qué acción amable puedes hacer ahora? (opcional, +15 pts)
        </p>
        <textarea
          style={{ ...styles.textarea, height: 60, marginBottom: 16 }}
          placeholder="Ej: Prepararme un té, salir a caminar 5 min, darme un descanso..."
          value={kindAction}
          onChange={(e) => setKindAction(e.target.value)}
        />

        <p style={{ fontSize: 14, color: '#7e22ce', marginBottom: 8 }}>
          ¿Cómo está esa voz crítica ahora? ({selfCriticismAfter || criticismIntensity}/10)
        </p>
        <input
          type="range"
          min="1"
          max="10"
          value={selfCriticismAfter || criticismIntensity}
          onChange={(e) => setSelfCriticismAfter(parseInt(e.target.value))}
          style={styles.slider}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#9ca3af' }}>
          <span>Mucho más suave</span>
          <span>Igual de fuerte</span>
        </div>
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
          style={{ ...styles.button, ...styles.primaryButton, flex: 1 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={completeSession}
          disabled={saving}
        >
          {saving ? 'Guardando...' : 'Completar 💜'}
        </motion.button>
      </div>
    </div>
  );

  const renderComplete = () => {
    const improvement = criticismIntensity - (selfCriticismAfter || criticismIntensity);

    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%', alignItems: 'center', justifyContent: 'center' }}>
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', duration: 0.5 }}
          style={{
            width: 100,
            height: 100,
            borderRadius: 50,
            background: 'linear-gradient(135deg, #a855f7, #ec4899)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 24,
            boxShadow: '0 8px 24px rgba(168, 85, 247, 0.4)',
          }}
        >
          <span style={{ fontSize: 48 }}>💜</span>
        </motion.div>

        <h2 style={{ ...styles.phaseTitle, marginBottom: 16 }}>
          Bien hecho
        </h2>

        <p style={{ fontSize: 16, color: '#7e22ce', textAlign: 'center', marginBottom: 24 }}>
          Te trataste con la amabilidad que mereces
        </p>

        {improvement > 0 && (
          <div style={{ ...styles.infoBox, background: '#d1fae5', width: '100%', marginBottom: 16 }}>
            <p style={{ fontSize: 16, color: '#065f46', textAlign: 'center' }}>
              La voz crítica bajó de {criticismIntensity} a {selfCriticismAfter} 🎉
            </p>
          </div>
        )}

        <div style={{ ...styles.infoBox, background: '#fef3c7', width: '100%', marginBottom: 24 }}>
          <p style={{ fontSize: 18, color: '#92400e', textAlign: 'center', fontWeight: 600 }}>
            +{pointsEarned} puntos de autocuidado ⭐
          </p>
        </div>

        {selectedCompassionPhrase && (
          <div style={{ ...styles.infoBox, background: '#faf5ff', width: '100%', marginBottom: 24 }}>
            <p style={{ fontSize: 14, color: '#6b21a8', textAlign: 'center', fontStyle: 'italic' }}>
              "{selectedCompassionPhrase}"
            </p>
          </div>
        )}

        <motion.button
          style={{ ...styles.button, ...styles.primaryButton, width: '100%' }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => navigate(-1)}
        >
          Volver 💜
        </motion.button>
      </div>
    );
  };

  // ============================================================================
  // RENDER PRINCIPAL
  // ============================================================================

  const renderPhase = () => {
    switch (phase) {
      case 'intro': return renderIntro();
      case 'suffering': return renderSuffering();
      case 'suffering_voice': return renderSufferingVoice();
      case 'mindfulness': return renderMindfulness();
      case 'mindfulness_practice': return renderMindfulnessPractice();
      case 'humanity': return renderHumanity();
      case 'humanity_connection': return renderHumanityConnection();
      case 'kindness': return renderKindness();
      case 'kindness_action': return renderKindnessAction();
      case 'complete': return renderComplete();
      default: return null;
    }
  };

  return (
    <div style={styles.container}>
      {phase !== 'complete' && (
        <div style={styles.header}>
          <button style={styles.backButton} onClick={goBack}>
            ←
          </button>
          <div style={styles.progress}>
            <div style={{ ...styles.progressFill, width: `${progressPercent}%` }} />
          </div>
        </div>
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={phase}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
          style={styles.content}
        >
          {renderPhase()}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
