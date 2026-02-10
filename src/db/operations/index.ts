// ============================================================================
// ÍNDICE DE OPERACIONES DE BASE DE DATOS
// ============================================================================

// Activity Logs (✅ Nivel 1 FK Enforcement implementado)
export * from './activityLogs';

// Custom Tasks
export * from './customTasks';

// Shopping List
export * from './shoppingList';

// Tasks (incluye validateTaskId con cache)
export * from './tasks';

// User Patterns
export * from './userPatterns';

// User Progress
export * from './userProgress';

// ✅ Users (CASCADE DELETE)
export * from './users';

// ✅ Activity Scheduling (TCC)
export * from './schedules';

// ✅ Thought Detective & Mental Garden (TCC)
export * from './thoughtRecords';

// ✅ Functional Analysis (ABC) - TCC
export * from './functionalAnalysis';

// ✅ Exposure Hierarchy (Gradual Exposure) - TCC
export * from './exposureHierarchy';

// ============================================================================
// ✅ NIVEL 1 & 2 FK ENFORCEMENT - Validadores
// ============================================================================
// Exportar específicamente validadores de validators.ts (sin duplicar los de tasks.ts)
export {
  validateRoomId,
  validateActivityLogId,
  validateTCCProfileId,
  validateMoodLevel,
  validateNotFutureDate,
  validatePositiveNumber,
  validateTaskDuration,
  hasActivityLogs,
  getUserDependencies,
} from './validators';

// ============================================================================
// ✅ NIVEL 2 FK ENFORCEMENT - Operaciones Seguras
// ============================================================================
// Estas funciones incluyen validación automática de Foreign Keys

// UserProgress (Safe Operations) - Exportar con alias para evitar duplicados
export {
  createUserProgress,
  updateWeeklyPoints,
  updateStreak,
  incrementTasksCompleted,
  addHighImpactTask,
  removeHighImpactTask,
  resetWeeklyPoints,
  updateWeeklyGoal as updateWeeklyGoalSafe,
  getUserProgress as getUserProgressSafe,
  getHighImpactTasks,
  deleteUserProgress,
} from './userProgressSafe';

// UserPatterns (Safe Operations)
export * from './userPatternsSafe';

// Rooms (Safe Operations)
export * from './roomsSafe';

// ============================================================================
// ✅ NIVEL 3 FK ENFORCEMENT - Schemas Zod
// ============================================================================
// Exportar schemas para uso en validaciones custom

export * from '../schemas/zodSchemas';

// ============================================================================
// ✅ NIVEL 3 FK ENFORCEMENT - Operaciones con Validación Zod
// ============================================================================
// Estas funciones incluyen validación de schemas Zod + FK validation

export {
  // Activity Logs
  createActivityLogZod,
  completeActivityLogZod,
  // User Progress
  updateWeeklyPointsZod,
  updateStreakZod,
  addHighImpactTaskZod,
  createUserProgressZod,
  // User Patterns
  updateConsistencyScoreZod,
  addPreferredTaskTypeZod,
  updateSuccessfulTimeSlotZod,
  createUserPatternsZod,
  // Rooms
  createRoomZod,
  // Validators
  validateData,
  validateMoodLevelZod,
} from './zodValidated';
