import { type Exercise, EXERCISES } from '@/exercises/exercises';
import { compareByStart } from '@/history/compareByStart';
import { getRecordedValue } from '@/history/getRecordedValue';
import type { Workout } from '@/history/workout';

export type ExerciseComparison = {
  exercise: Exercise;
  /** Repetitions or seconds more than the last time; undefined when there is nothing to compare with. */
  difference: number | undefined;
  /** The best set or the longest hold, when no earlier workout has one as good. */
  record: number | undefined;
};

/** Values by the number of the set. */
type SetValues = ReadonlyMap<number, number>;

/** Lists the exercises that have a comparison or a record, in the order of the catalogue. */
export function compareResults(workout: Workout, history: readonly Workout[]): ExerciseComparison[] {
  const earlierFromLatest = history
    .filter((other) => compareByStart(other, workout) < 0)
    .sort((first, second) => compareByStart(second, first));

  return EXERCISES.filter(({ measure }) => measure !== 'none')
    .map((exercise) => {
      const current = getSetValues(workout, exercise);
      const earlier = earlierFromLatest.map((other) => getSetValues(other, exercise));

      return { exercise, difference: getDifference(current, earlier), record: getRecord(current, earlier) };
    })
    .filter(({ difference, record }) => difference !== undefined || record !== undefined);
}

function getSetValues({ stages }: Workout, { id, measure }: Exercise): SetValues {
  const values = new Map<number, number>();

  for (const stage of stages) {
    const value = getRecordedValue(measure, stage);

    if (stage.exerciseId === id && stage.result === 'done' && value !== undefined) {
      values.set(stage.number, value);
    }
  }

  return values;
}

/** Only sets recorded in both workouts count, so a set without a count does not look like a drop. */
function getDifference(current: SetValues, earlierFromLatest: readonly SetValues[]): number | undefined {
  const last = earlierFromLatest.find((values) => [...values.keys()].some((number) => current.has(number)));

  if (last === undefined) {
    return undefined;
  }

  return [...current].reduce((sum, [number, value]) => sum + value - (last.get(number) ?? value), 0);
}

function getRecord(current: SetValues, earlier: readonly SetValues[]): number | undefined {
  const best = getBest([current]);
  const earlierBest = getBest(earlier);

  return best !== undefined && earlierBest !== undefined && best > earlierBest ? best : undefined;
}

function getBest(workouts: readonly SetValues[]): number | undefined {
  return workouts
    .flatMap((values) => [...values.values()])
    .reduce<number | undefined>((best, value) => Math.max(best ?? value, value), undefined);
}
