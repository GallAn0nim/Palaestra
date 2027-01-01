import { expect, test } from 'vitest';
import { type ExerciseId, EXERCISES } from '@/exercises/exercises';
import { applyDefaults } from '@/settings/settings';
import { buildStages } from './buildStages';
import {
  getCurrentRepetition,
  getCountedSets,
  getCurrentStage,
  getElapsedSeconds,
  getSetBeforeRest,
  restoreSession,
  type TimedEvent,
  sessionReducer,
  type SessionState,
  startSession,
  summarize,
} from './sessionReducer';

const START = Date.UTC(2027, 0, 15, 18, 0, 0);

function start(ids: ExerciseId[], changes: Parameters<typeof applyDefaults>[0] = {}) {
  const settings = applyDefaults({ preparationSeconds: 0, ...changes }, false);

  return startSession(
    'a3bb189e-8bf9-4f1c-9d5a-6f0f1b2c3d4e',
    buildStages(
      EXERCISES.filter(({ id }) => ids.includes(id)),
      settings,
    ),
    START,
  );
}

/** `second` counts from the start of the session. */
function play(state: SessionState, ...events: { second: number; type: TimedEvent['type'] }[]) {
  return events.reduce(
    (current, { second, type }) => sessionReducer(current, { type, now: START + second * 1000 }),
    state,
  );
}

test('counts a strength set as done when the person ends it, and starts the rest', () => {
  const state = play(start(['squat']), { second: 40, type: 'complete' });

  expect(state.finishedStages).toMatchObject([{ outcome: 'done' }]);
  expect(getCurrentStage(state)).toMatchObject({ kind: 'break', seconds: 90, next: { number: 2 } });
});

test('never ends a strength set by itself', () => {
  const state = play(start(['squat']), { second: 3600, type: 'tick' });

  expect(state.finishedStages).toEqual([]);
  expect(getElapsedSeconds(state)).toBe(3600);
});

test('ends a timed hold by itself', () => {
  const state = play(start(['dog', 'deep']), { second: 49, type: 'tick' }, { second: 50, type: 'tick' });

  expect(state.finishedStages).toMatchObject([{ outcome: 'done' }]);
  expect(getCurrentStage(state)).toMatchObject({ kind: 'break', seconds: 8 });
  expect(state.status).toBe('running');
});

test('ends guided repetitions after the last one', () => {
  expect(play(start(['cat']), { second: 47.9, type: 'tick' }).status).toBe('running');
  expect(play(start(['cat']), { second: 48, type: 'tick' }).status).toBe('finished');
});

test('counts guided repetitions from 1', () => {
  expect(getCurrentRepetition(start(['cat']))).toEqual({ number: 1, total: 8 });
  expect(getCurrentRepetition(play(start(['cat']), { second: 13, type: 'tick' }))).toEqual({ number: 3, total: 8 });
  expect(getCurrentRepetition(play(start(['cat']), { second: 47.9, type: 'tick' }))).toEqual({ number: 8, total: 8 });
  expect(getCurrentRepetition(start(['dog']))).toBeUndefined();
});

test('starts the next exercise at once when a break is skipped', () => {
  const state = play(start(['squat']), { second: 40, type: 'complete' }, { second: 45, type: 'complete' });

  expect(getCurrentStage(state)).toMatchObject({ kind: 'exercise', number: 2 });
  expect(getElapsedSeconds(state)).toBe(0);
});

test('counts a skipped stage separately', () => {
  const state = play(
    start(['row']),
    { second: 30, type: 'complete' },
    { second: 31, type: 'complete' },
    { second: 32, type: 'skip' },
    { second: 33, type: 'complete' },
    { second: 60, type: 'complete' },
  );

  expect(summarize(state)).toMatchObject({ doneCount: 2, skippedCount: 1, totalCount: 3, wasEndedEarly: false });
});

test('stands still while paused and goes on from the same second', () => {
  const paused = play(start(['dog']), { second: 20, type: 'pause' }, { second: 140, type: 'tick' });
  expect(getElapsedSeconds(paused)).toBe(20);

  const resumed = play(paused, { second: 140, type: 'resume' }, { second: 141, type: 'tick' });
  expect(getElapsedSeconds(resumed)).toBe(21);
});

