import { useSyncExternalStore } from 'react';
import type { Routine } from './routine';
import { getRoutines, subscribeToRoutines } from './routineStore';

export function useRoutines(): readonly Routine[] {
  return useSyncExternalStore(subscribeToRoutines, getRoutines);
}
