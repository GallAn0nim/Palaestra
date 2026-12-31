const SECONDS_PER_MINUTE = 60;
const MINUTES_PER_HOUR = 60;

/** Formats whole seconds as 01:05, or 1:01:05 from an hour up. */
export function formatClock(totalSeconds: number): string {
  const totalMinutes = Math.floor(totalSeconds / SECONDS_PER_MINUTE);
  const hours = Math.floor(totalMinutes / MINUTES_PER_HOUR);
  const minutes = String(totalMinutes % MINUTES_PER_HOUR).padStart(2, '0');
  const seconds = String(totalSeconds % SECONDS_PER_MINUTE).padStart(2, '0');

  return hours > 0 ? `${hours}:${minutes}:${seconds}` : `${minutes}:${seconds}`;
}
