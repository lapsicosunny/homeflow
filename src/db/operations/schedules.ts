/**
 * Activity Scheduling Operations
 *
 * Operaciones de base de datos para el sistema de planificación de actividades TCC.
 * Integrado con UserPatterns para sugerencias inteligentes basadas en el comportamiento
 * histórico del usuario.
 */

import {
  db,
  ActivitySchedule,
  ScheduleTemplate,
  ScheduledActivity,
  TimeSlot,
  EnergyLevel,
  ScheduleStatus,
  TIME_SLOT_RANGES,
  MoodLevel,
  generateId
} from '../database';

// ============================================================================
// SCHEDULE CRUD OPERATIONS
// ============================================================================

/**
 * Obtiene el schedule para una fecha específica
 */
export async function getScheduleForDate(
  userId: string,
  date: Date
): Promise<ActivitySchedule | undefined> {
  // Normalizar fecha a medianoche
  const normalizedDate = new Date(date);
  normalizedDate.setHours(0, 0, 0, 0);

  const schedules = await db.activitySchedules
    .where('[userId+date]')
    .equals([userId, normalizedDate])
    .toArray();

  return schedules[0];
}

/**
 * Obtiene el schedule de hoy
 */
export async function getTodaySchedule(userId: string): Promise<ActivitySchedule | undefined> {
  return getScheduleForDate(userId, new Date());
}

/**
 * Crea un nuevo schedule para una fecha
 */
export async function createSchedule(
  userId: string,
  date: Date,
  initialActivities: Omit<ScheduledActivity, 'id' | 'status'>[] = []
): Promise<ActivitySchedule> {
  const normalizedDate = new Date(date);
  normalizedDate.setHours(0, 0, 0, 0);

  // Verificar si ya existe un schedule para este día
  const existing = await getScheduleForDate(userId, normalizedDate);
  if (existing) {
    throw new Error(`Ya existe un schedule para ${normalizedDate.toDateString()}`);
  }

  // Convertir actividades iniciales a ScheduledActivity completas
  const activities: ScheduledActivity[] = initialActivities.map(act => ({
    ...act,
    id: generateId(),
    status: 'planned' as ScheduleStatus,
  }));

  const schedule: ActivitySchedule = {
    userId,
    date: normalizedDate,
    activities,
    dayStatus: 'planning',
    plannedActivities: activities.length,
    completedActivities: 0,
    totalPlannedMinutes: activities.reduce((sum, a) => sum + a.estimatedMinutes, 0),
    totalActualMinutes: 0,
    createdAt: new Date(),
    lastModified: new Date(),
  };

  const id = await db.activitySchedules.add(schedule);
  return { ...schedule, id };
}

/**
 * Crea o obtiene el schedule de hoy
 */
export async function getOrCreateTodaySchedule(userId: string): Promise<ActivitySchedule> {
  const existing = await getTodaySchedule(userId);
  if (existing) return existing;
  return createSchedule(userId, new Date());
}

/**
 * Actualiza un schedule existente
 */
export async function updateSchedule(
  scheduleId: number,
  updates: Partial<Omit<ActivitySchedule, 'id' | 'userId' | 'date' | 'createdAt'>>
): Promise<void> {
  await db.activitySchedules.update(scheduleId, {
    ...updates,
    lastModified: new Date(),
  });
}

// ============================================================================
// ACTIVITY OPERATIONS
// ============================================================================

/**
 * Añade una actividad a un schedule existente
 */
export async function addActivityToSchedule(
  scheduleId: number,
  activity: Omit<ScheduledActivity, 'id' | 'status'>
): Promise<ScheduledActivity> {
  const schedule = await db.activitySchedules.get(scheduleId);
  if (!schedule) {
    throw new Error('Schedule no encontrado');
  }

  const newActivity: ScheduledActivity = {
    ...activity,
    id: generateId(),
    status: 'planned',
  };

  const updatedActivities = [...schedule.activities, newActivity];
  const totalPlannedMinutes = updatedActivities.reduce((sum, a) => sum + a.estimatedMinutes, 0);

  await db.activitySchedules.update(scheduleId, {
    activities: updatedActivities,
    plannedActivities: updatedActivities.length,
    totalPlannedMinutes,
    lastModified: new Date(),
  });

  return newActivity;
}

