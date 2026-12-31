import { useEffect, useState } from 'react';
import type { Workout } from './workout';
import { getAllWorkouts, subscribeToWorkouts } from './workoutStore';

export type WorkoutHistory =
  { state: 'loading' } | { state: 'failed'; retry: () => void } | { state: 'ready'; workouts: Workout[] };

/** Reads the history and reads it again after every change. */
export function useWorkouts(): WorkoutHistory {
  const [history, setHistory] = useState<WorkoutHistory>({ state: 'loading' });

  useEffect(() => {
    let latestReading = 0;

    async function read() {
      latestReading += 1;
      const reading = latestReading;
      const result = await readHistory(retry);

      if (reading === latestReading) {
        setHistory((current) => (result.state === 'failed' && current.state === 'ready' ? current : result));
      }
    }

    function retry() {
      setHistory({ state: 'loading' });
      void read();
    }

    void read();
    const unsubscribe = subscribeToWorkouts(() => void read());

    return () => {
      latestReading += 1;
      unsubscribe();
    };
  }, []);

  return history;
}

async function readHistory(retry: () => void): Promise<WorkoutHistory> {
  try {
    return { state: 'ready', workouts: await getAllWorkouts() };
  } catch {
    return { state: 'failed', retry };
  }
}
