import type { Dictionary } from '@/i18n/pl';

const SECONDS_PER_MINUTE = 60;
const SECONDS_PER_HOUR = 3600;

/** Formats a finished length of time, such as 22 min 44 s. From an hour up it leaves the seconds out. */
export function formatDuration(totalSeconds: number, texts: Dictionary): string {
  const hours = Math.floor(totalSeconds / SECONDS_PER_HOUR);
  const minutes = Math.floor((totalSeconds % SECONDS_PER_HOUR) / SECONDS_PER_MINUTE);
  const seconds = totalSeconds % SECONDS_PER_MINUTE;
  const parts: string[] = [];

  if (hours > 0) {
    parts.push(texts.length.hours(hours));
  }

  if (minutes > 0) {
    parts.push(texts.length.minutes(minutes));
  }

  if (totalSeconds === 0 || (hours === 0 && seconds > 0)) {
    parts.push(texts.length.seconds(seconds));
  }

  return parts.join(' ');
}
