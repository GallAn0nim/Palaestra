import { afterEach, expect, test, vi } from 'vitest';
import { type ExerciseId, EXERCISES } from '@/exercises/exercises';
import { buildStages } from '@/session/buildStages';
import { type SessionEvent, sessionReducer, startSession } from '@/session/sessionReducer';
import { applyDefaults } from '@/settings/settings';
import { createWorkout } from './createWorkout';
import { parseWorkout } from './parseWorkout';

const SESSION_ID = 'a3bb189e-8bf9-4f1c-9d5a-6f0f1b2c3d4e';
const START = new Date(2027, 0, 15, 18, 0, 0).getTime();

afterEach(() => {
  vi.unstubAllEnvs();
});

/** Every action takes place 10 seconds after the previous one. Without preparation, breaks come after each stage. */
function train(ids: ExerciseId[], actions: SessionEvent['type'][], start = START) {
  const exercises = EXERCISES.filter(({ id }) => ids.includes(id));
  const session = startSession(
    SESSION_ID,
    buildStages(exercises, applyDefaults({ preparationSeconds: 0 }, false)),
    start,
  );

  return createWorkout(
    actions.reduce((state, type, index) => sessionReducer(state, { type, now: start + (index + 1) * 10_000 }), session),
  );
}

function countResults(workout: ReturnType<typeof createWorkout>) {
  const count = (expected: string) => workout?.stages.filter(({ result }) => result === expected).length;

  return { done: count('done'), skipped: count('skipped'), notReached: count('notReached') };
}

test('a session ended after 4 of 15 stages gives a partial workout', () => {
  const fourStagesWithBreaks = Array.from({ length: 8 }, () => 'complete' as const);
  const workout = train(['push', 'row', 'squat', 'hollow', 'hang'], [...fourStagesWithBreaks, 'end']);

  expect(workout).toMatchObject({ id: SESSION_ID, source: 'session', status: 'partial', activeSeconds: 90 });
  expect(countResults(workout)).toEqual({ done: 4, skipped: 0, notReached: 11 });
});

test('a session that reached its end is complete even with a skipped stage', () => {
  const fourteenStagesWithBreaks = Array.from({ length: 28 }, () => 'complete' as const);
  const workout = train(['push', 'row', 'squat', 'hollow', 'hang'], [...fourteenStagesWithBreaks, 'skip']);

  expect(workout?.status).toBe('complete');
  expect(countResults(workout)).toEqual({ done: 14, skipped: 1, notReached: 0 });
});

test('keeps the measured time of every hold', () => {
  const exercises = EXERCISES.filter(({ id }) => id === 'hollow');
  const session = startSession(SESSION_ID, buildStages(exercises, applyDefaults({}, false)), START);
  const actions = [
    { type: 'complete', second: 3 },
    { type: 'complete', second: 23 },
    { type: 'complete', second: 60 },
    { type: 'complete', second: 98.9 },
    { type: 'end', second: 100 },
  ] as const;
  const ended = actions.reduce(
    (state, { type, second }) => sessionReducer(state, { type, now: START + second * 1000 }),
    session,
  );

  expect(createWorkout(ended)?.stages).toEqual([
    { exerciseId: 'hollow', number: 1, result: 'done', seconds: 20 },
    { exerciseId: 'hollow', number: 2, result: 'done', seconds: 38 },
    { exerciseId: 'hollow', number: 3, result: 'notReached' },
  ]);
});

test('names the side of a stage', () => {
  const workout = train(['couch'], ['complete', 'complete', 'complete']);

  expect(workout?.stages).toMatchObject([
    { number: 1, side: 'left' },
    { number: 2, side: 'right' },
  ]);
});

test('belongs to the day on which it started when it ends past midnight', () => {
  const beforeMidnight = new Date(2027, 0, 15, 23, 50, 0).getTime();
  const stages = buildStages(
    EXERCISES.filter(({ id }) => id === 'push'),
    applyDefaults({ preparationSeconds: 0 }, false),
  );
  const done = sessionReducer(startSession(SESSION_ID, stages, beforeMidnight), {
    type: 'complete',
    now: beforeMidnight + 30 * 60 * 1000,
  });

  expect(createWorkout(sessionReducer(done, { type: 'end', now: beforeMidnight + 31 * 60 * 1000 }))?.date).toBe(
    '2027-01-15',
  );
});

test('stays on the same day after a change of time zone', () => {
  vi.stubEnv('TZ', 'Europe/Warsaw');
  const earlyMorningInWarsaw = new Date(2027, 0, 15, 5, 0, 0).getTime();
  const workout = train(['push'], ['complete', 'end'], earlyMorningInWarsaw);

  vi.stubEnv('TZ', 'America/New_York');
  expect(new Date(earlyMorningInWarsaw).getDate()).toBe(14);
  expect(parseWorkout(JSON.parse(JSON.stringify(workout)))?.date).toBe('2027-01-15');
});

test.each([
  { name: 'ended before any stage was finished', actions: ['end'] as const },
  {
    name: 'with every stage skipped',
    actions: ['skip', 'complete', 'skip', 'complete', 'skip'] as const,
  },
])('gives no workout from a session $name', ({ actions }) => {
  expect(train(['push'], [...actions])).toBeUndefined();
});
