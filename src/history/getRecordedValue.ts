import type { Measure } from '@/exercises/exercises';
import type { StageResult } from './workout';

/** Repetitions for exercises counted in them, otherwise seconds; undefined when it was not recorded. */
export function getRecordedValue(measure: Measure, { reps, seconds }: StageResult): number | undefined {
  return measure === 'reps' ? reps : seconds;
}
