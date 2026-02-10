/**
 * ✅ NIVEL 3 FK ENFORCEMENT - Zod Schemas
 *
 * Schemas de validación en runtime para todas las tablas de la base de datos.
 * Proporciona validación de tipos, rangos y formatos más allá de TypeScript.
 */

import { z } from 'zod';

// ============================================================================
// SCHEMAS BASE
// ============================================================================

/**
 * Schema para MoodLevel (string)
 */
export const MoodLevelSchema = z.enum([
  'very_bad',
  'bad',
  'neutral',
  'good',
  'very_good',
]);

/**
 * Schema para MoodLevelNumeric (1-5)
 */
export const MoodLevelNumericSchema = z.union([
  z.literal(1),
  z.literal(2),
  z.literal(3),
  z.literal(4),
  z.literal(5),
]);

/**
 * Schema para RouteType
 */
export const RouteTypeSchema = z.enum([
  'abrumado',
  'hardtostart',
  'tengoalgodeenergia',
  'vamosdecompras',
  'planificando',
]);

/**
 * Schema para EmotionalState
 */
export const EmotionalStateSchema = z.enum([
  'overwhelmed',
  'unmotivated',
  'energized',
  'neutral',
]);

/**
 * Schema para TimeOfDay
 */
export const TimeOfDaySchema = z.enum([
  'morning',
  'afternoon',
  'evening',
]);

/**
 * Schema para prioridad de habitaciones
 */
export const RoomPrioritySchema = z.enum(['high', 'medium', 'low']);

// ============================================================================
// ACTIVITY LOG
// ============================================================================

/**
 * Schema completo para ActivityLog
 */
export const ActivityLogSchema = z.object({
  id: z.string().min(1),
  userId: z.string().min(1),
  taskId: z.string().min(1),
  startTime: z.date(),
  endTime: z.date().optional(),
  completed: z.boolean(),
  moodBefore: MoodLevelSchema,
  moodAfter: MoodLevelSchema.optional(),
  actualMinutes: z.number().min(0).max(480).optional(), // Max 8 horas
  moodImprovement: z.number().min(-4).max(4).optional(), // Rango -4 a +4
  routeUsed: RouteTypeSchema,
});

/**
 * Schema para crear ActivityLog (campos requeridos)
 */
export const CreateActivityLogSchema = ActivityLogSchema.pick({
  userId: true,
  taskId: true,
  moodBefore: true,
  routeUsed: true,
});

/**
 * Schema para completar ActivityLog
 */
export const CompleteActivityLogSchema = z.object({
  logId: z.string().min(1),
  moodAfter: MoodLevelSchema,
  actualMinutes: z.number().min(1).max(480),
});

// ============================================================================
// USER PROGRESS
// ============================================================================

/**
 * Schema para HighImpactTask
 */
export const HighImpactTaskSchema = z.object({
  taskId: z.string().min(1),
  avgMoodImprovement: z.number().min(0).max(4),
  timesCompleted: z.number().min(1),
});

/**
 * Schema completo para UserProgress
 */
export const UserProgressSchema = z.object({
  userId: z.string().min(1),
  currentStreak: z.number().min(0),
  longestStreak: z.number().min(0),
  lastActivityDate: z.date().optional(),
  totalTasksCompleted: z.number().min(0),
  weeklyPoints: z.number().min(0),
  weeklyGoal: z.number().min(1).max(100),
  highImpactTasks: z.array(HighImpactTaskSchema).max(10),
});

/**
 * Schema para crear UserProgress
 */
export const CreateUserProgressSchema = UserProgressSchema.partial().required({
  userId: true,
});

/**
 * Schema para actualizar puntos semanales
 */
export const UpdateWeeklyPointsSchema = z.object({
  userId: z.string().min(1),
  pointsToAdd: z.number().min(0).max(1000),
});

/**
 * Schema para actualizar racha
 */
export const UpdateStreakSchema = z.object({
  userId: z.string().min(1),
  newStreak: z.number().min(0).max(365), // Max 1 año de racha
});

/**
 * Schema para añadir tarea de alto impacto
 */
export const AddHighImpactTaskSchema = z.object({
  userId: z.string().min(1),
  taskId: z.string().min(1),
  impact: z.number().min(0).max(4),
});

