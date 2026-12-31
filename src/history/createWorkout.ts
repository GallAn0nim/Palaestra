import type { FinishedStage, SessionState } from '@/session/sessionReducer';
import type { ExerciseStage } from '@/session/types';
import type { StageResult, Workout } from './workout';

const MILLISECONDS_PER_SECOND = 1000;

/** Returns undefined when no stage was done, because such a workout is never saved. */
export function createWorkout(session: SessionState): Workout | undefined {
  const stages = session.stages.flatMap((stage, index) =>
    stage.kind === 'exercise' ? [createStageResult(stage, session.finishedStages[index])] : [],
  );

  if (!stages.some(({ result }) => result === 'done')) {
    return undefined;
  }

  return {
    id: session.id,
    source: 'session',
    date: session.date,
    startedAt: new Date(session.startedAt).toISOString(),
    activeSeconds: toSeconds(session.finishedMilliseconds),
    status: session.finishedStages.length === session.stages.length ? 'complete' : 'partial',
    stages,
  };
}

function createStageResult(stage: ExerciseStage, finished: FinishedStage | undefined): StageResult {
  const { exerciseId, number, side } = stage;

  return {
    exerciseId,
    number,
    ...(side !== undefined && { side }),
    ...(finished === undefined
      ? { result: 'notReached' }
      : { result: finished.outcome, seconds: toSeconds(finished.milliseconds) }),
    ...(finished?.reps !== undefined && { reps: finished.reps }),
  };
}

function toSeconds(milliseconds: number): number {
  return Math.floor(milliseconds / MILLISECONDS_PER_SECOND);
}