/**
 * Actualiza una actividad dentro de un schedule
 */
export async function updateActivityInSchedule(
  scheduleId: number,
  activityId: string,
  updates: Partial<ScheduledActivity>
): Promise<void> {
  const schedule = await db.activitySchedules.get(scheduleId);
  if (!schedule) {
    throw new Error('Schedule no encontrado');
  }

  const activityIndex = schedule.activities.findIndex(a => a.id === activityId);
  if (activityIndex === -1) {
    throw new Error('Actividad no encontrada');
  }

  const updatedActivities = [...schedule.activities];
  updatedActivities[activityIndex] = {
    ...updatedActivities[activityIndex],
    ...updates,
  };

  // Recalcular métricas
  const completedActivities = updatedActivities.filter(a => a.status === 'completed').length;
  const totalActualMinutes = updatedActivities
    .filter(a => a.actualMinutes)
    .reduce((sum, a) => sum + (a.actualMinutes || 0), 0);

  await db.activitySchedules.update(scheduleId, {
    activities: updatedActivities,
    completedActivities,
    totalActualMinutes,
    lastModified: new Date(),
  });
}

/**
 * Marca una actividad como completada
 */
export async function completeActivity(
  scheduleId: number,
  activityId: string,
  actualMinutes: number,
  actualMood?: MoodLevel,
  actualDifficulty?: number
): Promise<void> {
  await updateActivityInSchedule(scheduleId, activityId, {
    status: 'completed',
    completedAt: new Date(),
    actualMinutes,
    actualMood,
    actualDifficulty,
  });

  // Verificar si todas las actividades están completadas
  const schedule = await db.activitySchedules.get(scheduleId);
  if (schedule) {
    const allCompleted = schedule.activities.every(
      a => a.status === 'completed' || a.status === 'skipped'
    );

    const someCompleted = schedule.activities.some(a => a.status === 'completed');

    await updateSchedule(scheduleId, {
      dayStatus: allCompleted
        ? 'completed'
        : someCompleted
          ? 'partially_completed'
          : 'active',
    });
  }
}

/**
 * Marca una actividad como omitida
 */
export async function skipActivity(
  scheduleId: number,
  activityId: string,
  reason?: string
): Promise<void> {
  await updateActivityInSchedule(scheduleId, activityId, {
    status: 'skipped',
    skipReason: reason,
  });
}

/**
 * Elimina una actividad del schedule
 */
export async function removeActivityFromSchedule(
  scheduleId: number,
  activityId: string
): Promise<void> {
  const schedule = await db.activitySchedules.get(scheduleId);
  if (!schedule) {
    throw new Error('Schedule no encontrado');
  }

  const updatedActivities = schedule.activities.filter(a => a.id !== activityId);
  const totalPlannedMinutes = updatedActivities.reduce((sum, a) => sum + a.estimatedMinutes, 0);

  await db.activitySchedules.update(scheduleId, {
    activities: updatedActivities,
    plannedActivities: updatedActivities.length,
    totalPlannedMinutes,
    lastModified: new Date(),
  });
}

// ============================================================================
// TEMPLATE OPERATIONS
// ============================================================================

/**
 * Obtiene todas las plantillas del usuario
 */
export async function getUserTemplates(userId: string): Promise<ScheduleTemplate[]> {
  return db.scheduleTemplates
    .where('userId')
    .equals(userId)
    .toArray();
}

/**
 * Crea una nueva plantilla
 */
export async function createTemplate(
  userId: string,
  template: Omit<ScheduleTemplate, 'id' | 'userId' | 'timesUsed' | 'createdAt'>
): Promise<ScheduleTemplate> {
  const newTemplate: ScheduleTemplate = {
    ...template,
    userId,
    timesUsed: 0,
    createdAt: new Date(),
  };

  const id = await db.scheduleTemplates.add(newTemplate);
  return { ...newTemplate, id };
}

