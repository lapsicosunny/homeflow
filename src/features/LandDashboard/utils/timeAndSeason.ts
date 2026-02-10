/**
 * Time and Season utilities
 * Handles time of day and seasonal calculations for the dashboard
 */

// Type for day periods matching SKY_COLORS
export type DayPeriod = 'dawn' | 'day' | 'sunset' | 'night';
export type TimeOfDay = DayPeriod;

// Type for seasons
export type Season = 'spring' | 'summer' | 'autumn' | 'winter' | 'christmas' | 'default';

/**
 * Get the current period of day based on the hour
 * @param hour - Hour in 24h format (0-23)
 * @returns DayPeriod
 */
export function getDayPeriod(hour?: number): DayPeriod {
  const currentHour = hour ?? new Date().getHours();

  if (currentHour >= 5 && currentHour < 8) {
    return 'dawn';
  } else if (currentHour >= 8 && currentHour < 18) {
    return 'day';
  } else if (currentHour >= 18 && currentHour < 21) {
    return 'sunset';
  } else {
    return 'night';
  }
}

/**
 * Get the current season based on the month
 * @param month - Month (1-12)
 * @returns Season
 */
export function getSeason(month?: number): Season {
  const currentMonth = month ?? new Date().getMonth() + 1;

  if (currentMonth >= 3 && currentMonth <= 5) {
    return 'spring';
  } else if (currentMonth >= 6 && currentMonth <= 8) {
    return 'summer';
  } else if (currentMonth >= 9 && currentMonth <= 11) {
    return 'autumn';
  } else {
    return 'winter';
  }
}

/**
 * Get current time and season info
 */
export function getCurrentTimeAndSeason() {
  const now = new Date();
  return {
    period: getDayPeriod(now.getHours()),
    season: getSeason(now.getMonth() + 1),
    hour: now.getHours(),
    month: now.getMonth() + 1
  };
}

/**
 * Get the current period of day
 * @returns DayPeriod
 */
export function getCurrentPeriod(): DayPeriod {
  return getDayPeriod(new Date().getHours());
}

/**
 * Get the current season
 * @returns Season
 */
export function getCurrentSeason(): Season {
  return getSeason(new Date().getMonth() + 1);
}

/**
 * Get the current time as a formatted string
 * @returns string in HH:MM format
 */
export function getCurrentTime(): string {
  const now = new Date();
  const hours = now.getHours().toString().padStart(2, '0');
  const minutes = now.getMinutes().toString().padStart(2, '0');
  return `${hours}:${minutes}`;
}
