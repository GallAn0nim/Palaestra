import { useEffect, useRef, useState } from 'react';
import type { SessionState } from '@/session/sessionReducer';
import { createWorkout } from './createWorkout';
import { removeSnapshot } from './sessionSnapshot';
import type { Workout } from './workout';
import { saveWorkout } from './workoutStore';

export type SavingProgress = { state: 'saving' | 'saved' | 'nothingToSave' } | { state: 'failed'; workout: Workout };

/** Saves the session as soon as it is finished, and again after every later change. */
export function useWorkoutSaving(session: SessionState) {
  const [latestResult, setLatestResult] = useState<{ session: SessionState; progress: SavingProgress }>();
  const progress: SavingProgress = latestResult?.session === session ? latestResult.progress : { state: 'saving' };
  const latestSaving = useRef(0);

  async function save(finished: SessionState) {
    latestSaving.current += 1;
    const saving = latestSaving.current;
    const result = await keepWorkout(finished);

    if (saving !== latestSaving.current) {
      return;
    }

    if (result.state !== 'failed') {
      removeSnapshot(finished.id);
    }

    setLatestResult({ session: finished, progress: result });
  }

  useEffect(() => {
    if (session.status === 'finished') {
      void save(session);
    }
  }, [session]);

  function retry() {
    setLatestResult(undefined);
    void save(session);
  }

  return { progress, retry };
}

async function keepWorkout(session: SessionState): Promise<SavingProgress> {
  const workout = createWorkout(session);

  if (workout === undefined) {
    return { state: 'nothingToSave' };
  }

  try {
    await saveWorkout(workout);

    return { state: 'saved' };
  } catch {
    return { state: 'failed', workout };
  }
}
