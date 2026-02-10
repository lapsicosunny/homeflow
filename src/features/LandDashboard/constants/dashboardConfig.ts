import { TimeOfDay } from '../utils/timeOfDay';

export const SKY_COLORS: Record<TimeOfDay, string[]> = {
  dawn: ['#FFB6C1', '#FFD4B8', '#FFEAA7', '#A8E6CF'],
  day: ['#87CEEB', '#B0E0E6', '#E0F6FF'],
  sunset: ['#FF6B9D', '#FFA07A', '#FFD700', '#DDA0DD'],
  night: ['#191970', '#2C3E50', '#34495E']
};

export const ANIMATION_DURATIONS = {
  buildingSequence: 3000,
  houseBounce: 500,
  labelAppear: 300,
  periodTransition: 2000,
  cloudFloat: 60000,
  birdFly: 20000,
  flowerSway: 3000,
  starTwinkle: 3000,
  smokeRise: 3000
};

export const HOUSE_POSITIONS = {
  // Fila superior (más atrás en el paisaje)
  progress: { x: '10%', y: '50%' },
  routines: { x: '30%', y: '48%' },
  planning: { x: '70%', y: '48%' },
  tasks: { x: '90%', y: '50%' },

  // Fila media (casitas principales)
  library: { x: '15%', y: '65%' },
  main: { x: '50%', y: '60%' },
  blog: { x: '85%', y: '65%' },

  // Casitas adicionales si se necesitan
  relax: { x: '40%', y: '75%' },
  shopping: { x: '60%', y: '75%' }
};

// Configuration for floating elements
export const FLOATING_CONFIG = {
  stars: 50,
  clouds: 3,
  birds: 2,
  flowers: 5
};

// Asset paths for dashboard components
export const ASSET_PATHS = {
  ground: '/assets/ground.png',
  houses: {
    main: '/assets/casitas/main.png',
    progress: '/assets/casitas/progress.png',
    routines: '/assets/casitas/routines.png'
  }
};
