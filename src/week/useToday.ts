import { useSyncExternalStore } from 'react';
import { formatLocalDate } from '@/shared/formatLocalDate';
import { DAY_CHECK_MILLISECONDS } from './settings';

/** The current day of the device, also after the application was left open overnight. */
export function useToday(): string {
  return useSyncExternalStore(subscribe, () => formatLocalDate(new Date()));
}

function subscribe(listener: () => void): () => void {
  const interval = setInterval(listener, DAY_CHECK_MILLISECONDS);
  // A hidden page may not check at all, so the day is checked as soon as the person is back.
  document.addEventListener('visibilitychange', listener);

  return () => {
    clearInterval(interval);
    document.removeEventListener('visibilitychange', listener);
  };
}