/**
 * Aplica una plantilla para crear un schedule
 */
export async function applyTemplate(
  userId: string,
  templateId: number,
  date: Date
): Promise<ActivitySchedule> {
  const template = await db.scheduleTemplates.get(templateId);
  if (!template) {
    throw new Error('Plantilla no encontrada');
  }

  // Crear actividades desde la plantilla
  const activities: Omit<ScheduledActivity, 'id' | 'status'>[] = template.activities.map(a => ({
    ...a,
    predictedMood: a.predictedMood,
    predictedDifficulty: a.predictedDifficulty,
  }));

  // Crear el schedule
  const schedule = await createSchedule(userId, date, activities);

  // Actualizar el uso de la plantilla
  await db.scheduleTemplates.update(templateId, {
    timesUsed: template.timesUsed + 1,
    lastUsed: new Date(),
  });

  return schedule;
}

/**
 * Crea una plantilla desde un schedule existente
 */
export async function createTemplateFromSchedule(
  scheduleId: number,
  name: string,
  templateType: ScheduleTemplate['templateType'],
  description?: string
): Promise<ScheduleTemplate> {
  const schedule = await db.activitySchedules.get(scheduleId);
  if (!schedule) {
    throw new Error('Schedule no encontrado');
  }

  // Extraer actividades sin datos de ejecución
  const templateActivities = schedule.activities.map(a => ({
    title: a.title,
    description: a.description,
    timeSlot: a.timeSlot,
    specificTime: a.specificTime,
    estimatedMinutes: a.estimatedMinutes,
    activityType: a.activityType,
    linkedTaskId: a.linkedTaskId,
    requiredEnergy: a.requiredEnergy,
    predictedMood: a.predictedMood,
    predictedDifficulty: a.predictedDifficulty,
  }));

  return createTemplate(schedule.userId, {
    name,
    description,
    templateType,
    activities: templateActivities,
  });
}

// ============================================================================
// SMART SUGGESTIONS - Integración con UserPatterns
// ============================================================================

/**
 * Obtiene el TimeSlot actual basado en la hora
 */
export function getCurrentTimeSlot(): TimeSlot {
  const hour = new Date().getHours();

  for (const [slot, range] of Object.entries(TIME_SLOT_RANGES)) {
    if (hour >= range.start && hour < range.end) {
      return slot as TimeSlot;
    }
  }

  return 'morning'; // Default
}

/**
 * Sugiere el mejor TimeSlot basado en los patrones del usuario
 */
export async function getSuggestedTimeSlot(userId: string): Promise<{
  suggested: TimeSlot;
  reason: string;
  confidence: number;
}> {
  const patterns = await db.userPatterns.get(userId);

  if (!patterns) {
    return {
      suggested: getCurrentTimeSlot(),
      reason: 'Basado en la hora actual',
      confidence: 0.3,
    };
  }

  // Analizar successfulTimeSlots para encontrar el mejor momento
  const slots = patterns.successfulTimeSlots;
  if (Object.keys(slots).length === 0) {
    // Usar detectedEnergyPeakTime si existe
    if (patterns.detectedEnergyPeakTime) {
      const peakMap: Record<string, TimeSlot> = {
        morning: 'morning',
        afternoon: 'afternoon',
        evening: 'evening',
      };
      return {
        suggested: peakMap[patterns.detectedEnergyPeakTime] || 'morning',
        reason: `Tu pico de energía detectado es en la ${patterns.detectedEnergyPeakTime === 'morning' ? 'mañana' : patterns.detectedEnergyPeakTime === 'afternoon' ? 'tarde' : 'noche'}`,
        confidence: 0.6,
      };
    }

    return {
      suggested: 'morning',
      reason: 'Sin suficientes datos, la mañana suele ser un buen momento para comenzar',
      confidence: 0.4,
    };
  }

  // Encontrar el slot con más éxitos
  let bestSlot: TimeSlot = 'morning';
  let maxSuccesses = 0;

  for (const [timeRange, count] of Object.entries(slots)) {
    // Convertir el rango de tiempo a TimeSlot
    const hour = parseInt(timeRange.split(':')[0], 10);
    let slot: TimeSlot = 'morning';

    for (const [s, range] of Object.entries(TIME_SLOT_RANGES)) {
      if (hour >= range.start && hour < range.end) {
        slot = s as TimeSlot;
        break;
      }
    }

    if (count > maxSuccesses) {
      maxSuccesses = count;
      bestSlot = slot;
    }
  }

  return {
    suggested: bestSlot,
    reason: `Has tenido ${maxSuccesses} tareas exitosas en este horario`,
    confidence: Math.min(0.9, 0.5 + (maxSuccesses * 0.05)),
  };
}

