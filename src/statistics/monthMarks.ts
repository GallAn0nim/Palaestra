import { EXERCISES, type Group, GROUPS } from '@/exercises/exercises';
import type { Workout } from '@/history/workout';
import { getMonth } from '@/shared/calendarDays';

export type DayMarks = { groups: readonly Group[]; workoutCount: number };

/** Returns the trained days of the month. */
export function getMonthMarks(workouts: readonly Workout[], month: string): Map<string, DayMarks> {
  const marks = new Map<string, DayMarks>();

  for (const workout of workouts.filter(({ date }) => getMonth(date) === month)) {
    const earlier = marks.get(workout.date) ?? { groups: [], workoutCount: 0 };
    const trainedGroups = getTrainedGroups(workout);

    marks.set(workout.date, {
      groups: GROUPS.filter((group) => earlier.groups.includes(group) || trainedGroups.includes(group)),
      workoutCount: earlier.workoutCount + 1,
    });
  }

  return marks;
}

function getTrainedGroups({ stages }: Workout): Group[] {
  const isDone = ({ id }: { id: string }) =>
    stages.some(({ exerciseId, result }) => exerciseId === id && result === 'done');

  return EXERCISES.filter(isDone).map(({ group }) => group);
}
