import { useEffect, useRef, useState } from 'react';
import type { SessionState } from '@/session/sessionReducer';
import { createWorkout } from './createWorkout';
import { removeSnapshot } from './sessionSnapshot';
import { saveWorkout } from './workoutStore';

export type SavingProgress = 'saving' | 'saved' | 'failed' | 'nothingToSave';

/** Saves the session as soon as it is finished, and again after every later change. */
export function useWorkoutSaving(session: SessionState) {
  const [progress, setProgress] = useState<SavingProgress>('saving');
  const latestSaving = useRef(0);

  async function save(finished: SessionState) {
    latestSaving.current += 1;
    const saving = latestSaving.current;
    const result = await keepWorkout(finished);

    if (saving !== latestSaving.current) {
      return;
    }

    if (result !== 'failed') {
      removeSnapshot(finished.id);
    }

    setProgress(result);
  }

  useEffect(() => {
    if (session.status === 'finished') {
      void save(session);
    }
  }, [session]);

  function retry() {
    setProgress('saving');
    void save(session);
  }

  return { progress, retry };
}

async function keepWorkout(session: SessionState): Promise<SavingProgress> {
  const workout = createWorkout(session);

  if (workout === undefined) {
    return 'nothingToSave';
  }

  try {
    await saveWorkout(workout);

    return 'saved';
  } catch {
    return 'failed';
  }
}
