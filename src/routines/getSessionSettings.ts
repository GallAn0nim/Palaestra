import type { Settings } from '@/settings/settings';
import type { Routine } from './routine';

/** The general settings, with the own durations of the routine in their place. */
export function getSessionSettings(settings: Settings, routine: Routine | undefined): Settings {
  return { ...settings, ...routine?.durations };
}