/**
 * Sugiere la duración óptima basada en patrones del usuario
 */
export async function getSuggestedDuration(userId: string): Promise<{
  suggested: number;
  reason: string;
}> {
  const patterns = await db.userPatterns.get(userId);

  if (!patterns || patterns.taskDurations.length === 0) {
    return {
      suggested: 15,
      reason: 'Comenzar con bloques de 15 minutos es ideal para crear el hábito',
    };
  }

  // Calcular duración promedio exitosa
  const avgDuration = Math.round(
    patterns.taskDurations.reduce((a, b) => a + b, 0) / patterns.taskDurations.length
  );

  // Preferir la duración preferida si existe
  if (patterns.preferredTaskDuration) {
    return {
      suggested: patterns.preferredTaskDuration,
      reason: `Tu duración preferida detectada es ${patterns.preferredTaskDuration} minutos`,
    };
  }

  return {
    suggested: avgDuration,
    reason: `Basado en tu promedio de ${avgDuration} minutos por tarea`,
  };
}

/**
 * Genera sugerencias de actividades basadas en el contexto actual
 */
export async function getActivitySuggestions(
  userId: string,
  timeSlot?: TimeSlot
): Promise<Array<{
  title: string;
  description: string;
  estimatedMinutes: number;
  activityType: ScheduledActivity['activityType'];
  requiredEnergy: EnergyLevel;
  reason: string;
}>> {
  const patterns = await db.userPatterns.get(userId);
  const currentSlot = timeSlot || getCurrentTimeSlot();

  const suggestions: Array<{
    title: string;
    description: string;
    estimatedMinutes: number;
    activityType: ScheduledActivity['activityType'];
    requiredEnergy: EnergyLevel;
    reason: string;
  }> = [];

  // Sugerencias base según el momento del día
  const slotSuggestions: Record<TimeSlot, typeof suggestions> = {
    early_morning: [
      {
        title: 'Rutina matutina',
        description: 'Prepara tu día con una rutina simple',
        estimatedMinutes: 15,
        activityType: 'self_care',
        requiredEnergy: 'low',
        reason: 'Las mañanas tempranas son ideales para rutinas simples',
      },
    ],
    morning: [
      {
        title: 'Tarea de alta concentración',
        description: 'Aprovecha tu energía matutina para algo importante',
        estimatedMinutes: 25,
        activityType: 'task',
        requiredEnergy: 'medium',
        reason: 'La mañana es cuando la mayoría tiene mejor concentración',
      },
    ],
    midday: [
      {
        title: 'Pausa activa',
        description: 'Un breve descanso para recargar energías',
        estimatedMinutes: 10,
        activityType: 'rest',
        requiredEnergy: 'very_low',
        reason: 'Un descanso al mediodía mejora la productividad de la tarde',
      },
    ],
    afternoon: [
      {
        title: 'Micro-tarea de limpieza',
        description: 'Una pequeña tarea para mantener el orden',
        estimatedMinutes: 10,
        activityType: 'task',
        requiredEnergy: 'low',
        reason: 'Tareas pequeñas en la tarde mantienen el momentum',
      },
    ],
    evening: [
      {
        title: 'Preparación para mañana',
        description: 'Organiza lo necesario para el día siguiente',
        estimatedMinutes: 15,
        activityType: 'task',
        requiredEnergy: 'low',
        reason: 'Preparar la noche anterior reduce el estrés matutino',
      },
    ],
    night: [
      {
        title: 'Rutina de cierre',
        description: 'Prepárate para descansar',
        estimatedMinutes: 10,
        activityType: 'self_care',
        requiredEnergy: 'very_low',
        reason: 'Una rutina nocturna mejora la calidad del sueño',
      },
    ],
  };

  suggestions.push(...(slotSuggestions[currentSlot] || []));

  // Personalizar según patrones del usuario
  if (patterns) {
    // Si el usuario prefiere tareas cortas
    if (patterns.preferredTaskDuration && patterns.preferredTaskDuration < 15) {
      suggestions.forEach(s => {
        s.estimatedMinutes = Math.min(s.estimatedMinutes, patterns.preferredTaskDuration!);
        s.reason += ` (ajustado a tu preferencia de ${patterns.preferredTaskDuration} min)`;
      });
    }

    // Si el usuario tiene buena consistencia, sugerir algo más ambicioso
    if (patterns.consistencyScore > 70) {
      suggestions.push({
        title: 'Desafío del día',
        description: 'Una tarea un poco más exigente para crecer',
        estimatedMinutes: 30,
        activityType: 'task',
        requiredEnergy: 'high',
        reason: `Tu consistencia del ${patterns.consistencyScore}% sugiere que estás listo para más`,
      });
    }
  }

  return suggestions;
}

