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

export type Exercise = { id: ExerciseId; group: Group } & (
  | { mode: 'openSets'; sets: number }
  | { mode: 'guidedReps'; reps: number; secondsPerRep: number; hasSides: boolean }
  | { mode: 'timed'; seconds: number; hasSides: boolean }
  | { mode: 'timedBySetting'; setting: 'runMinutes' | 'walkMinutes' }
);

export const GROUPS: readonly Group[] = ['strength', 'mobility', 'cardio'];

export const EXERCISES: readonly Exercise[] = [
  { id: 'push', group: 'strength', mode: 'openSets', sets: 3 },
  { id: 'row', group: 'strength', mode: 'openSets', sets: 3 },
  { id: 'squat', group: 'strength', mode: 'openSets', sets: 3 },
  { id: 'hollow', group: 'strength', mode: 'openSets', sets: 3 },
  { id: 'hang', group: 'strength', mode: 'openSets', sets: 3 },
  { id: 'cat', group: 'mobility', mode: 'guidedReps', reps: 8, secondsPerRep: 6, hasSides: false },
  { id: 'thread', group: 'mobility', mode: 'guidedReps', reps: 6, secondsPerRep: 5, hasSides: true },
  { id: 'dog', group: 'mobility', mode: 'timed', seconds: 50, hasSides: false },
  { id: 'couch', group: 'mobility', mode: 'timed', seconds: 50, hasSides: true },
  { id: 'deep', group: 'mobility', mode: 'timed', seconds: 50, hasSides: false },
  { id: 'horse', group: 'mobility', mode: 'timed', seconds: 45, hasSides: false },
  { id: 'ninety', group: 'mobility', mode: 'timed', seconds: 35, hasSides: true },
  { id: 'run', group: 'cardio', mode: 'timedBySetting', setting: 'runMinutes' },
  { id: 'walk', group: 'cardio', mode: 'timedBySetting', setting: 'walkMinutes' },
];
