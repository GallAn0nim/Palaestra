import { type Group, GROUPS } from '@/exercises/exercises';
import type { Workout } from '@/history/workout';
import { getMissingDays, getWeekProgress, isTargetReached, isTrainedOn } from './weeklyTargets';

export type Suggestion = { state: 'suggested'; group: Group } | { state: 'doneToday' } | { state: 'weekComplete' };

/** Suggests the group with the most missing days; with equal numbers, the first one of the catalogue. */
export function suggestGroup(workouts: readonly Workout[], today: string): Suggestion {
  const progress = getWeekProgress(workouts, today);
  const missingGroups = GROUPS.filter((group) => !isTargetReached(progress, group));

  if (missingGroups.length === 0) {
    return { state: 'weekComplete' };
  }

  const [group] = missingGroups
    .filter((missing) => !isTrainedOn(workouts, missing, today))
    .sort((first, second) => getMissingDays(progress, second) - getMissingDays(progress, first));

  return group === undefined ? { state: 'doneToday' } : { state: 'suggested', group };
}
