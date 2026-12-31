import type { Workout } from './workout';

/** Orders workouts from the oldest. One added by hand has no time and counts as the earliest of its day. */
export function compareByStart(first: Workout, second: Workout): number {
  return getSortableStart(first).localeCompare(getSortableStart(second));
}

function getSortableStart({ date, startedAt = '' }: Workout): string {
  return `${date} ${startedAt}`;
}