// ============================================================================
// ANALYTICS & INSIGHTS
// ============================================================================

/**
 * Obtiene estadísticas de los schedules del usuario
 */
export async function getScheduleStats(userId: string, lastDays: number = 30): Promise<{
  totalSchedules: number;
  completedSchedules: number;
  partiallyCompletedSchedules: number;
  averageCompletionRate: number;
  totalActivitiesPlanned: number;
  totalActivitiesCompleted: number;
  mostProductiveTimeSlot: TimeSlot | null;
  averageMoodImprovement: number | null;
}> {
  const since = new Date();
  since.setDate(since.getDate() - lastDays);

  const schedules = await db.activitySchedules
    .where('userId')
    .equals(userId)
    .filter(s => s.date >= since)
    .toArray();

  if (schedules.length === 0) {
    return {
      totalSchedules: 0,
      completedSchedules: 0,
      partiallyCompletedSchedules: 0,
      averageCompletionRate: 0,
      totalActivitiesPlanned: 0,
      totalActivitiesCompleted: 0,
      mostProductiveTimeSlot: null,
      averageMoodImprovement: null,
    };
  }

  const completedSchedules = schedules.filter(s => s.dayStatus === 'completed').length;
  const partiallyCompletedSchedules = schedules.filter(s => s.dayStatus === 'partially_completed').length;

  let totalPlanned = 0;
  let totalCompleted = 0;
  const slotCompletions: Record<TimeSlot, number> = {
    early_morning: 0,
    morning: 0,
    midday: 0,
    afternoon: 0,
    evening: 0,
    night: 0,
  };

  let moodImprovements: number[] = [];

  for (const schedule of schedules) {
    totalPlanned += schedule.plannedActivities;
    totalCompleted += schedule.completedActivities;

    // Contar completados por slot
    for (const activity of schedule.activities) {
      if (activity.status === 'completed') {
        slotCompletions[activity.timeSlot]++;
      }

      // Calcular mejora de ánimo si hay datos
      if (activity.predictedMood && activity.actualMood) {
        const moodValues: Record<MoodLevel, number> = {
          very_bad: 1,
          bad: 2,
          neutral: 3,
          good: 4,
          very_good: 5,
        };
        const improvement = moodValues[activity.actualMood] - moodValues[activity.predictedMood];
        moodImprovements.push(improvement);
      }
    }

    // Mejora de ánimo del día completo
    if (schedule.overallMoodStart && schedule.overallMoodEnd) {
      const moodValues: Record<MoodLevel, number> = {
        very_bad: 1,
        bad: 2,
        neutral: 3,
        good: 4,
        very_good: 5,
      };
      const dayImprovement = moodValues[schedule.overallMoodEnd] - moodValues[schedule.overallMoodStart];
      moodImprovements.push(dayImprovement);
    }
  }

  // Encontrar el slot más productivo
  let mostProductiveTimeSlot: TimeSlot | null = null;
  let maxCompletions = 0;
  for (const [slot, count] of Object.entries(slotCompletions)) {
    if (count > maxCompletions) {
      maxCompletions = count;
      mostProductiveTimeSlot = slot as TimeSlot;
    }
  }

  const averageCompletionRate = totalPlanned > 0 ? (totalCompleted / totalPlanned) * 100 : 0;
  const averageMoodImprovement = moodImprovements.length > 0
    ? moodImprovements.reduce((a, b) => a + b, 0) / moodImprovements.length
    : null;

  return {
    totalSchedules: schedules.length,
    completedSchedules,
    partiallyCompletedSchedules,
    averageCompletionRate: Math.round(averageCompletionRate),
    totalActivitiesPlanned: totalPlanned,
    totalActivitiesCompleted: totalCompleted,
    mostProductiveTimeSlot,
    averageMoodImprovement,
  };
}

