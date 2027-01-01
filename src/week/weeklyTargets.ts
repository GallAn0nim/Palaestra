import { countsTowardTarget, EXERCISES, type Group, GROUPS } from '@/exercises/exercises';
import type { Workout } from '@/history/workout';
import { addWeeks, getMonday } from '@/shared/calendarDays';
import { WEEKLY_TARGET_DAYS } from './settings';

/** On how many days each group was trained in a way that counts towards its target. */
export type WeekProgress = Record<Group, number>;

/** In weeks that reached all targets. */
export type Streaks = { current: number; longest: number };

export function getWeekProgress(workouts: readonly Workout[], today: string): WeekProgress {
  const monday = getMonday(today);

  return countTrainedDays(workouts.filter(({ date }) => getMonday(date) === monday));
}

/** The current week adds to the streak once it reaches the targets, and does not break it before it ends. */
export function getStreaks(workouts: readonly Workout[], today: string): Streaks {
  const currentMonday = getMonday(today);
  const mondays = getMondaysOnTarget(workouts).filter((monday) => monday <= currentMonday);
  const streaks = new Map<string, number>();

  for (const monday of mondays) {
    streaks.set(monday, (streaks.get(addWeeks(monday, -1)) ?? 0) + 1);
  }

  return {
    current: streaks.get(currentMonday) ?? streaks.get(addWeeks(currentMonday, -1)) ?? 0,
    longest: Math.max(0, ...streaks.values()),
  };
}

export function isTargetReached(progress: WeekProgress, group: Group): boolean {
  return getMissingDays(progress, group) === 0;
}

/** How many more days the group needs to reach its target. */
export function getMissingDays(progress: WeekProgress, group: Group): number {
  return Math.max(0, WEEKLY_TARGET_DAYS[group] - progress[group]);
}

/** A day counts once, so a group trained on it cannot get closer to its target on the same day. */
export function isTrainedOn(workouts: readonly Workout[], group: Group, day: string): boolean {
  return countTrainedDays(workouts.filter(({ date }) => date === day))[group] > 0;
}

/** Returns the Mondays from the oldest. */
function getMondaysOnTarget(workouts: readonly Workout[]): string[] {
  const weeks = new Map<string, Workout[]>();

  for (const workout of workouts) {
    const monday = getMonday(workout.date);
    weeks.set(monday, [...(weeks.get(monday) ?? []), workout]);
  }

  return [...weeks]
    .filter(([, weekWorkouts]) => {
      const progress = countTrainedDays(weekWorkouts);

      return GROUPS.every((group) => isTargetReached(progress, group));
    })
    .map(([monday]) => monday)
    .sort();
}

function countTrainedDays(workouts: readonly Workout[]): WeekProgress {
  return {
    strength: countDaysOfGroup(workouts, 'strength'),
    mobility: countDaysOfGroup(workouts, 'mobility'),
    cardio: countDaysOfGroup(workouts, 'cardio'),
  };
}

function countDaysOfGroup(workouts: readonly Workout[], group: Group): number {
  const countedIds = EXERCISES.filter((exercise) => exercise.group === group && countsTowardTarget(exercise.id)).map(
    ({ id }) => id,
  );
  const days = workouts
    .filter(({ stages }) =>
      stages.some(({ exerciseId, result }) => result === 'done' && countedIds.includes(exerciseId)),
    )
    .map(({ date }) => date);

  return new Set(days).size;
}
