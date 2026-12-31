import type { Exercise } from '@/exercises/exercises';
import type { StageResult } from '@/history/workout';
import type { Dictionary } from '@/i18n/pl';
import { formatClock } from '@/session/formatClock';

const NOT_RECORDED = '–';

/** Names what the stages of the exercise are: sets, sides, or just times it was done. */
export function describeStageCount(exercise: Exercise, count: number, texts: Dictionary): string {
  if (exercise.mode === 'openSets') {
    return texts.length.sets(count);
  }

  const hasSides = exercise.mode !== 'timedBySetting' && exercise.hasSides;

  return hasSides ? texts.session.sideCount(count) : texts.length.times(count);
}

/** Lists repetitions, hold times or the time of a run, such as 14 / 11 / 8. Undefined when nothing was recorded. */
export function describeStageValues(
  exercise: Exercise,
  stages: readonly StageResult[],
  texts: Dictionary,
): string | undefined {
  const values = stages.map((stage) => describeValue(exercise, stage, texts));

  return values.some((value) => value !== undefined)
    ? values.map((value) => value ?? NOT_RECORDED).join(' / ')
    : undefined;
}

function describeValue(exercise: Exercise, { reps, seconds }: StageResult, texts: Dictionary): string | undefined {
  if (exercise.measure === 'reps') {
    return reps === undefined ? undefined : String(reps);
  }

  if (seconds === undefined) {
    return undefined;
  }

  if (exercise.group === 'cardio') {
    return formatClock(seconds);
  }

  return exercise.measure === 'hold' ? texts.length.seconds(seconds) : undefined;
}
