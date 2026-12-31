import { type ExerciseId, EXERCISES } from '@/exercises/exercises';

/** Time in one place: how much has passed, when that was measured, and whether it still goes on. */
export type MotionClock = { elapsedMilliseconds: number; measuredAt: number; isRunning: boolean };

const MILLISECONDS_PER_SECOND = 1000;
const REPETITION_SECONDS = 4;

/** Guided repetitions take their time from the catalogue, so that a cycle lasts exactly one repetition. */
const FREE_CYCLE_SECONDS: Partial<Record<ExerciseId, number>> = {
  push: REPETITION_SECONDS,
  row: REPETITION_SECONDS,
  squat: REPETITION_SECONDS,
  run: 0.8,
  walk: 1.2,
};

/** Returns undefined for a hold, which has no cycle. */
export function getCycleSeconds(id: ExerciseId): number | undefined {
  const exercise = EXERCISES.find((candidate) => candidate.id === id);

  return exercise?.mode === 'guidedReps' ? exercise.secondsPerRep : FREE_CYCLE_SECONDS[id];
}

export function getPhase(clock: MotionClock, now: number, cycleSeconds: number): number {
  const sinceMeasured = clock.isRunning ? Math.max(0, now - clock.measuredAt) : 0;
  const cycles = (clock.elapsedMilliseconds + sinceMeasured) / (cycleSeconds * MILLISECONDS_PER_SECOND);

  return cycles - Math.floor(cycles);
}
