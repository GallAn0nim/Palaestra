import type { StageResult, Workout } from '@/history/workout';

/** Builds a finished workout for tests; every call gives another id. */
export function buildWorkout(date: string, stages: StageResult[], changes: Partial<Workout> = {}): Workout {
  return {
    id: crypto.randomUUID(),
    source: 'session',
    date,
    startedAt: `${date}T08:00:00.000Z`,
    activeSeconds: 600,
    status: 'complete',
    stages,
    ...changes,
  };
}

export function buildDoneStage(
  exerciseId: StageResult['exerciseId'],
  changes: Omit<Partial<StageResult>, 'exerciseId'> = {},
): StageResult {
  return { exerciseId, number: 1, result: 'done', ...changes };
}

export function buildPushUps(date: string, counts: readonly (number | undefined)[]): Workout {
  return buildWorkout(
    date,
    counts.map((reps, index) => buildDoneStage('push', { number: index + 1, ...(reps !== undefined && { reps }) })),
  );
}
