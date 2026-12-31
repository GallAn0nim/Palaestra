import type { ExerciseId } from '@/exercises/exercises';
import type { Side } from '@/session/types';

export type Workout = {
  /** A UUID, created when the session starts. */
  id: string;
  source: 'session' | 'manual';
  /** YYYY-MM-DD where the device was when the workout started. Stored, so the workout never moves to another day. */
  date: string;
  /** An ISO instant; absent for workouts added by hand. */
  startedAt?: string;
  /** Includes rests, excludes pauses. */
  activeSeconds: number;
  /** Complete when the session reached its end, even with skipped stages. */
  status: 'complete' | 'partial';
  stages: StageResult[];
};

export type StageResult = {
  exerciseId: ExerciseId;
  /** The set or the side, from 1. */
  number: number;
  side?: Side;
  result: 'done' | 'skipped' | 'notReached';
  /** Measured time; absent for stages that were not reached. */
  seconds?: number;
  reps?: number;
};
