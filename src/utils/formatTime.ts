/**
 * Format total time in hours (decimal) to a string with exact seconds.
 * e.g. 0.025 (1.5 min) -> "1m 30s", 1.5 -> "1h 30m 0s"
 */
export function formatTotalTimeToSecond(totalHours: number): string {
  const totalSeconds = Math.floor(totalHours * 3600);
  if (totalSeconds < 60) {
    return `${totalSeconds}s`;
  }
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  const parts: string[] = [];
  if (h > 0) parts.push(`${h}h`);
  if (m > 0) parts.push(`${m}m`);
  if (s > 0 || parts.length === 0) parts.push(`${s}s`);
  return parts.join(' ');
}

/** Format seconds as MM:SS for countdown display (e.g. 90 → "1:30"). */
export function formatCountdown(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${sec.toString().padStart(2, '0')}`;
}
