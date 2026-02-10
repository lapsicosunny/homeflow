/**
 * LabService - Servicio de persistencia para el Laboratorio
 *
 * Maneja el guardado y recuperación de registros TCC.
 * Utiliza las tablas existentes donde sea posible y localStorage
 * para los nuevos tipos de registro.
 */

import { db } from '../../../db/database';
import type {
  EmotionRecord,
  ThoughtRecordSheet,
  ABCRecordSheet,
  SituationRecordSheet,
  GratitudeRecordSheet,
  AchievementRecordSheet,
  LabRecord,
  RecordType,
  LabStats,
} from '../types';
import type { ThoughtEmotion } from '../../../db/database';

// Sistema de Gamificación Unificado
import { GamificationService, type ActivityType } from '../../gamification';

// ============================================================================
// STORAGE KEYS
// ============================================================================

const STORAGE_KEYS = {
  EMOTION_RECORDS: 'homeflow_emotion_records',
  SITUATION_RECORDS: 'homeflow_situation_records',
  GRATITUDE_RECORDS: 'homeflow_gratitude_records',
  ACHIEVEMENT_RECORDS: 'homeflow_achievement_records',
  LAB_STATS: 'homeflow_lab_stats',
};

// ============================================================================
// HELPERS
// ============================================================================

