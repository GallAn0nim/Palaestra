import { expect, test } from 'vitest';
import { type ExerciseId, EXERCISES } from '@/exercises/exercises';
import { buildStages } from '@/session/buildStages';
import { getCurrentStage, sessionReducer, startSession } from '@/session/sessionReducer';
import { applyDefaults, type SettingsChoices } from '@/settings/settings';
import { readStorage, writeStorage } from '@/shared/storage';
import { readSnapshot, removeSnapshot, writeSnapshot } from './sessionSnapshot';

const SESSION_ID = 'a3bb189e-8bf9-4f1c-9d5a-6f0f1b2c3d4e';
const START = new Date(2027, 0, 15, 18, 0, 0).getTime();

function start(ids: ExerciseId[], choices: SettingsChoices = {}) {
  const exercises = EXERCISES.filter(({ id }) => ids.includes(id));

  return startSession(SESSION_ID, buildStages(exercises, applyDefaults(choices, false)), START);
}

test('restores a session of every kind of stage, paused, with the finished stages', () => {
  const session = start(['push', 'cat', 'couch', 'run']);
  const interrupted = [3, 43, 60].reduce(
    (state, second) => sessionReducer(state, { type: 'complete', now: START + second * 1000 }),
    session,
  );
  writeSnapshot(interrupted);

  expect(readSnapshot()).toMatchObject({
    id: SESSION_ID,
    startedAt: START,
    date: '2027-01-15',
    status: 'paused',
    stages: session.stages,
    finishedStages: interrupted.finishedStages,
    finishedMilliseconds: 60_000,
  });
});

test('keeps the durations with which the session started', () => {
  const resting = sessionReducer(start(['push'], { preparationSeconds: 0, strengthRestSeconds: 90 }), {
    type: 'complete',
    now: START + 30_000,
  });
  writeSnapshot(resting);
  writeStorage('settings', { strengthRestSeconds: 60 });

  const restored = readSnapshot();
  expect(restored && getCurrentStage(restored)).toMatchObject({ kind: 'break', seconds: 90 });
});

test('removes only the snapshot of the given session', () => {
  writeSnapshot(start(['push']));
  removeSnapshot('00000000-0000-4000-8000-000000000000');
  expect(readSnapshot()).toBeDefined();

  removeSnapshot(SESSION_ID);
  expect(readSnapshot()).toBeUndefined();
});

test('finds nothing when the text is damaged', () => {
  localStorage.setItem('palaestra:session', '{"id":');

  expect(readSnapshot()).toBeUndefined();
});

test.each([
  { name: 'no stages', change: { stages: [] } },
  { name: 'a stage of an unknown exercise', change: { stages: [{ kind: 'exercise', exerciseId: 'burpee' }] } },
  { name: 'an unknown kind of stage', change: { stages: [{ kind: 'warmUp', seconds: 3 }] } },
  { name: 'an impossible date', change: { date: '2027-02-30' } },
  { name: 'an impossible start', change: { startedAt: 9e15 } },
  { name: 'a wrong outcome', change: { finishedStages: [{ outcome: 'lost', milliseconds: 1 }] } },
  {
    name: 'more finished stages than stages',
    change: { finishedStages: Array.from({ length: 20 }, () => ({ outcome: 'done', milliseconds: 1 })) },
  },
])('finds nothing when the snapshot has $name', ({ change }) => {
  writeSnapshot(start(['push']));
  writeStorage('session', { ...Object(readStorage('session')), ...change });

  expect(readSnapshot()).toBeUndefined();
});

test('keeps the time added to the interrupted rest', () => {
  const resting = sessionReducer(start(['push'], { preparationSeconds: 0 }), { type: 'complete', now: START + 30_000 });
  writeSnapshot(sessionReducer(resting, { type: 'extendBreak', now: START + 40_000 }));

  const restored = readSnapshot();
  expect(restored?.status).toBe('paused');
  expect(restored && getCurrentStage(restored)).toMatchObject({ kind: 'break', seconds: 120 });
});
