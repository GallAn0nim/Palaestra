import { type Exercise, EXERCISES } from '@/exercises/exercises';
import type { StageResult, Workout } from '@/history/workout';

export type ExerciseSummary = { exercise: Exercise; doneStages: StageResult[]; skippedCount: number };

/** Lists the exercises of a workout, without those that were not reached. */
export function summarizeExercises({ stages }: Workout): ExerciseSummary[] {
  return EXERCISES.map((exercise) => {
    const exerciseStages = stages.filter(({ exerciseId }) => exerciseId === exercise.id);

    return {
      exercise,
      doneStages: exerciseStages.filter(({ result }) => result === 'done'),
      skippedCount: exerciseStages.filter(({ result }) => result === 'skipped').length,
    };
  }).filter(({ doneStages, skippedCount }) => doneStages.length + skippedCount > 0);
}
