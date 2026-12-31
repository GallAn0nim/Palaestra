import { expect, test } from 'vitest';
import { type ExerciseId, EXERCISES } from '@/exercises/exercises';
import { applyDefaults } from '@/settings/settings';
import { buildStages } from './buildStages';
import {
  getCurrentRepetition,
  getCurrentStage,
  getElapsedSeconds,
  type SessionEvent,
  sessionReducer,
  type SessionState,
  startSession,
  summarize,
} from './sessionReducer';

const START = Date.UTC(2027, 0, 15, 18, 0, 0);

function start(ids: ExerciseId[], changes: Parameters<typeof applyDefaults>[0] = {}) {
  const settings = applyDefaults({ preparationSeconds: 0, ...changes }, false);

  return startSession(
    buildStages(
      EXERCISES.filter(({ id }) => ids.includes(id)),
      settings,
    ),
    START,
  );
}

/** Plays events given as [second of the session's clock, type]. */
function play(state: SessionState, ...events: [number, SessionEvent['type']][]) {
  return events.reduce(
    (current, [second, type]) => sessionReducer(current, { type, now: START + second * 1000 }),
    state,
  );
}

test('counts a strength set as done when the person ends it, and starts the rest', () => {
  const state = play(start(['squat']), [40, 'complete']);

  expect(state.outcomes).toEqual(['done']);
  expect(getCurrentStage(state)).toMatchObject({ kind: 'break', seconds: 90, next: { number: 2 } });
});

test('never ends a strength set by itself', () => {
  const state = play(start(['squat']), [3600, 'tick']);

  expect(state.outcomes).toEqual([]);
  expect(getElapsedSeconds(state)).toBe(3600);
});

test('ends a timed hold by itself', () => {
  const state = play(start(['dog', 'deep']), [49, 'tick'], [50, 'tick']);

  expect(state.outcomes).toEqual(['done']);
  expect(getCurrentStage(state)).toMatchObject({ kind: 'break', seconds: 8 });
  expect(state.status).toBe('running');
});

test('ends guided repetitions after the last one', () => {
  expect(play(start(['cat']), [47.9, 'tick']).status).toBe('running');
  expect(play(start(['cat']), [48, 'tick']).status).toBe('finished');
});

test('counts guided repetitions from 1', () => {
  expect(getCurrentRepetition(start(['cat']))).toEqual({ number: 1, total: 8 });
  expect(getCurrentRepetition(play(start(['cat']), [13, 'tick']))).toEqual({ number: 3, total: 8 });
  expect(getCurrentRepetition(play(start(['cat']), [47.9, 'tick']))).toEqual({ number: 8, total: 8 });
  expect(getCurrentRepetition(start(['dog']))).toBeUndefined();
});

test('starts the next exercise at once when a break is skipped', () => {
  const state = play(start(['squat']), [40, 'complete'], [45, 'complete']);

  expect(getCurrentStage(state)).toMatchObject({ kind: 'exercise', number: 2 });
  expect(getElapsedSeconds(state)).toBe(0);
});

test('counts a skipped stage separately', () => {
  const state = play(
    start(['row']),
    [30, 'complete'],
    [31, 'complete'],
    [32, 'skip'],
    [33, 'complete'],
    [60, 'complete'],
  );

  expect(summarize(state)).toMatchObject({ doneCount: 2, skippedCount: 1, totalCount: 3, wasEndedEarly: false });
});

test('stands still while paused and goes on from the same second', () => {
  const paused = play(start(['dog']), [20, 'pause'], [140, 'tick']);
  expect(getElapsedSeconds(paused)).toBe(20);

  const resumed = play(paused, [140, 'resume'], [141, 'tick']);
  expect(getElapsedSeconds(resumed)).toBe(21);
});

test('cannot end or skip a stage while paused', () => {
  const paused = play(start(['dog']), [20, 'pause']);

  expect(play(paused, [21, 'complete'])).toBe(paused);
  expect(play(paused, [21, 'skip'])).toBe(paused);
});

test('follows real time while the phone is locked', () => {
  const state = play(start(['squat']), [10, 'complete'], [40, 'tick'], [60, 'tick']);

  expect(getElapsedSeconds(state)).toBe(50);
  expect(state.status).toBe('running');
});

test('moves on normally when a countdown ended up to 5 seconds ago', () => {
  const state = play(start(['dog', 'deep']), [55, 'tick']);

  expect(state).toMatchObject({ status: 'running', outcomes: ['done'], finishedMilliseconds: 50_000 });
  expect(getElapsedSeconds(state)).toBe(0);
});

test('waits, paused, at the next stage when a countdown ended more than 5 seconds ago', () => {
  const state = play(start(['run', 'walk']), [25 * 60 + 10 * 60, 'tick']);

  expect(state).toMatchObject({ status: 'paused', outcomes: ['done'], finishedMilliseconds: 25 * 60 * 1000 });
  expect(getElapsedSeconds(state)).toBe(0);
});

test('finishes when the last countdown ended while the phone was locked', () => {
  const state = play(start(['run']), [3600, 'tick']);

  expect(state.status).toBe('finished');
  expect(summarize(state)).toEqual({
    seconds: 25 * 60,
    doneCount: 1,
    skippedCount: 0,
    totalCount: 1,
    wasEndedEarly: false,
  });
});

test.each(['complete', 'skip'] as const)('does not use "%s" on the stage after a missed countdown', (type) => {
  const state = play(start(['dog', 'deep']), [51, type]);

  expect(state.outcomes).toEqual(['done']);
});

test('can be paused in the same moment in which a countdown ends', () => {
  const state = play(start(['dog', 'deep']), [51, 'pause']);

  expect(state).toMatchObject({ status: 'paused', outcomes: ['done'] });
});

test('ends early with the stages done so far', () => {
  const state = play(start(['push']), [30, 'complete'], [40, 'pause'], [100, 'end']);

  expect(summarize(state)).toEqual({
    seconds: 40,
    doneCount: 1,
    skippedCount: 0,
    totalCount: 3,
    wasEndedEarly: true,
  });
});

test('includes breaks but not pauses in the time of a full session', () => {
  const state = play(start(['couch']), [10, 'pause'], [110, 'resume'], [150, 'tick'], [158, 'tick'], [208, 'tick']);

  expect(summarize(state)).toMatchObject({ seconds: 50 + 8 + 50, doneCount: 2, totalCount: 2 });
});

test('goes on correctly after the clock was moved backwards', () => {
  const state = play(start(['dog']), [20, 'tick'], [-3600, 'tick'], [-3590, 'tick']);

  expect(getElapsedSeconds(state)).toBe(30);
});

test('ignores everything after the end', () => {
  const finished = play(start(['dog']), [50, 'tick']);

  expect(play(finished, [60, 'resume'], [61, 'end'], [62, 'complete'])).toBe(finished);
});