test('cannot end or skip a stage while paused', () => {
  const paused = play(start(['dog']), { second: 20, type: 'pause' });

  expect(play(paused, { second: 21, type: 'complete' })).toBe(paused);
  expect(play(paused, { second: 21, type: 'skip' })).toBe(paused);
});

test('follows real time while the phone is locked', () => {
  const state = play(
    start(['squat']),
    { second: 10, type: 'complete' },
    { second: 40, type: 'tick' },
    { second: 60, type: 'tick' },
  );

  expect(getElapsedSeconds(state)).toBe(50);
  expect(state.status).toBe('running');
});

test('moves on normally when a countdown ended up to 5 seconds ago', () => {
  const state = play(start(['dog', 'deep']), { second: 55, type: 'tick' });

  expect(state).toMatchObject({
    status: 'running',
    finishedStages: [{ outcome: 'done' }],
    finishedMilliseconds: 50_000,
  });
  expect(getElapsedSeconds(state)).toBe(0);
});

test('waits, paused, at the next stage when a countdown ended more than 5 seconds ago', () => {
  const state = play(start(['run', 'walk']), { second: 25 * 60 + 10 * 60, type: 'tick' });

  expect(state).toMatchObject({
    status: 'paused',
    finishedStages: [{ outcome: 'done' }],
    finishedMilliseconds: 25 * 60 * 1000,
  });
  expect(getElapsedSeconds(state)).toBe(0);
});

test('finishes when the last countdown ended while the phone was locked', () => {
  const state = play(start(['run']), { second: 3600, type: 'tick' });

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
  const state = play(start(['dog', 'deep']), { second: 51, type });

  expect(state.finishedStages).toMatchObject([{ outcome: 'done' }]);
});

test('can be paused in the same moment in which a countdown ends', () => {
  const state = play(start(['dog', 'deep']), { second: 51, type: 'pause' });

  expect(state).toMatchObject({ status: 'paused', finishedStages: [{ outcome: 'done' }] });
});

test('ends early with the stages done so far', () => {
  const state = play(
    start(['push']),
    { second: 30, type: 'complete' },
    { second: 40, type: 'pause' },
    { second: 100, type: 'end' },
  );

  expect(summarize(state)).toEqual({
    seconds: 40,
    doneCount: 1,
    skippedCount: 0,
    totalCount: 3,
    wasEndedEarly: true,
  });
});

test('includes breaks but not pauses in the time of a full session', () => {
  const state = play(
    start(['couch']),
    { second: 10, type: 'pause' },
    { second: 110, type: 'resume' },
    { second: 150, type: 'tick' },
    { second: 158, type: 'tick' },
    { second: 208, type: 'tick' },
  );

  expect(summarize(state)).toMatchObject({ seconds: 50 + 8 + 50, doneCount: 2, totalCount: 2 });
});

test('goes on correctly after the clock was moved backwards', () => {
  const state = play(
    start(['dog']),
    { second: 20, type: 'tick' },
    { second: -3600, type: 'tick' },
    { second: -3590, type: 'tick' },
  );

  expect(getElapsedSeconds(state)).toBe(30);
});

test('ignores everything after the end', () => {
  const finished = play(start(['dog']), { second: 50, type: 'tick' });

  expect(
    play(finished, { second: 60, type: 'resume' }, { second: 61, type: 'end' }, { second: 62, type: 'complete' }),
  ).toBe(finished);
});

test('a restored session waits at the beginning of the interrupted stage', () => {
  const interrupted = play(start(['squat']), { second: 40, type: 'complete' }, { second: 70, type: 'tick' });
  const restored = restoreSession(interrupted);
  expect(restored).toMatchObject({ status: 'paused', finishedMilliseconds: 40_000 });
  expect(getCurrentStage(restored)).toMatchObject({ kind: 'break', seconds: 90 });
  expect(getElapsedSeconds(restored)).toBe(0);

  const anHourLater = play(restored, { second: 3670, type: 'resume' }, { second: 3680, type: 'tick' });
  expect(getElapsedSeconds(anHourLater)).toBe(10);
  expect(summarize(play(anHourLater, { second: 3680, type: 'end' })).seconds).toBe(50);
});

test('a session that had ended stays finished after it is restored', () => {
  const ended = play(start(['push']), { second: 30, type: 'complete' }, { second: 40, type: 'end' });

  expect(restoreSession(ended)).toMatchObject({ status: 'finished', finishedMilliseconds: 40_000 });
});