function getFromStorage<T>(key: string): T[] {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function saveToStorage<T>(key: string, data: T[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error('Error saving to localStorage:', error);
  }
}

function generateId(): number {
  return Date.now() + Math.floor(Math.random() * 1000);
}

// ============================================================================
// SAVE FUNCTIONS
// ============================================================================

/**
 * Guardar registro de emociones
 */
export async function saveEmotionRecord(record: EmotionRecord): Promise<number> {
  const records = getFromStorage<EmotionRecord>(STORAGE_KEYS.EMOTION_RECORDS);
  const id = generateId();
  const recordWithId = { ...record, id, timestamp: new Date() };
  records.unshift(recordWithId);
  saveToStorage(STORAGE_KEYS.EMOTION_RECORDS, records);
  await updateLabStats('emotion');

  // Añadir energía por registro de emoción
  await GamificationService.addEnergy('lab_emotion', 'Registro de emoción completado');

  return id;
}

/**
 * Guardar registro de pensamientos (usa tabla existente)
 */
export async function saveThoughtRecordSheet(record: ThoughtRecordSheet): Promise<number> {
  // Mapear a la estructura de ThoughtRecord existente
  const thoughtRecord = {
    userId: record.oderId,
    timestamp: new Date(),
    situation: record.situation,
    situationCategory: record.situationCategory || 'other',
    automaticThought: record.automaticThought,
    emotion: record.emotion,
    emotionIntensityBefore: record.emotionIntensity,
    detectedPattern: record.cognitivePattern || 'all_or_nothing',
    investigation: {
      evidenceFor: record.evidenceFor || '',
      evidenceAgainst: record.evidenceAgainst || '',
      friendAdvice: '',
      worstCase: '',
      bestCase: '',
      realisticCase: '',
    },
    adaptiveThought: record.alternativeThought || '',
    emotionIntensityAfter: record.newEmotionIntensity || record.emotionIntensity,
    status: record.isComplete ? 'completed' : 'draft',
    gardenStatus: record.isComplete ? 'flower' : 'weed',
    moodImprovementScore: (record.emotionIntensity || 5) - (record.newEmotionIntensity || record.emotionIntensity || 5),
  };

  const id = await db.thoughtRecords.add(thoughtRecord as any);
  await updateLabStats('thought');

  // Añadir energía por registro de pensamiento
  await GamificationService.addEnergy('lab_thought', 'Registro de pensamiento completado');

  return id as number;
}

/**
 * Guardar registro ABC (usa tabla existente)
 */
export async function saveABCRecord(record: ABCRecordSheet): Promise<number> {
  const analysis = {
    userId: record.oderId,
    timestamp: new Date(),
    antecedent: {
      situation: record.antecedent.situation,
      internalTrigger: record.antecedent.internalTrigger,
      externalTrigger: record.antecedent.externalTrigger,
    },
    behavior: {
      description: record.behavior.description,
      type: record.behavior.type,
      intensity: record.behavior.intensity,
    },
    consequence: {
      immediateRelief: record.consequence.immediate,
      shortTermFeelings: record.consequence.emotionAfter,
      longTermEffect: record.consequence.longTermEffect || '',
      worsensOverall: record.consequence.reinforcementType === 'negative',
    },
    functionOfBehavior: record.functionOfBehavior || '',
    alternativeBehavior: record.alternativeBehavior || '',
  };

  const id = await db.functionalAnalysis.add(analysis as any);
  await updateLabStats('abc');

  // Añadir energía por análisis ABC
  await GamificationService.addEnergy('lab_abc', 'Análisis ABC completado');

  return id as number;
}

/**
 * Guardar registro de situación difícil
 */
export async function saveSituationRecord(record: SituationRecordSheet): Promise<number> {
  const records = getFromStorage<SituationRecordSheet>(STORAGE_KEYS.SITUATION_RECORDS);
  const id = generateId();
  const recordWithId = { ...record, id, timestamp: new Date() };
  records.unshift(recordWithId);
  saveToStorage(STORAGE_KEYS.SITUATION_RECORDS, records);
  await updateLabStats('situation');

  // Añadir energía por registro de situación
  await GamificationService.addEnergy('lab_situation', 'Registro de situación completado');

  return id;
}

/**
 * Guardar registro de gratitud
 */
export async function saveGratitudeRecord(record: GratitudeRecordSheet): Promise<number> {
  const records = getFromStorage<GratitudeRecordSheet>(STORAGE_KEYS.GRATITUDE_RECORDS);
  const id = generateId();
  const recordWithId = { ...record, id, timestamp: new Date() };
  records.unshift(recordWithId);
  saveToStorage(STORAGE_KEYS.GRATITUDE_RECORDS, records);
  await updateLabStats('gratitude');

  // Añadir energía por diario de gratitud
  await GamificationService.addEnergy('lab_gratitude', 'Diario de gratitud completado');

  return id;
}

/**
 * Guardar registro de logros
 */
export async function saveAchievementRecord(record: AchievementRecordSheet): Promise<number> {
  const records = getFromStorage<AchievementRecordSheet>(STORAGE_KEYS.ACHIEVEMENT_RECORDS);
  const id = generateId();
  const recordWithId = { ...record, id, timestamp: new Date() };
  records.unshift(recordWithId);
  saveToStorage(STORAGE_KEYS.ACHIEVEMENT_RECORDS, records);
  await updateLabStats('achievement');

  // Añadir energía por registro de logro
  await GamificationService.addEnergy('lab_achievement', 'Registro de logro completado');

  return id;
}

// ============================================================================
// RETRIEVAL FUNCTIONS
// ============================================================================

/**
 * Obtener todos los registros del laboratorio
 */
export async function getAllLabRecords(userId: string = 'default-user'): Promise<LabRecord[]> {
  const records: LabRecord[] = [];

  // Emotion records
  const emotionRecords = getFromStorage<EmotionRecord>(STORAGE_KEYS.EMOTION_RECORDS);
  for (const r of emotionRecords) {
    records.push({
      id: r.id!,
      oderId: r.oderId,
      type: 'emotion',
      timestamp: new Date(r.timestamp),
      data: r,
      primaryEmotion: r.emotion,
      emotionIntensity: r.emotionIntensity,
      searchableText: `${r.triggerEvent} ${r.behavior} ${r.consequences.immediate}`,
    });
  }

  // Thought records from database
  try {
    const thoughtRecords = await db.thoughtRecords
      .where('userId')
      .equals(userId)
      .reverse()
      .sortBy('timestamp');

    for (const r of thoughtRecords) {
      records.push({
        id: r.id!,
        oderId: userId,
        type: 'thought',
        timestamp: new Date(r.timestamp),
        data: r as any,
        primaryEmotion: r.emotion,
        emotionIntensity: r.emotionIntensityBefore as any,
        searchableText: `${r.situation} ${r.automaticThought}`,
      });
    }
  } catch (error) {
    console.error('Error loading thought records:', error);
  }

  // ABC records from database
  try {
    const abcRecords = await db.functionalAnalysis
      .where('userId')
      .equals(userId)
      .reverse()
      .sortBy('timestamp');

    for (const r of abcRecords) {
      records.push({
        id: r.id!,
        oderId: userId,
        type: 'abc',
        timestamp: new Date(r.timestamp),
        data: r as any,
        searchableText: `${r.antecedent.situation} ${r.behavior.description}`,
      });
    }
  } catch (error) {
    console.error('Error loading ABC records:', error);
  }

  // Situation records
  const situationRecords = getFromStorage<SituationRecordSheet>(STORAGE_KEYS.SITUATION_RECORDS);
  for (const r of situationRecords) {
    records.push({
      id: r.id!,
      oderId: r.oderId,
      type: 'situation',
      timestamp: new Date(r.timestamp),
      data: r,
      primaryEmotion: r.initialReaction.emotion,
      emotionIntensity: r.difficultyLevel,
      searchableText: `${r.situation} ${r.actualBehavior}`,
    });
  }

  // Gratitude records
  const gratitudeRecords = getFromStorage<GratitudeRecordSheet>(STORAGE_KEYS.GRATITUDE_RECORDS);
  for (const r of gratitudeRecords) {
    records.push({
      id: r.id!,
      oderId: r.oderId,
      type: 'gratitude',
      timestamp: new Date(r.timestamp),
      data: r,
      searchableText: r.goodThings.map(g => g.description).join(' '),
    });
  }

  // Achievement records
  const achievementRecords = getFromStorage<AchievementRecordSheet>(STORAGE_KEYS.ACHIEVEMENT_RECORDS);
  for (const r of achievementRecords) {
    records.push({
      id: r.id!,
      oderId: r.oderId,
      type: 'achievement',
      timestamp: new Date(r.timestamp),
      data: r,
      searchableText: `${r.achievement} ${r.difficultyOvercome}`,
    });
  }

  // Ordenar por fecha
  records.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

  return records;
}

/**
 * Obtener registros por tipo
 */
export async function getRecordsByType(
  userId: string,
  type: RecordType,
  limit?: number
): Promise<LabRecord[]> {
  const allRecords = await getAllLabRecords(userId);
  const filtered = allRecords.filter(r => r.type === type);
  return limit ? filtered.slice(0, limit) : filtered;
}

// ============================================================================
// STATISTICS
// ============================================================================

/**
 * Actualizar estadísticas del laboratorio
 */
async function updateLabStats(recordType: RecordType): Promise<void> {
  try {
    const statsStr = localStorage.getItem(STORAGE_KEYS.LAB_STATS);
    const stats: LabStats = statsStr ? JSON.parse(statsStr) : {
      oderId: 'default-user',
      totalRecords: 0,
      recordsByType: {
        emotion: 0,
        thought: 0,
        abc: 0,
        situation: 0,
        gratitude: 0,
        achievement: 0,
      },
      topEmotions: [],
      detectedPatterns: [],
      weeklyMoodTrend: [],
      averageIntensityReduction: 0,
      streakDays: 0,
      lastRecordDate: new Date(),
      peakRecordingTimes: [],
    };

    stats.totalRecords++;
    stats.recordsByType[recordType]++;
    stats.lastRecordDate = new Date();

    // Calcular streak
    const lastDate = new Date(stats.lastRecordDate);
    const today = new Date();
    const diffDays = Math.floor((today.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays <= 1) {
      stats.streakDays++;
    } else {
      stats.streakDays = 1;
    }

    localStorage.setItem(STORAGE_KEYS.LAB_STATS, JSON.stringify(stats));
  } catch (error) {
    console.error('Error updating lab stats:', error);
  }
}

/**
 * Obtener estadísticas del laboratorio
 */
export async function getLabStats(userId: string = 'default-user'): Promise<LabStats> {
  try {
    const statsStr = localStorage.getItem(STORAGE_KEYS.LAB_STATS);
    if (statsStr) {
      return JSON.parse(statsStr);
    }
  } catch (error) {
    console.error('Error loading lab stats:', error);
  }

  // Stats por defecto
  return {
    oderId: userId,
    totalRecords: 0,
    recordsByType: {
      emotion: 0,
      thought: 0,
      abc: 0,
      situation: 0,
      gratitude: 0,
      achievement: 0,
    },
    topEmotions: [],
    detectedPatterns: [],
    weeklyMoodTrend: [],
    averageIntensityReduction: 0,
    streakDays: 0,
    lastRecordDate: new Date(),
    peakRecordingTimes: [],
  };
}

/**
 * Obtener estadísticas rápidas para el dashboard
 */
export async function getQuickLabStats(userId: string = 'default-user'): Promise<{
  totalRecords: number;
  thisWeek: number;
  streak: number;
  topEmotion: string | null;
}> {
  const allRecords = await getAllLabRecords(userId);
  const stats = await getLabStats(userId);

  // Contar registros de esta semana
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
  const thisWeekRecords = allRecords.filter(r => r.timestamp >= oneWeekAgo);

  // Encontrar emoción más frecuente
  const emotionCounts: Record<string, number> = {};
  for (const record of allRecords) {
    if (record.primaryEmotion) {
      emotionCounts[record.primaryEmotion] = (emotionCounts[record.primaryEmotion] || 0) + 1;
    }
  }

  let topEmotion: string | null = null;
  let maxCount = 0;
  for (const [emotion, count] of Object.entries(emotionCounts)) {
    if (count > maxCount) {
      maxCount = count;
      topEmotion = emotion;
    }
  }

  return {
    totalRecords: allRecords.length,
    thisWeek: thisWeekRecords.length,
    streak: stats.streakDays,
    topEmotion,
  };
}

// ============================================================================
// EXPORT ALL
// ============================================================================

export const LabService = {
  // Save
  saveEmotionRecord,
  saveThoughtRecordSheet,
  saveABCRecord,
  saveSituationRecord,
  saveGratitudeRecord,
  saveAchievementRecord,

  // Retrieve
  getAllLabRecords,
  getRecordsByType,

  // Stats
  getLabStats,
  getQuickLabStats,
};

export default LabService;
