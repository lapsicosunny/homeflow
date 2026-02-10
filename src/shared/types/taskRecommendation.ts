import type { EmotionalState } from '../../db/database';
import type { Barrier } from '../../features/home/types';

export interface PersonalizedTask {
  id: string;
  title: string;
  description: string;
  duration: number;  // minutos
  effort: 'low' | 'medium' | 'high';
  room?: string;
  type: string;  // 'cleaning', 'organizing', 'planning'

  // Personalización
  explanation: string;  // Por qué esta tarea para este usuario
  reasoning: string[];  // Pasos del razonamiento
  tccPrinciple: string;  // Principio TCC aplicado

  // Metadata
  score: number;  // Score de personalización
  alternatives: PersonalizedTask[];  // 2-3 alternativas
}

export interface UserContext {
  userId: string;

  // Configuración de hogar
  rooms: string[];  // ['kitchen', 'bedroom', 'bathroom', 'living_room']

  // Historial
  completedTasksCount: number;
  completedToday: number;
  lastTask?: {
    room: string;
    type: string;
    completedAt: Date;
  };

  // Patrones
  preferredTimes: string[];  // ['morning', 'afternoon', 'evening']
  energyPatterns: {
    time: string;
    level: 'low' | 'medium' | 'high';
  }[];

  // Preferencias
  preferences: {
    taskTypes: string[];  // ['cleaning', 'organizing', 'planning']
    avoidances: string[];  // ['heavy_lifting', 'long_tasks']
  };

  // Estado actual
  timeOfDay: 'morning' | 'afternoon' | 'evening';
  currentLocation?: string;  // 'bedroom', 'kitchen', etc
  availableTime: number;  // minutos
  recentSuccesses: boolean;
}

export interface TaskRecommendationRequest {
  emotionalState: EmotionalState;
  barrier: Barrier | string;
  userContext: UserContext;
}

// Alias para TaskRecommendation
export type TaskRecommendation = PersonalizedTask;
