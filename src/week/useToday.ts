import { useSyncExternalStore } from 'react';
import { formatLocalDate } from '@/shared/formatLocalDate';

/** The current day of the device, also after the application was left open overnight. */
export function useToday(): string {
  return useSyncExternalStore(subscribe, () => formatLocalDate(new Date()));
}

function subscribe(listener: () => void): () => void {
  document.addEventListener('visibilitychange', listener);

  return () => document.removeEventListener('visibilitychange', listener);
}
