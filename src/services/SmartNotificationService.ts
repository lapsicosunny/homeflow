/**
 * SmartNotificationService
 *
 * V18: Sistema de notificaciones inteligentes basado en patrones del usuario.
 *
 * Este servicio analiza:
 * - Patrones temporales de uso exitoso
 * - Momentos de mayor riesgo de abandono
 * - Horas óptimas para cada técnica
 * - Rachas y momentum
 *
 * Y genera recomendaciones personalizadas de cuándo enviar recordatorios.
 */

import type {
  TCCTechnique,
  MoodLevel,
  ThoughtEmotion,
} from '../db/database';

import { db } from '../db/database';

import type { MicroSessionType } from './MicroSessionService';
import { getRecommendedMicroSessions } from './MicroSessionService';

// ============================================================================
// TIPOS
// ============================================================================

/**
 * Tipo de notificación
 */
export type NotificationType =
  | 'technique_reminder'     // Recordatorio de técnica
  | 'streak_motivation'      // Motivación de racha
  | 'optimal_moment'         // Momento óptimo detectado
  | 'check_in'               // Check-in de bienestar
  | 'micro_session'          // Sugerencia de micro-sesión
  | 'experiment_followup'    // Seguimiento de experimento
  | 'pattern_insight'        // Insight sobre patrón
  | 'celebration';           // Celebración de logro

/**
 * Prioridad de notificación
 */
export type NotificationPriority = 'low' | 'medium' | 'high' | 'urgent';

/**
 * Configuración de notificación programada
 */
export interface ScheduledNotification {
  id: string;
  userId: string;
  type: NotificationType;
  priority: NotificationPriority;

  /** Hora programada (en minutos desde medianoche) */
  scheduledTime: number;

  /** Días de la semana (0=domingo, 6=sábado) */
  daysOfWeek: number[];

  /** Contenido de la notificación */
  content: NotificationContent;

  /** Si la notificación está activa */
  isActive: boolean;

  /** Razón por la que se programó */
  reason: string;

  /** Confianza en la recomendación (0-1) */
  confidence: number;

  /** Técnica o sesión sugerida */
  suggestedTechnique?: TCCTechnique;
  suggestedMicroSession?: MicroSessionType;

  /** Métricas de efectividad */
  timesShown: number;
  timesActedOn: number;
  averageResponseTime?: number;
}

/**
 * Contenido de una notificación
 */
export interface NotificationContent {
  title: string;
  body: string;
  emoji: string;
  actionLabel?: string;
  actionRoute?: string;
}

/**
 * Patrón temporal detectado
 */
export interface TemporalPattern {
  hourOfDay: number;
  dayOfWeek: number;
  technique: TCCTechnique;
  successRate: number;
  averageMoodImprovement: number;
  sampleSize: number;
}

/**
 * Ventana de oportunidad detectada
 */
export interface OpportunityWindow {
  startHour: number;
  endHour: number;
  daysOfWeek: number[];
  reason: string;
  confidence: number;
  suggestedContent: NotificationContent;
}

// ============================================================================
// PLANTILLAS DE NOTIFICACIONES
// ============================================================================

