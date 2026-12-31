import { REPS_MAX } from '@/history/settings';
import type { Dictionary } from '@/i18n/pl';
import type { EntryError } from './manualEntry';
import { MANUAL_MINUTES } from './settings';

export function describeEntryError(error: EntryError, { manual: { errors } }: Dictionary): string {
  switch (error) {
    case 'minutes':
      return errors.minutes(MANUAL_MINUTES.min, MANUAL_MINUTES.max);
    case 'reps':
      return errors.reps(REPS_MAX);
    default:
      return errors[error];
  }
}
