import type { ExerciseId } from '@/exercises/exercises';

export type Side = 'left' | 'right';

/** How a stage ends: by hand, after a time, or after the last guided repetition. */
type Timing =
  | { mode: 'open' }
  | { mode: 'timed'; seconds: number }
  | { mode: 'guidedReps'; seconds: number; reps: number; secondsPerRep: number };

export type ExerciseStage = {
  kind: 'exercise';
  exerciseId: ExerciseId;
  number: number;
  total: number;
  side?: Side;
  timing: Timing;
};

type PreparationStage = { kind: 'preparation'; seconds: number; next: ExerciseStage };
type BreakStage = { kind: 'break'; seconds: number; next: ExerciseStage; isSideChange: boolean };

export type Stage = PreparationStage | ExerciseStage | BreakStage;
