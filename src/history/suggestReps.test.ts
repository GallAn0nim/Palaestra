import { expect, test } from 'vitest';
import { type ExerciseId, EXERCISES } from '@/exercises/exercises';
import { buildStages } from '@/session/buildStages';
import { sessionReducer, startSession } from '@/session/sessionReducer';
import { applyDefaults } from '@/settings/settings';
import { suggestReps } from './suggestReps';
import type { Workout } from './workout';

const SESSION_ID = 'a3bb189e-8bf9-4f1c-9d5a-6f0f1b2c3d4e';

/** `reps` are the counts of the sets done so far; undefined is a set without an answer. */
function sessionWith(exerciseId: ExerciseId, reps: (number | undefined)[] = []) {
  const stages = buildStages(
    EXERCISES.filter(({ id }) => id === exerciseId),
    applyDefaults({ preparationSeconds: 0 }, false),
  );

  return reps.reduce<ReturnType<typeof startSession>>(
    (state, count) => {
      const done = sessionReducer(state, { type: 'complete', now: 0 });
      const stageIndex = done.finishedStages.length - 1;

      return sessionReducer(sessionReducer(done, { type: 'recordReps', stageIndex, reps: count }), {
        type: 'complete',
        now: 0,
      });
    },
    startSession(SESSION_ID, stages, 0),
  );
}

function workoutOf(
  date: string,
  exerciseId: ExerciseId,
  reps: (number | undefined)[],
  changes: Partial<Workout> = {},
): Workout {
  return {
    id: SESSION_ID,
    source: 'session',
    date,
    startedAt: `${date}T18:00:00.000Z`,
    activeSeconds: 600,
    status: 'complete',
    stages: reps.map((count, index) => ({ exerciseId, number: index + 1, result: 'done', reps: count })),
    ...changes,
  };
}

test('offers 1 to 15 when the exercise was never counted', () => {
  const history = [workoutOf('2027-01-10', 'push', [undefined]), workoutOf('2027-01-10', 'row', [9])];

  expect(suggestReps(history, sessionWith('push'), { exerciseId: 'push', number: 1 })).toEqual({ min: 1, max: 15 });
});

test.each([
  { last: 12, min: 8, max: 16 },
  { last: 3, min: 1, max: 7 },
  { last: 22, min: 18, max: 26 },
  { last: 98, min: 94, max: 100 },
])('offers $min to $max around the last count $last', ({ last, min, max }) => {
  const history = [workoutOf('2027-01-10', 'squat', [last])];

  expect(suggestReps(history, sessionWith('squat'), { exerciseId: 'squat', number: 1 })).toEqual({ min, max, last });
});

test('uses the count of the previous set in the first workout', () => {
  expect(suggestReps([], sessionWith('push', [12]), { exerciseId: 'push', number: 2 })).toMatchObject({ last: 12 });
});

test('uses the count of a later set when an earlier one is asked for on the summary', () => {
  const session = sessionWith('push', [undefined, 20]);

  expect(suggestReps([], session, { exerciseId: 'push', number: 1 })).toMatchObject({ min: 16, max: 24 });
});

test('does not suggest the answer of the set itself', () => {
  expect(suggestReps([], sessionWith('push', [20]), { exerciseId: 'push', number: 1 })).toEqual({ min: 1, max: 15 });
});

test('uses the same set of the previous workout before the previous set of today', () => {
  const history = [workoutOf('2027-01-10', 'push', [14, 11, 8])];

  expect(suggestReps(history, sessionWith('push', [14, 12]), { exerciseId: 'push', number: 3 })).toEqual({
    min: 4,
    max: 12,
    last: 8,
  });
});

test('looks for the same set in older workouts when the newest one has none', () => {
  const history = [workoutOf('2027-01-12', 'push', [15]), workoutOf('2027-01-10', 'push', [14, 11])];

  expect(suggestReps(history, sessionWith('push'), { exerciseId: 'push', number: 2 })).toMatchObject({ last: 11 });
});

test('uses the newest count of the exercise when the set was never counted', () => {
  const history = [workoutOf('2027-01-12', 'push', [15, 13]), workoutOf('2027-01-10', 'push', [9])];

  expect(suggestReps(history, sessionWith('push', [undefined]), { exerciseId: 'push', number: 3 })).toMatchObject({
    last: 13,
  });
});

test('uses the later of two workouts of one day', () => {
  const history = [
    workoutOf('2027-01-10', 'push', [18], { startedAt: '2027-01-10T19:00:00.000Z' }),
    workoutOf('2027-01-10', 'push', [10], { startedAt: '2027-01-10T07:00:00.000Z' }),
    workoutOf('2027-01-10', 'push', [5], { startedAt: undefined, source: 'manual' }),
  ];

  expect(suggestReps(history, sessionWith('push'), { exerciseId: 'push', number: 1 })).toMatchObject({ last: 18 });
});