const NOTIFICATION_TEMPLATES: Record<NotificationType, NotificationContent[]> = {
  technique_reminder: [
    {
      title: '¿Tienes un momento?',
      body: 'Un pequeño ejercicio puede cambiar cómo te sientes',
      emoji: '✨',
      actionLabel: 'Comenzar',
    },
    {
      title: 'Momento para ti',
      body: 'Tu bienestar también es una prioridad',
      emoji: '🌱',
      actionLabel: 'Empezar',
    },
  ],
  streak_motivation: [
    {
      title: '¡Vas muy bien!',
      body: '{{streak}} días seguidos cuidando de ti. ¿Continuamos?',
      emoji: '🔥',
      actionLabel: 'Mantener racha',
    },
    {
      title: 'Tu racha está viva',
      body: '{{streak}} días de constancia. Eso es admirable.',
      emoji: '⭐',
      actionLabel: 'Seguir',
    },
  ],
  optimal_moment: [
    {
      title: 'Buen momento',
      body: 'Según tus patrones, ahora suele funcionarte bien',
      emoji: '🎯',
      actionLabel: 'Aprovechar',
    },
  ],
  check_in: [
    {
      title: '¿Cómo estás?',
      body: 'Un check-in rápido puede ayudarte a conectar contigo',
      emoji: '💭',
      actionLabel: 'Check-in',
    },
    {
      title: 'Momento de pausa',
      body: '¿Cómo te encuentras ahora mismo?',
      emoji: '🌊',
      actionLabel: 'Responder',
    },
  ],
  micro_session: [
    {
      title: '¿1 minuto?',
      body: 'Una micro-sesión puede hacer la diferencia',
      emoji: '⚡',
      actionLabel: 'Sí, vamos',
    },
    {
      title: 'Pausa express',
      body: 'Un momento breve para resetear',
      emoji: '🌬️',
      actionLabel: 'Comenzar',
    },
  ],
  experiment_followup: [
    {
      title: 'Tu experimento',
      body: '¿Cómo fue el experimento que planificaste?',
      emoji: '🔬',
      actionLabel: 'Registrar',
    },
  ],
  pattern_insight: [
    {
      title: 'Descubrimiento',
      body: 'Hemos notado algo interesante en tus patrones',
      emoji: '💡',
      actionLabel: 'Ver más',
    },
  ],
  celebration: [
    {
      title: '¡Felicidades!',
      body: '{{achievement}}',
      emoji: '🎉',
      actionLabel: 'Celebrar',
    },
  ],
};

// ============================================================================
// ANÁLISIS DE PATRONES
// ============================================================================

/**
 * Analiza los patrones temporales del usuario
 */
export async function analyzeUserPatterns(userId: string): Promise<{
  optimalHours: number[];
  optimalDays: number[];
  patterns: TemporalPattern[];
  riskHours: number[];
}> {
  // Obtener logs de intervenciones completadas
  const interventionLogs = await db.tccInterventionLogs
    .where('userId')
    .equals(userId)
    .and(log => log.completed === true)
    .toArray();

  // Agrupar por hora y día
  const hourStats: Record<number, { success: number; total: number; moodImprovement: number }> = {};
  const dayStats: Record<number, { success: number; total: number }> = {};

  for (const log of interventionLogs) {
    const date = new Date(log.timestamp);
    const hour = date.getHours();
    const day = date.getDay();

    // Estadísticas por hora
    if (!hourStats[hour]) {
      hourStats[hour] = { success: 0, total: 0, moodImprovement: 0 };
    }
    hourStats[hour].total++;
    if (log.moodAfter && log.moodBefore) {
      const improvement = getMoodValue(log.moodAfter) - getMoodValue(log.moodBefore);
      if (improvement > 0) {
        hourStats[hour].success++;
        hourStats[hour].moodImprovement += improvement;
      }
    }

    // Estadísticas por día
    if (!dayStats[day]) {
      dayStats[day] = { success: 0, total: 0 };
    }
    dayStats[day].total++;
    if (log.moodAfter && log.moodBefore) {
      const improvement = getMoodValue(log.moodAfter) - getMoodValue(log.moodBefore);
      if (improvement > 0) {
        dayStats[day].success++;
      }
    }
  }

  // Encontrar horas óptimas (success rate > 60% y al menos 3 muestras)
  const optimalHours = Object.entries(hourStats)
    .filter(([_, stats]) => stats.total >= 3 && stats.success / stats.total > 0.6)
    .sort((a, b) => (b[1].success / b[1].total) - (a[1].success / a[1].total))
    .slice(0, 3)
    .map(([hour]) => parseInt(hour));

  // Encontrar días óptimos
  const optimalDays = Object.entries(dayStats)
    .filter(([_, stats]) => stats.total >= 2 && stats.success / stats.total > 0.5)
    .sort((a, b) => (b[1].success / b[1].total) - (a[1].success / a[1].total))
    .slice(0, 4)
    .map(([day]) => parseInt(day));

  // Encontrar horas de riesgo (muchos intentos, pocos éxitos)
  const riskHours = Object.entries(hourStats)
    .filter(([_, stats]) => stats.total >= 3 && stats.success / stats.total < 0.3)
    .map(([hour]) => parseInt(hour));

  // Generar patrones detallados
  const patterns: TemporalPattern[] = [];
  // (En implementación real, agruparía por técnica también)

  return {
    optimalHours,
    optimalDays,
    patterns,
    riskHours,
  };
}

