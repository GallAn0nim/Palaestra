import type { Exercise } from '@/exercises/exercises';
import type { Settings } from '@/settings/settings';
import type { ExerciseStage, Side, Stage } from './types';

type SessionDurations = Pick<
  Settings,
  'strengthRestSeconds' | 'transitionSeconds' | 'preparationSeconds' | 'runMinutes' | 'walkMinutes'
>;

const SIDES: readonly Side[] = ['left', 'right'];
const SECONDS_PER_MINUTE = 60;

export function buildStages(exercises: readonly Exercise[], durations: SessionDurations): Stage[] {
  const stages: Stage[] = [];
  let previous: Exercise | undefined;

  for (const exercise of exercises) {
    for (const next of buildExerciseStages(exercise, durations)) {
      if (previous === undefined) {
        stages.push({ kind: 'preparation', seconds: durations.preparationSeconds, next });
      } else {
        const seconds = previous.group === 'strength' ? durations.strengthRestSeconds : durations.transitionSeconds;
        stages.push({ kind: 'break', seconds, next, isSideChange: next.side === 'right' });
      }

      stages.push(next);
      previous = exercise;
    }
  }

  return stages.filter((stage) => stage.kind === 'exercise' || stage.seconds > 0);
}

/** `hasOpenSets` tells that the time of sets ended by hand comes on top of `minutes`. */
export function estimateTime(stages: readonly Stage[]): { minutes: number; hasOpenSets: boolean } {
  const plannedSeconds = stages.map(getPlannedSeconds);
  const totalSeconds = plannedSeconds.reduce<number>((sum, seconds) => sum + (seconds ?? 0), 0);

  return {
    minutes: Math.ceil(totalSeconds / SECONDS_PER_MINUTE),
    hasOpenSets: plannedSeconds.includes(undefined),
  };
}

/** Returns undefined for a stage that the person ends by hand. */
export function getPlannedSeconds(stage: Stage): number | undefined {
  if (stage.kind !== 'exercise') {
    return stage.seconds;
  }

  return stage.timing.mode === 'open' ? undefined : stage.timing.seconds;
}

export function isExerciseStage(stage: Stage): stage is ExerciseStage {
  return stage.kind === 'exercise';
}

function buildExerciseStages(exercise: Exercise, durations: SessionDurations): ExerciseStage[] {
  const stage = { kind: 'exercise', exerciseId: exercise.id } as const;

  switch (exercise.mode) {
    case 'openSets':
      return Array.from({ length: exercise.sets }, (_, index) => ({
        ...stage,
        number: index + 1,
        total: exercise.sets,
        timing: { mode: 'open' },
      }));
    case 'timedBySetting': {
      const seconds = durations[exercise.setting] * SECONDS_PER_MINUTE;

      return [{ ...stage, number: 1, total: 1, timing: { mode: 'timed', seconds } }];
    }
    case 'timed':
      return forEachSide({ ...stage, timing: { mode: 'timed', seconds: exercise.seconds } }, exercise.hasSides);
    case 'guidedReps': {
      const { reps, secondsPerRep, hasSides } = exercise;

      return forEachSide(
        { ...stage, timing: { mode: 'guidedReps', seconds: reps * secondsPerRep, reps, secondsPerRep } },
        hasSides,
      );
    }
  }
}

function forEachSide(stage: Omit<ExerciseStage, 'number' | 'total' | 'side'>, hasSides: boolean): ExerciseStage[] {
  if (!hasSides) {
    return [{ ...stage, number: 1, total: 1 }];
  }

  return SIDES.map((side, index) => ({ ...stage, side, number: index + 1, total: SIDES.length }));
}
