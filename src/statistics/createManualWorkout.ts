import type { StageResult, Workout } from '@/history/workout';
import { buildStages, isExerciseStage } from '@/session/buildStages';
import type { ExerciseStage } from '@/session/types';
import { applyDefaults } from '@/settings/settings';
import { getRepsField, type ManualDetails } from './manualEntry';

const SECONDS_PER_MINUTE = 60;

/** Every chosen exercise counts as done with all its sets and sides. */
export function createManualWorkout(id: string, { day, minutes, exercises, reps }: ManualDetails): Workout {
  const activeSeconds = minutes * SECONDS_PER_MINUTE;
  // Only the sets and sides are taken from these stages, so their durations do not matter.
  const stages = buildStages(exercises, applyDefaults({}, false)).filter(isExerciseStage);
  // With more exercises, how the time was split is unknown and is not invented.
  const isSingleCardio = exercises.length === 1 && exercises[0]?.group === 'cardio';

  function createStageResult({ exerciseId, number, side }: ExerciseStage): StageResult {
    const count = reps.get(getRepsField(exerciseId, number));

    return {
      exerciseId,
      number,
      ...(side !== undefined && { side }),
      result: 'done',
      ...(isSingleCardio && { seconds: activeSeconds }),
      ...(count !== undefined && { reps: count }),
    };
  }

  return { id, source: 'manual', date: day, activeSeconds, status: 'complete', stages: stages.map(createStageResult) };
}