/**
 * Detecta ventanas de oportunidad para notificaciones
 */
export async function detectOpportunityWindows(
  userId: string
): Promise<OpportunityWindow[]> {
  const { optimalHours, optimalDays, riskHours } = await analyzeUserPatterns(userId);
  const windows: OpportunityWindow[] = [];

  // Ventana de hora óptima
  if (optimalHours.length > 0) {
    const bestHour = optimalHours[0];
    windows.push({
      startHour: bestHour,
      endHour: bestHour + 1,
      daysOfWeek: optimalDays.length > 0 ? optimalDays : [1, 2, 3, 4, 5], // L-V por defecto
      reason: 'Hora con mejor historial de éxito',
      confidence: 0.8,
      suggestedContent: {
        title: 'Tu mejor momento',
        body: 'Según tus patrones, esta hora te funciona bien',
        emoji: '🎯',
        actionLabel: 'Comenzar',
      },
    });
  }

  // Ventana de mañana temprano (si no hay datos, sugerir)
  if (!optimalHours.includes(8) && !riskHours.includes(8)) {
    windows.push({
      startHour: 8,
      endHour: 9,
      daysOfWeek: [1, 2, 3, 4, 5],
      reason: 'Momento recomendado para establecer intención del día',
      confidence: 0.5,
      suggestedContent: {
        title: 'Buenos días',
        body: '¿Un momento para ti antes de empezar el día?',
        emoji: '🌅',
        actionLabel: 'Comenzar día',
      },
    });
  }

  // Ventana de noche (relajación)
  windows.push({
    startHour: 21,
    endHour: 22,
    daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
    reason: 'Momento ideal para técnicas de relajación',
    confidence: 0.6,
    suggestedContent: {
      title: 'Momento de calma',
      body: 'Un ejercicio de relajación antes de dormir',
      emoji: '🌙',
      actionLabel: 'Relajarse',
    },
  });

  return windows;
}

// ============================================================================
// GENERACIÓN DE NOTIFICACIONES
// ============================================================================

/**
 * Genera notificaciones personalizadas para un usuario
 */
export async function generateSmartNotifications(
  userId: string
): Promise<ScheduledNotification[]> {
  const notifications: ScheduledNotification[] = [];
  const windows = await detectOpportunityWindows(userId);
  const userProgress = await db.userProgress.get(userId);

  // 1. Notificaciones basadas en ventanas de oportunidad
  for (const window of windows) {
    const notification: ScheduledNotification = {
      id: `${userId}_${window.startHour}_${window.daysOfWeek.join('')}`,
      userId,
      type: 'optimal_moment',
      priority: 'medium',
      scheduledTime: window.startHour * 60, // Convertir a minutos
      daysOfWeek: window.daysOfWeek,
      content: window.suggestedContent,
      isActive: true,
      reason: window.reason,
      confidence: window.confidence,
      timesShown: 0,
      timesActedOn: 0,
    };
    notifications.push(notification);
  }

  // 2. Notificación de racha si existe
  if (userProgress && userProgress.currentStreak >= 2) {
    const streakTemplate = NOTIFICATION_TEMPLATES.streak_motivation[0];
    notifications.push({
      id: `${userId}_streak`,
      userId,
      type: 'streak_motivation',
      priority: 'high',
      scheduledTime: 10 * 60, // 10:00 AM
      daysOfWeek: [1, 2, 3, 4, 5, 6, 0],
      content: {
        ...streakTemplate,
        body: streakTemplate.body.replace('{{streak}}', userProgress.currentStreak.toString()),
      },
      isActive: true,
      reason: `Racha activa de ${userProgress.currentStreak} días`,
      confidence: 0.9,
      timesShown: 0,
      timesActedOn: 0,
    });
  }

  // 3. Check-in de mediodía
  notifications.push({
    id: `${userId}_checkin`,
    userId,
    type: 'check_in',
    priority: 'low',
    scheduledTime: 13 * 60, // 1:00 PM
    daysOfWeek: [1, 2, 3, 4, 5],
    content: NOTIFICATION_TEMPLATES.check_in[0],
    isActive: true,
    reason: 'Check-in de bienestar a mitad del día',
    confidence: 0.5,
    timesShown: 0,
    timesActedOn: 0,
  });

  // 4. Micro-sesión de tarde
  notifications.push({
    id: `${userId}_micro_afternoon`,
    userId,
    type: 'micro_session',
    priority: 'low',
    scheduledTime: 16 * 60, // 4:00 PM
    daysOfWeek: [1, 2, 3, 4, 5],
    content: NOTIFICATION_TEMPLATES.micro_session[0],
    isActive: true,
    reason: 'Micro-sesión para el bajón de la tarde',
    confidence: 0.6,
    suggestedMicroSession: 'breathing',
    timesShown: 0,
    timesActedOn: 0,
  });

  return notifications;
}

