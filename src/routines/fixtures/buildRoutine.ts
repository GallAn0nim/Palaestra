import type { Durations } from '@/settings/settings';
import type { Routine } from '../routine';

export const OWN_DURATIONS: Durations = {
  strengthRestSeconds: 60,
  transitionSeconds: 5,
  preparationSeconds: 15,
  runMinutes: 30,
  walkMinutes: 20,
};

export function buildRoutine(changes: Partial<Routine> = {}): Routine {
  return {
    id: '5b0c6f3e-2f0e-4f57-9d0c-1a2b3c4d5e6f',
    name: 'Monday',
    exerciseIds: ['push', 'squat'],
    ...changes,
  };
}