// ============================================================================
// USER PATTERNS
// ============================================================================

/**
 * Schema para successful time slots
 */
export const SuccessfulTimeSlotsSchema = z.record(
  z.string(),
  z.number().min(0).max(1)
);

/**
 * Schema completo para UserPatterns
 */
export const UserPatternsSchema = z.object({
  userId: z.string().min(1),
  preferredTaskTypes: z.array(z.string()).max(20),
  avoidedTaskTypes: z.array(z.string()).max(20),
  successfulTimeSlots: SuccessfulTimeSlotsSchema,
  taskDurations: z.array(z.number().min(1).max(480)).max(50),
  totalPointsEarned: z.number().min(0),
  totalTasksCompleted: z.number().min(0),
  consistencyScore: z.number().min(0).max(100),
  lastUpdated: z.date(),
  detectedEnergyPeakTime: TimeOfDaySchema.optional(),
});

/**
 * Schema para crear UserPatterns
 */
export const CreateUserPatternsSchema = UserPatternsSchema.partial().required({
  userId: true,
});

/**
 * Schema para actualizar consistency score
 */
export const UpdateConsistencyScoreSchema = z.object({
  userId: z.string().min(1),
  newScore: z.number().min(0).max(100),
});

/**
 * Schema para añadir task type
 */
export const AddTaskTypeSchema = z.object({
  userId: z.string().min(1),
  taskType: z.string().min(1).max(50),
});

/**
 * Schema para actualizar time slot
 */
export const UpdateTimeSlotSchema = z.object({
  userId: z.string().min(1),
  timeSlot: z.string().min(1),
  successRate: z.number().min(0).max(1),
});

// ============================================================================
// ROOMS
// ============================================================================

/**
 * Schema completo para Room
 */
export const RoomSchema = z.object({
  id: z.string().min(1),
  userId: z.string().min(1),
  type: z.string().min(1),
  name: z.string().min(1).max(50),
  icon: z.string().min(1).max(10),
  enabled: z.boolean(),
  priority: RoomPrioritySchema,
  lastCleaned: z.date().optional(),
  points: z.number().min(0),
});

/**
 * Schema para crear Room
 */
export const CreateRoomSchema = z.object({
  userId: z.string().min(1),
  name: z.string().min(1).max(50),
  type: z.string().min(1).max(50).optional(),
  icon: z.string().min(1).max(10).optional(),
  priority: RoomPrioritySchema.optional(),
});

/**
 * Schema para actualizar Room
 */
export const UpdateRoomSchema = RoomSchema.partial().required({
  id: true,
});

// ============================================================================
// TASKS
// ============================================================================

/**
 * Schema para IntensityLevels
 */
export const IntensityLevelsSchema = z.object({
  basic: z.object({
    minutes: z.number().min(1).max(120),
    description: z.string(),
  }),
  standard: z.object({
    minutes: z.number().min(1).max(240),
    description: z.string(),
  }),
  deep: z.object({
    minutes: z.number().min(1).max(480),
    description: z.string(),
  }),
});

/**
 * Schema para Task category
 */
export const TaskCategorySchema = z.enum([
  'cleaning',
  'organizing',
  'shopping',
  'maintenance',
]);

/**
 * Schema para Task effort level
 */
export const EffortLevelSchema = z.enum(['very_low', 'low', 'medium', 'high']);

/**
 * Schema para Task impact level
 */
export const ImpactLevelSchema = z.enum(['low', 'medium', 'high']);

/**
 * Schema completo para Task
 */
export const TaskSchema = z.object({
  id: z.string().min(1),
  category: TaskCategorySchema,
  room: z.string().optional(),
  title: z.string().min(1).max(100),
  description: z.string().max(500),
  estimatedMinutes: z.number().min(1).max(480),
  effortLevel: EffortLevelSchema,
  impactLevel: ImpactLevelSchema,
  tags: z.array(z.string()).optional(),
  isMicroTask: z.boolean(),
  requiresDecisions: z.boolean(),
  requiresMovement: z.boolean(),
  steps: z.array(z.string().max(200)).max(20).optional(),
  intensityLevels: IntensityLevelsSchema.optional(),
  userId: z.string().optional(),
  createdAt: z.date().optional(),
  deleted: z.boolean().optional(),
  deletedAt: z.date().optional(),
});

