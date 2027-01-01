import { type Exercise, EXERCISES } from '@/exercises/exercises';
import { getRecordedValue } from '@/history/getRecordedValue';
import type { StageResult, Workout } from '@/history/workout';
import { getMonth } from '@/shared/calendarDays';

export type MonthTotals = { workoutCount: number; dayCount: number; seconds: number };

export type ExerciseTotals = {
  exercise: Exercise;
  doneCount: number;
  /** Undefined when no done stage has a recorded count or time. */
  amount: ExerciseAmount | undefined;
};

export type ExerciseAmount =
  | { kind: 'reps'; total: number; best: number }
  | { kind: 'hold'; longestSeconds: number }
  | { kind: 'time'; seconds: number };

export function getMonthTotals(workouts: readonly Workout[], month: string): MonthTotals {
  const monthWorkouts = workouts.filter(({ date }) => getMonth(date) === month);

  return {
    workoutCount: monthWorkouts.length,
    dayCount: new Set(monthWorkouts.map(({ date }) => date)).size,
    seconds: sum(monthWorkouts.map(({ activeSeconds }) => activeSeconds)),
  };
}

/** Lists the exercises done at least once, in the order of the catalogue. */
export function getExerciseTotals(workouts: readonly Workout[]): ExerciseTotals[] {
  const doneStages = workouts.flatMap(({ stages }) => stages).filter(({ result }) => result === 'done');

  return EXERCISES.map((exercise) => {
    const stages = doneStages.filter(({ exerciseId }) => exerciseId === exercise.id);

    return { exercise, doneCount: stages.length, amount: getAmount(exercise, stages) };
  }).filter(({ doneCount }) => doneCount > 0);
}

function getAmount({ measure }: Exercise, stages: readonly StageResult[]): ExerciseAmount | undefined {
  const values = stages.map((stage) => getRecordedValue(measure, stage)).filter((value) => value !== undefined);

  if (values.length === 0) {
    return undefined;
  }

  switch (measure) {
    case 'reps':
      return { kind: 'reps', total: sum(values), best: getLargest(values) };
    case 'hold':
      return { kind: 'hold', longestSeconds: getLargest(values) };
    case 'none':
      return { kind: 'time', seconds: sum(values) };
  }
}

function sum(values: readonly number[]): number {
  return values.reduce((total, value) => total + value, 0);
}

/** `Math.max(...values)` would fail on a very long history. */
function getLargest(values: readonly number[]): number {
  return values.reduce((largest, value) => Math.max(largest, value), 0);
}