test('records repetitions during the rest without touching the countdown', () => {
  const resting = play(start(['push']), { second: 30, type: 'complete' }, { second: 50, type: 'tick' });
  expect(getSetBeforeRest(resting)).toMatchObject({ stageIndex: 0, stage: { exerciseId: 'push', number: 1 } });

  const answered = sessionReducer(resting, { type: 'recordReps', stageIndex: 0, reps: 12 });
  expect(getSetBeforeRest(answered)?.reps).toBe(12);
  expect(answered).toEqual({ ...resting, finishedStages: [{ outcome: 'done', milliseconds: 30_000, reps: 12 }] });
});

test('repetitions can be changed and cleared after the end', () => {
  const ended = play(start(['push']), { second: 30, type: 'complete' }, { second: 40, type: 'end' });
  const answered = sessionReducer(ended, { type: 'recordReps', stageIndex: 0, reps: 13 });
  expect(getCountedSets(answered)).toMatchObject([{ reps: 13 }]);

  const cleared = sessionReducer(answered, { type: 'recordReps', stageIndex: 0, reps: undefined });
  expect(getCountedSets(cleared)).toMatchObject([{ reps: undefined }]);
});

test.each([
  { name: 'a skipped set', ids: ['push'], type: 'skip' },
  { name: 'a hold', ids: ['hollow'], type: 'complete' },
  { name: 'guided repetitions', ids: ['cat', 'dog'], type: 'complete' },
] as const)('does not ask about $name', ({ ids, type }) => {
  const state = play(start([...ids]), { second: 30, type });

  expect(getCurrentStage(state)?.kind).toBe('break');
  expect(getSetBeforeRest(state)).toBeUndefined();
  expect(getCountedSets(state)).toEqual([]);
});

test('adds 30 seconds to the current break only', () => {
  const state = play(
    start(['squat']),
    { second: 10, type: 'complete' },
    { second: 80, type: 'extendBreak' },
    { second: 129, type: 'tick' },
  );
  expect(getCurrentStage(state)).toMatchObject({ kind: 'break', seconds: 120 });
  expect(getElapsedSeconds(state)).toBe(119);

  const nextRest = play(state, { second: 130, type: 'tick' }, { second: 150, type: 'complete' });
  expect(getCurrentStage(nextRest)).toMatchObject({ kind: 'break', seconds: 90 });
});

test('adds time to one break as many times as the person wants', () => {
  const state = play(
    start(['couch']),
    { second: 50, type: 'tick' },
    { second: 51, type: 'extendBreak' },
    { second: 52, type: 'extendBreak' },
  );

  expect(getCurrentStage(state)).toMatchObject({ kind: 'break', seconds: 8 + 60 });
});

test('starts the next stage unchanged when the break ends in the moment of adding time', () => {
  const resting = play(start(['dog', 'couch']), { second: 50, type: 'tick' });
  const state = play(resting, { second: 58, type: 'extendBreak' });

  expect(getCurrentStage(state)).toMatchObject({ kind: 'exercise', exerciseId: 'couch' });
  expect(state.stages).toEqual(resting.stages);
});

test('counts a longer rest in full when it ended while the phone was locked', () => {
  const state = play(
    start(['squat']),
    { second: 10, type: 'complete' },
    { second: 20, type: 'extendBreak' },
    { second: 620, type: 'tick' },
  );

  expect(state).toMatchObject({ status: 'paused', finishedMilliseconds: (10 + 120) * 1000 });
  expect(getCurrentStage(state)).toMatchObject({ kind: 'exercise', number: 2 });
});

test('adds no time while paused, during an exercise or during the preparation', () => {
  const paused = play(start(['squat']), { second: 10, type: 'complete' }, { second: 20, type: 'pause' });
  expect(play(paused, { second: 21, type: 'extendBreak' })).toBe(paused);

  const exercising = start(['dog']);
  expect(play(exercising, { second: 1, type: 'extendBreak' }).stages).toBe(exercising.stages);

  const preparing = start(['dog'], { preparationSeconds: 10 });
  expect(play(preparing, { second: 1, type: 'extendBreak' }).stages).toBe(preparing.stages);
});
