import { type Exercise, EXERCISES } from '@/exercises/exercises';
import { compareByStart } from '@/history/compareByStart';
import { getRecordedValue } from '@/history/getRecordedValue';
import type { Workout } from '@/history/workout';

/** The best set or the longest hold of one workout. */
export type ProgressPoint = { workoutId: string; date: string; value: number };

export const EXERCISES_WITH_PROGRESS = EXERCISES.filter(({ measure }) => measure !== 'none');

/** Returns one point for each workout with a recorded value, from the oldest. */
export function getProgress(workouts: readonly Workout[], { id, measure }: Exercise): ProgressPoint[] {
  return [...workouts].sort(compareByStart).flatMap(({ id: workoutId, date, stages }) => {
    const values = stages
      .filter(({ exerciseId, result }) => exerciseId === id && result === 'done')
      .map((stage) => getRecordedValue(measure, stage))
      .filter((value) => value !== undefined);

    return values.length === 0 ? [] : [{ workoutId, date, value: Math.max(...values) }];
  });
}
