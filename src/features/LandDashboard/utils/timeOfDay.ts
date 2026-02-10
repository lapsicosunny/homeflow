/**
 * Time of Day utilities
 * Re-exports from timeAndSeason for backwards compatibility
 */

export type { DayPeriod as TimeOfDay, DayPeriod, Season } from './timeAndSeason';
export { getDayPeriod as getTimeOfDay } from './timeAndSeason';