/**
 * Schema para crear Task
 */
export const CreateTaskSchema = TaskSchema.omit({
  id: true,
  createdAt: true,
  deleted: true,
  deletedAt: true,
});

// ============================================================================
// USER TCC PROFILE
// ============================================================================

/**
 * Schema para dificultad principal
 */
export const MainDifficultySchema = z.enum([
  'empezar',
  'continuar',
  'abrumarme',
  'decidir',
]);

/**
 * Schema para work style
 */
export const WorkStyleSchema = z.enum(['micro', 'bloques', 'flexible']);

/**
 * Schema para emotional barrier
 */
export const EmotionalBarrierSchema = z.enum([
  'perfectionism',
  'anxiety',
  'overwhelm',
  'none',
]);

/**
 * Schema completo para UserTCCProfile
 */
export const UserTCCProfileSchema = z.object({
  id: z.number().optional(),
  userId: z.string().min(1),
  mainDifficulty: MainDifficultySchema,
  reportedEnergyPeakTime: z.enum(['morning', 'afternoon', 'evening', 'variable']),
  workStyle: WorkStyleSchema,
  emotionalBarrier: EmotionalBarrierSchema,
  effectiveTechniques: z.array(z.string()).max(10),
  customTips: z.array(z.string()).max(5),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
});

/**
 * Schema para crear UserTCCProfile
 */
export const CreateUserTCCProfileSchema = UserTCCProfileSchema.omit({
  id: true,
  effectiveTechniques: true,
  customTips: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  effectiveTechniques: z.array(z.string()).max(10).optional(),
  customTips: z.array(z.string()).max(5).optional(),
});

// ============================================================================
// HELPER TYPES
// ============================================================================

/**
 * Infiere tipos TypeScript desde los schemas Zod
 */
export type ActivityLogInput = z.infer<typeof CreateActivityLogSchema>;
export type UserProgressInput = z.infer<typeof CreateUserProgressSchema>;
export type UserPatternsInput = z.infer<typeof CreateUserPatternsSchema>;
export type RoomInput = z.infer<typeof CreateRoomSchema>;
export type TaskInput = z.infer<typeof CreateTaskSchema>;
export type UserTCCProfileInput = z.infer<typeof CreateUserTCCProfileSchema>;

// ============================================================================
// VALIDATION HELPERS
// ============================================================================

/**
 * Tipo genérico para resultado de validación
 */
export type ValidationResult<T> =
  | { success: true; data: T }
  | { success: false; error: z.ZodError };

/**
 * Valida datos con un schema Zod de forma segura
 */
export function safeValidate<T>(
  schema: z.ZodSchema<T>,
  data: unknown
): ValidationResult<T> {
  const result = schema.safeParse(data);

  if (result.success) {
    return { success: true, data: result.data };
  } else {
    return { success: false, error: result.error };
  }
}

/**
 * Valida y lanza error si falla
 */
export function validateOrThrow<T>(
  schema: z.ZodSchema<T>,
  data: unknown,
  entityName: string = 'Data'
): T {
  const result = schema.safeParse(data);

  if (result.success) {
    return result.data;
  } else {
    const firstError = result.error.issues[0];
    throw new Error(
      `${entityName} validation failed: ${firstError.path.join('.')} - ${firstError.message}`
    );
  }
}

/**
 * Obtiene mensajes de error legibles desde ZodError
 */
export function getValidationErrors(error: z.ZodError<unknown>): string[] {
  return error.issues.map((err: z.ZodIssue) => {
    const path = err.path.join('.');
    return path ? `${path}: ${err.message}` : err.message;
  });
}

// ============================================================================
// ✅ V8: USER (Tabla Central)
// ============================================================================

/**
 * Schema completo para User
 */
export const UserSchema = z.object({
  id: z.string().min(1, 'User ID is required'),
  createdAt: z.date(),
  lastActive: z.date(),
  isActive: z.boolean(),
  name: z.string().min(1).max(100).optional(),
  email: z.string().email().optional(),
});