/**
 * Obtiene la notificación más relevante para el momento actual
 */
export async function getCurrentRecommendedNotification(
  userId: string
): Promise<ScheduledNotification | null> {
  const notifications = await generateSmartNotifications(userId);
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const currentDay = now.getDay();

  // Filtrar notificaciones aplicables ahora
  const applicable = notifications.filter(n => {
    // Verificar día
    if (!n.daysOfWeek.includes(currentDay)) return false;

    // Verificar hora (dentro de 30 minutos de la hora programada)
    const diff = Math.abs(currentMinutes - n.scheduledTime);
    return diff <= 30;
  });

  if (applicable.length === 0) return null;

  // Retornar la de mayor prioridad y confianza
  return applicable.sort((a, b) => {
    const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 };
    const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority];
    if (priorityDiff !== 0) return priorityDiff;
    return b.confidence - a.confidence;
  })[0];
}

/**
 * Registra que el usuario actuó sobre una notificación
 */
export async function recordNotificationAction(
  notificationId: string,
  acted: boolean,
  responseTimeSeconds?: number
): Promise<void> {
  // En implementación real, esto actualizaría la base de datos
  // y ajustaría los algoritmos de recomendación
  console.log('Notification action recorded:', { notificationId, acted, responseTimeSeconds });
}

// ============================================================================
// HELPERS
// ============================================================================

function getMoodValue(mood: MoodLevel): number {
  const values: Record<MoodLevel, number> = {
    very_bad: 1,
    bad: 2,
    neutral: 3,
    good: 4,
    very_good: 5,
  };
  return values[mood];
}

/**
 * Genera un mensaje de notificación personalizado
 */
export function personalizeNotificationContent(
  template: NotificationContent,
  context: {
    userName?: string;
    streak?: number;
    achievement?: string;
    technique?: string;
  }
): NotificationContent {
  let { title, body } = template;

  if (context.streak) {
    body = body.replace('{{streak}}', context.streak.toString());
  }
  if (context.achievement) {
    body = body.replace('{{achievement}}', context.achievement);
  }
  if (context.technique) {
    body = body.replace('{{technique}}', context.technique);
  }
  if (context.userName) {
    title = title.replace('{{name}}', context.userName);
  }

  return { ...template, title, body };
}

/**
 * Obtiene sugerencias de horarios para el usuario
 */
export async function getSuggestedSchedule(userId: string): Promise<{
  morning?: { hour: number; reason: string };
  afternoon?: { hour: number; reason: string };
  evening?: { hour: number; reason: string };
}> {
  const patterns = await analyzeUserPatterns(userId);

  const schedule: {
    morning?: { hour: number; reason: string };
    afternoon?: { hour: number; reason: string };
    evening?: { hour: number; reason: string };
  } = {};

  // Buscar hora óptima de mañana (6-11)
  const morningHour = patterns.optimalHours.find(h => h >= 6 && h <= 11);
  if (morningHour) {
    schedule.morning = {
      hour: morningHour,
      reason: 'Tu mejor hora de la mañana según tu historial',
    };
  } else {
    schedule.morning = {
      hour: 8,
      reason: 'Hora recomendada para empezar el día con intención',
    };
  }

  // Buscar hora óptima de tarde (12-17)
  const afternoonHour = patterns.optimalHours.find(h => h >= 12 && h <= 17);
  if (afternoonHour) {
    schedule.afternoon = {
      hour: afternoonHour,
      reason: 'Tu mejor hora de la tarde según tu historial',
    };
  }

  // Hora de noche (siempre sugerir relajación)
  schedule.evening = {
    hour: 21,
    reason: 'Momento ideal para técnicas de relajación antes de dormir',
  };

  return schedule;
}

// Tipos exportados inline arriba (export type/interface ...)
