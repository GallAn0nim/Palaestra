import type { Dictionary } from '@/i18n/pl';

const SECONDS_PER_MINUTE = 60;
const MINUTES_PER_HOUR = 60;

/** Formats a long time in full minutes, such as 5 h 30 min. */
export function formatHours(totalSeconds: number, texts: Dictionary): string {
  const totalMinutes = Math.floor(totalSeconds / SECONDS_PER_MINUTE);
  const hours = Math.floor(totalMinutes / MINUTES_PER_HOUR);
  const minutes = totalMinutes % MINUTES_PER_HOUR;

  if (hours === 0) {
    return texts.length.minutes(minutes);
  }

  return minutes === 0 ? texts.length.hours(hours) : `${texts.length.hours(hours)} ${texts.length.minutes(minutes)}`;
}
