import type { ExerciseId } from '@/exercises/exercises';
import type { SessionState } from '@/session/sessionReducer';
import { FIRST_REPS_MAX, REPS_AROUND_LAST, REPS_MAX } from './settings';
import type { Workout } from './workout';

export type RepSuggestion = {
  /** The first and the last button. */
  min: number;
  max: number;
  /** The latest known count; undefined when the exercise was never counted. */
  last?: number;
};

type AskedSet = { exerciseId: ExerciseId; number: number };

/** `history` holds the earlier workouts, without the one that `session` may already have saved. */
export function suggestReps(
  history: readonly Workout[],
  session: SessionState,
  { exerciseId, number }: AskedSet,
): RepSuggestion {
  const countedSets = [...history]
    .sort(compareNewestFirst)
    .map((workout) => workout.stages.filter((stage) => stage.exerciseId === exerciseId && stage.reps !== undefined));
  const last =
    countedSets.flat().find((set) => set.number === number)?.reps ??
    getLatestEarlierReps(session, { exerciseId, number }) ??
    countedSets.find((sets) => sets.length > 0)?.at(-1)?.reps;

  if (last === undefined) {
    return { min: 1, max: FIRST_REPS_MAX };
  }

  return { min: Math.max(1, last - REPS_AROUND_LAST), max: Math.min(REPS_MAX, last + REPS_AROUND_LAST), last };
}

/** Only sets before the asked one count, so a correction on the summary has the same buttons as during the rest. */
function getLatestEarlierReps(session: SessionState, { exerciseId, number }: AskedSet): number | undefined {
  const counts = session.finishedStages.flatMap(({ reps }, index) => {
    const stage = session.stages[index];
    const isEarlierSet = stage?.kind === 'exercise' && stage.exerciseId === exerciseId && stage.number < number;

    return isEarlierSet && reps !== undefined ? [reps] : [];
  });

  return counts.at(-1);
}

function compareNewestFirst(first: Workout, second: Workout): number {
  return getSortableStart(second).localeCompare(getSortableStart(first));
}

/** A workout added by hand has no time and counts as the earliest of its day. */
function getSortableStart({ date, startedAt = '' }: Workout): string {
  return `${date} ${startedAt}`;
}