/**
 * Compara predicciones vs realidad para insights TCC
 */
export async function getPredictionAccuracy(userId: string): Promise<{
  totalPredictions: number;
  moodPredictionAccuracy: number;
  difficultyPredictionAccuracy: number;
  commonOverestimations: string[];
  commonUnderestimations: string[];
}> {
  const schedules = await db.activitySchedules
    .where('userId')
    .equals(userId)
    .toArray();

  let moodCorrect = 0;
  let moodTotal = 0;
  let difficultyCorrect = 0;
  let difficultyTotal = 0;
  const overestimations: string[] = [];
  const underestimations: string[] = [];

  for (const schedule of schedules) {
    for (const activity of schedule.activities) {
      // Predicción de ánimo
      if (activity.predictedMood && activity.actualMood) {
        moodTotal++;
        if (activity.predictedMood === activity.actualMood) {
          moodCorrect++;
        } else {
          const moodValues: Record<MoodLevel, number> = {
            very_bad: 1, bad: 2, neutral: 3, good: 4, very_good: 5,
          };
          if (moodValues[activity.actualMood] > moodValues[activity.predictedMood]) {
            underestimations.push(`Ánimo en "${activity.title}"`);
          } else {
            overestimations.push(`Ánimo en "${activity.title}"`);
          }
        }
      }

      // Predicción de dificultad
      if (activity.predictedDifficulty && activity.actualDifficulty) {
        difficultyTotal++;
        // Consideramos "correcto" si está dentro de ±2 puntos
        if (Math.abs(activity.predictedDifficulty - activity.actualDifficulty) <= 2) {
          difficultyCorrect++;
        } else if (activity.actualDifficulty < activity.predictedDifficulty) {
          overestimations.push(`Dificultad de "${activity.title}"`);
        } else {
          underestimations.push(`Dificultad de "${activity.title}"`);
        }
      }
    }
  }

  return {
    totalPredictions: moodTotal + difficultyTotal,
    moodPredictionAccuracy: moodTotal > 0 ? Math.round((moodCorrect / moodTotal) * 100) : 0,
    difficultyPredictionAccuracy: difficultyTotal > 0 ? Math.round((difficultyCorrect / difficultyTotal) * 100) : 0,
    commonOverestimations: Array.from(new Set(overestimations)).slice(0, 5),
    commonUnderestimations: Array.from(new Set(underestimations)).slice(0, 5),
  };
}
