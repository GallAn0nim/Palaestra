export type Group = 'strength' | 'mobility' | 'cardio';

/** Saved workouts refer to these ids, so an id never changes. */
export type ExerciseId =
  | 'push'
  | 'row'
  | 'squat'
  | 'hollow'
  | 'hang'
  | 'cat'
  | 'thread'
  | 'dog'
  | 'couch'
  | 'deep'
  | 'horse'
  | 'ninety'
  | 'run'
  | 'walk';

/** What a stage of the exercise is worth remembering for: repetitions, the time of the hold, or neither. */
export type Measure = 'reps' | 'hold' | 'none';

export type Exercise = { id: ExerciseId; group: Group; measure: Measure } & (
  | { mode: 'openSets'; sets: number }
  | { mode: 'guidedReps'; reps: number; secondsPerRep: number; hasSides: boolean }
  | { mode: 'timed'; seconds: number; hasSides: boolean }
  | { mode: 'timedBySetting'; setting: 'runMinutes' | 'walkMinutes' }
);

export const GROUPS: readonly Group[] = ['strength', 'mobility', 'cardio'];

export const EXERCISES: readonly Exercise[] = [
  { id: 'push', group: 'strength', measure: 'reps', mode: 'openSets', sets: 3 },
  { id: 'row', group: 'strength', measure: 'reps', mode: 'openSets', sets: 3 },
  { id: 'squat', group: 'strength', measure: 'reps', mode: 'openSets', sets: 3 },
  { id: 'hollow', group: 'strength', measure: 'hold', mode: 'openSets', sets: 3 },
  { id: 'hang', group: 'strength', measure: 'hold', mode: 'openSets', sets: 3 },
  { id: 'cat', group: 'mobility', measure: 'none', mode: 'guidedReps', reps: 8, secondsPerRep: 6, hasSides: false },
  { id: 'thread', group: 'mobility', measure: 'none', mode: 'guidedReps', reps: 6, secondsPerRep: 5, hasSides: true },
  { id: 'dog', group: 'mobility', measure: 'none', mode: 'timed', seconds: 50, hasSides: false },
  { id: 'couch', group: 'mobility', measure: 'none', mode: 'timed', seconds: 50, hasSides: true },
  { id: 'deep', group: 'mobility', measure: 'none', mode: 'timed', seconds: 50, hasSides: false },
  { id: 'horse', group: 'mobility', measure: 'none', mode: 'timed', seconds: 45, hasSides: false },
  { id: 'ninety', group: 'mobility', measure: 'none', mode: 'timed', seconds: 35, hasSides: true },
  { id: 'run', group: 'cardio', measure: 'none', mode: 'timedBySetting', setting: 'runMinutes' },
  { id: 'walk', group: 'cardio', measure: 'none', mode: 'timedBySetting', setting: 'walkMinutes' },
];

export function isExerciseId(value: unknown): value is ExerciseId {
  return EXERCISES.some(({ id }) => id === value);
}

export function isCountedInReps(exerciseId: ExerciseId): boolean {
  return EXERCISES.some(({ id, measure }) => id === exerciseId && measure === 'reps');
}

/** Walks are an addition to the weekly plan, so they do not replace the run. */
export function countsTowardTarget(exerciseId: ExerciseId): boolean {
  return exerciseId !== 'walk';
}
