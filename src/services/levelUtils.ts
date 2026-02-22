/**
 * Time to EXP / Leveling system (Pokémon-style).
 *
 * Formula: L(H) = 1 + 99 × (H / 1000)^α  with α = 0.65
 * - Level from total hours: floor(L(H)), capped at 100.
 * - By construction: exactly 1000 hours → Level 100.
 * - α < 1 gives "early fast, later steady": early levels (2–5) are quick,
 *   mid levels require steady commitment, high levels take longer without
 *   a grind or sudden difficulty spike. The curve is smooth and proportional.
 *
 * Inverse: H(L) = 1000 × ((L−1) / 99)^(1/α)  gives hours required to reach level L.
 */
const ALPHA = 0.65;
const MAX_HOURS = 1000;
const MAX_LEVEL = 100;

/**
 * Level from total hours: L(H) = 1 + 99 * (H/1000)^α
 * Display level = floor(L(H)), capped at 100.
 */
export function hoursToLevel(hours: number): number {
  if (hours <= 0) return 1;
  if (hours >= MAX_HOURS) return MAX_LEVEL;
  const level = 1 + 99 * Math.pow(hours / MAX_HOURS, ALPHA);
  return Math.min(MAX_LEVEL, Math.floor(level));
}

/**
 * Hours required to reach a given level: H(L) = 1000 * ((L-1)/99)^(1/α)
 */
export function levelToHours(level: number): number {
  if (level <= 1) return 0;
  if (level >= MAX_LEVEL) return MAX_HOURS;
  return MAX_HOURS * Math.pow((level - 1) / 99, 1 / ALPHA);
}

/**
 * Hours still needed to reach the next level from current total hours.
 */
export function hoursToNextLevel(totalHours: number): number {
  const currentLevel = hoursToLevel(totalHours);
  if (currentLevel >= MAX_LEVEL) return 0;
  const hoursAtNext = levelToHours(currentLevel + 1);
  return Math.max(0, hoursAtNext - totalHours);
}

/**
 * Progress toward the next level in [0, 1]. 0 at start of current level, 1 when at next level.
 * Returns 0 if already level 100.
 */
export function progressToNextLevel(totalHours: number): number {
  const currentLevel = hoursToLevel(totalHours);
  if (currentLevel >= MAX_LEVEL) return 0;
  const hoursAtCurrent = levelToHours(currentLevel);
  const hoursAtNext = levelToHours(currentLevel + 1);
  const segment = hoursAtNext - hoursAtCurrent;
  if (segment <= 0) return 0;
  const progress = (totalHours - hoursAtCurrent) / segment;
  return Math.min(1, Math.max(0, progress));
}

/** Display scale: 1 full level = 100 EXP (so progress 0.01 = 1 EXP). */
const EXP_PER_LEVEL = 100;

/**
 * EXP gained from a session: (progress after − progress before) × 100.
 * Uses the actual level curve so early levels gain EXP faster per minute.
 */
export function expGainedFromSession(totalHoursBefore: number, sessionHours: number): number {
  if (sessionHours <= 0) return 0;
  const totalAfter = totalHoursBefore + sessionHours;
  const progressBefore = progressToNextLevel(totalHoursBefore);
  const progressAfter = progressToNextLevel(totalAfter);
  const delta = Math.max(0, progressAfter - progressBefore);
  return delta * EXP_PER_LEVEL;
}

/**
 * EXP per minute at a given total hours (for "1 min = X EXP" display).
 * Uses the actual curve: same minute gives more EXP at lower levels.
 */
export function expPerMinuteAt(totalHours: number): number {
  if (totalHours >= MAX_HOURS) return 0;
  const oneMinuteInHours = 1 / 60;
  const progressBefore = progressToNextLevel(totalHours);
  const progressAfter = progressToNextLevel(totalHours + oneMinuteInHours);
  return (progressAfter - progressBefore) * EXP_PER_LEVEL;
}