/**
 * Schema para crear User
 */
export const CreateUserSchema = z.object({
  userId: z.string().min(1, 'User ID is required'),
  name: z.string().min(1).max(100).optional(),
  email: z.string().email().optional(),
});

/**
 * Schema para actualizar User
 */
export const UpdateUserSchema = z.object({
  userId: z.string().min(1),
  lastActive: z.date().optional(),
  isActive: z.boolean().optional(),
  name: z.string().min(1).max(100).optional(),
  email: z.string().email().optional(),
});

// ============================================================================
// ONBOARDING DATA
// ============================================================================

/**
 * Schema para OnboardingData
 */
export const OnboardingDataSchema = z.object({
  userId: z.string().min(1),
  emotionalRoute: RouteTypeSchema,
  homeName: z.string().min(1).max(100),
  bedroomsCount: z.number().min(0).max(20),
  bathroomsCount: z.number().min(0).max(10),
  hasKitchen: z.boolean(),
  hasLivingRoom: z.boolean(),
  hasDiningRoom: z.boolean(),
  additionalSpaces: z.array(z.string().max(50)).max(20),
  completedAt: z.date(),
  // DEPRECATED
  emotionalState: EmotionalStateSchema.optional(),
});

/**
 * Schema para crear OnboardingData
 */
export const CreateOnboardingDataSchema = OnboardingDataSchema.omit({
  completedAt: true,
}).extend({
  completedAt: z.date().optional(),
});

// ============================================================================
// SHOPPING ITEMS & LISTS
// ============================================================================

/**
 * Schema para categoría de compras
 */
export const ShoppingCategorySchema = z.enum([
  'fresh',
  'pantry',
  'frozen',
  'cleaning',
  'hygiene',
  'other',
]);

/**
 * Schema para ShoppingItem
 */
export const ShoppingItemSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(100),
  category: ShoppingCategorySchema,
  addedAt: z.date(),
  addedBy: z.enum(['user', 'suggestion']),
  checked: z.boolean(),
  quantity: z.number().min(1).max(999).optional(),
  notes: z.string().max(200).optional(),
});

/**
 * Schema para crear ShoppingItem
 */
export const CreateShoppingItemSchema = z.object({
  name: z.string().min(1).max(100),
  category: ShoppingCategorySchema,
  quantity: z.number().min(1).max(999).optional(),
  notes: z.string().max(200).optional(),
});

/**
 * Schema para ShoppingList
 */
export const ShoppingListSchema = z.object({
  userId: z.string().min(1),
  items: z.array(ShoppingItemSchema).max(200),
  lastModified: z.date(),
});

/**
 * Schema para actualizar ShoppingList
 */
export const UpdateShoppingListSchema = z.object({
  userId: z.string().min(1),
  items: z.array(ShoppingItemSchema).max(200),
});

// ============================================================================
// FREQUENT ITEMS
// ============================================================================

/**
 * Schema para FrequentItem
 */
export const FrequentItemSchema = z.object({
  userId: z.string().min(1),
  name: z.string().min(1).max(100),
  category: ShoppingCategorySchema,
  purchaseCount: z.number().min(1),
  averageDaysBetweenPurchases: z.number().min(0).max(365),
  lastPurchased: z.date().optional(),
});

/**
 * Schema para crear FrequentItem
 */
export const CreateFrequentItemSchema = FrequentItemSchema.omit({
  purchaseCount: true,
  averageDaysBetweenPurchases: true,
}).extend({
  purchaseCount: z.number().min(1).optional(),
  averageDaysBetweenPurchases: z.number().min(0).max(365).optional(),
});

// ============================================================================
// HELPER TYPES (Actualizados con nuevos schemas)
// ============================================================================

/**
 * Infiere tipos TypeScript desde los schemas Zod
 */
export type UserInput = z.infer<typeof CreateUserSchema>;
export type OnboardingDataInput = z.infer<typeof CreateOnboardingDataSchema>;
export type ShoppingItemInput = z.infer<typeof CreateShoppingItemSchema>;
export type ShoppingListInput = z.infer<typeof UpdateShoppingListSchema>;
export type FrequentItemInput = z.infer<typeof CreateFrequentItemSchema>;
