import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { importBackup } from '@/backup/backupFile';
import { saveFile } from '@/backup/saveFile';
import { type ExerciseId, EXERCISES } from '@/exercises/exercises';
import { buildDoneStage, buildPushUps, buildWorkout } from '@/history/fixtures/buildWorkout';
import { readSnapshot } from '@/history/sessionSnapshot';
import * as workoutStore from '@/history/workoutStore';
import { LanguageProvider } from '@/i18n/LanguageProvider';
import { applyDefaults } from '@/settings/settings';
import { buildStages } from './buildStages';
import { SessionPage } from './SessionPage';
import { startSession } from './sessionReducer';

vi.mock('./sounds');
vi.mock('@/history/workoutStore', { spy: true });
vi.mock('@/backup/saveFile');

const SESSION_ID = 'a3bb189e-8bf9-4f1c-9d5a-6f0f1b2c3d4e';
const { deleteWorkout, getAllWorkouts, saveWorkout } = workoutStore;
const onClose = vi.fn();

beforeEach(async () => {
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['en']);

  for (const { id } of await getAllWorkouts()) {
    await deleteWorkout(id);
  }
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.clearAllMocks();
});

function openSession(ids: ExerciseId[], { hasWeeklyTargets = true } = {}) {
  const exercises = ids.flatMap((id) => EXERCISES.filter((exercise) => exercise.id === id));
  const stages = buildStages(exercises, applyDefaults({ preparationSeconds: 0 }, false));
  render(
    <LanguageProvider>
      <SessionPage
        initialState={startSession(SESSION_ID, stages, Date.now())}
        hasSounds={false}
        hasAnimations={false}
        hasWeeklyTargets={hasWeeklyTargets}
        onChangeSounds={() => {}}
        onClose={onClose}
      />
    </LanguageProvider>,
  );
}

async function press(...names: string[]) {
  for (const name of names) {
    await userEvent.click(screen.getByRole('button', { name }));
  }
}

function refuseToStore() {
  return vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(() => {
    throw new DOMException('No space left', 'QuotaExceededError');
  });
}

function getResult(label: string) {
  return screen.getByText(label).nextElementSibling;
}

test('shows the stages and the time with breaks of a full session, written with units', async () => {
  const start = Date.parse('2027-01-15T12:00:00Z');
  vi.useFakeTimers({ toFake: ['Date'], now: start });
  openSession(['push']);

  for (const [name, second] of [
    ['End set', 400],
    ['Skip countdown', 450],
    ['End set', 950],
    ['Skip countdown', 1000],
    ['End set', 1364],
  ] as const) {
    vi.setSystemTime(start + second * 1000);
    await press(name);
  }

  expect(getResult('Session time')).toHaveTextContent(/^22 min 44 s$/);
  expect(getResult('Stages done')).toHaveTextContent('3 of 3');
  expect(getResult('Stages skipped')).toHaveTextContent('0');
  await screen.findByText('The workout is saved on this device.');
});

test('saves the workout without any action and then says so', async () => {
  openSession(['push']);
  await press('End set', 'End', 'End workout');

  expect(await screen.findByText('The workout is saved on this device.')).toBeVisible();
  expect(await getAllWorkouts()).toMatchObject([{ id: SESSION_ID, status: 'partial' }]);
  expect(readSnapshot()).toBeUndefined();

  await press('Back to the plan');
  expect(onClose).toHaveBeenCalledWith(undefined);
});

test('saves nothing and says so when every stage was skipped', async () => {
  openSession(['dog']);
  await press('Skip stage');

  expect(await screen.findByText('No stage was done, so there is nothing to save.')).toBeVisible();
  expect(await getAllWorkouts()).toEqual([]);
  expect(readSnapshot()).toBeUndefined();
});

test('keeps the workout when the browser refuses to store it, and saves it on the next try', async () => {
  const put = refuseToStore();
  openSession(['push']);
  await press('End set', 'End', 'End workout');

  expect(await screen.findByRole('alert')).toHaveTextContent('The browser did not store the workout.');
  expect(screen.queryByText('The workout is saved on this device.')).not.toBeInTheDocument();
  expect(readSnapshot()).toMatchObject({ id: SESSION_ID, status: 'finished' });

  put.mockRestore();
  await press('Try again');
  expect(await screen.findByText('The workout is saved on this device.')).toBeVisible();
  expect(await getAllWorkouts()).toHaveLength(1);
  expect(readSnapshot()).toBeUndefined();
});

test('saves a workout that the browser does not store to a file, which can be imported', async () => {
  const put = refuseToStore();
  openSession(['push']);
  await press('End set', 'End', 'End workout');
  await screen.findByRole('alert');
  await press('Save to file');

  const file = vi.mocked(saveFile).mock.lastCall?.[0];
  put.mockRestore();
  expect(file && (await importBackup(file))).toMatchObject({ state: 'imported', workouts: { addedCount: 1 } });
  expect(await getAllWorkouts()).toMatchObject([{ id: SESSION_ID, status: 'partial' }]);
});

test('cannot be closed before it is known whether a corrected count was stored', async () => {
  openSession(['push']);
  await press('End set', 'End', 'End workout');
  await screen.findByText('The workout is saved on this device.');
  let refuse = () => {};
  vi.mocked(workoutStore.saveWorkout).mockReturnValueOnce(
    new Promise((_, reject) => {
      refuse = () => reject(new DOMException('No space left', 'QuotaExceededError'));
    }),
  );
  await press('Push-ups · Set 1 of 3 Not recorded', '12');

  expect(screen.queryByText('The workout is saved on this device.')).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Back to the plan' })).toBeDisabled();

  refuse();
  expect(await screen.findByRole('alert')).toBeVisible();
  await press('Back to the plan');
  expect(onClose).toHaveBeenCalledWith(expect.objectContaining({ id: SESSION_ID }));
});

test('gives back the workout that is still not saved when the summary is closed', async () => {
  refuseToStore();
  openSession(['push']);
  await press('End set', 'End', 'End workout');
  await screen.findByRole('alert');
  await press('Back to the plan');

  expect(onClose).toHaveBeenCalledWith(expect.objectContaining({ id: SESSION_ID }));
});

async function finishSquats() {
  openSession(['squat']);
  await press('End set');
  await userEvent.click(await screen.findByRole('button', { name: '13' }));
  await press('Skip countdown', 'Skip stage', 'Skip countdown', 'End set');
  await screen.findByText('The workout is saved on this device.');
}

async function getSavedReps() {
  const [workout] = await getAllWorkouts();

  return workout?.stages.map(({ reps }) => reps);
}

test('asks for the repetitions of the last set, because no rest follows it', async () => {
  await finishSquats();
  expect(screen.getByRole('group', { name: 'How many repetitions? Squats · Set 3 of 3' })).toBeVisible();
  await press('11');

  expect(screen.getByRole('button', { name: 'Squats · Set 3 of 3 11' })).toBeVisible();
  await vi.waitFor(async () => expect(await getSavedReps()).toEqual([13, undefined, 11]));
});

test('corrects and clears an earlier count, also in the history', async () => {
  await finishSquats();
  expect(screen.queryByRole('button', { name: /Squats · Set 2 of 3/ })).not.toBeInTheDocument();

  await press('Squats · Set 1 of 3 13', '12');
  await vi.waitFor(async () => expect(await getSavedReps()).toEqual([12, undefined, undefined]));
  expect(screen.queryByText('last')).not.toBeInTheDocument();

  await press('Clear count');
  expect(screen.getByRole('button', { name: 'Squats · Set 1 of 3 Not recorded' })).toBeVisible();
  await vi.waitFor(async () => expect(await getSavedReps()).toEqual([undefined, undefined, undefined]));
  await vi.waitFor(() => expect(readSnapshot()).toBeUndefined());
});

/** Ends the session after the first set of push-ups with 13 repetitions. */
async function finishPushUps() {
  openSession(['push']);
  await press('End set');
  await userEvent.click(await screen.findByRole('button', { name: '13' }));
  await press('End', 'End workout');
}

function getItems(region: string) {
  return within(screen.getByRole('region', { name: region }))
    .getAllByRole('listitem')
    .map(({ textContent }) => textContent?.replaceAll(/\s+/g, ' ').trim());
}

test('compares the workout with the last time and follows a correction', async () => {
  await saveWorkout(buildPushUps('2020-01-06', [12, 10, 9]));
  await finishPushUps();
  await screen.findByText('The workout is saved on this device.');
  expect(getItems('Compared with the last time')).toEqual([
    'Push-ups Record: 13 repetitions 1 repetition more than the last time',
  ]);

  await press('Push-ups · Set 1 of 3 13', '14');
  expect(getItems('Compared with the last time')).toEqual([
    'Push-ups Record: 14 repetitions 2 repetitions more than the last time',
  ]);

  await press('11');
  expect(getItems('Compared with the last time')).toEqual(['Push-ups 1 repetition less than the last time']);

  await press('12 last');
  expect(getItems('Compared with the last time')).toEqual(['Push-ups the same as the last time']);
});

test('lists the repetitions in the order of the catalogue after a session in another order', async () => {
  openSession(['squat', 'push']);

  for (let set = 1; set <= 3; set++) {
    await press('End set', 'Skip countdown');
  }

  await press('End set', 'Skip countdown', 'End', 'End workout');

  const sets = within(screen.getByRole('region', { name: 'Repetitions' })).getAllByRole('button', { expanded: false });
  expect(sets.map(({ textContent }) => textContent?.split(' · ')[0])).toEqual([
    'Push-ups',
    'Squats',
    'Squats',
    'Squats',
  ]);
});

test('shows no comparison for the first workout', async () => {
  await finishPushUps();
  await screen.findByText('The workout is saved on this device.');
  expect(screen.queryByText('Compared with the last time')).not.toBeInTheDocument();
});

test('works without a comparison and without the week when the history cannot be read', async () => {
  vi.mocked(getAllWorkouts).mockRejectedValue(new DOMException('Denied', 'InvalidStateError'));
  await finishPushUps();

  expect(await screen.findByText('The workout is saved on this device.')).toBeVisible();
  expect(screen.queryByText('Compared with the last time')).not.toBeInTheDocument();
  expect(screen.queryByText('The week of this workout')).not.toBeInTheDocument();
  vi.mocked(getAllWorkouts).mockReset();
});

test('shows the week of the workout, including this one, and marks a reached target', async () => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2027-01-15T18:00:00') });
  await saveWorkout(buildWorkout('2027-01-12', [buildDoneStage('push')]));
  await finishPushUps();

  expect(await screen.findByRole('region', { name: 'The week of this workout' })).toBeVisible();
  expect(getItems('The week of this workout')).toEqual([
    'StrengthTarget reached2 of 2 days',
    'Mobility0 of 3 days',
    'Cardio0 of 1 days',
  ]);
});

test('shows the comparison but no week when the weekly targets are switched off', async () => {
  await saveWorkout(buildPushUps('2020-01-06', [10]));
  openSession(['push'], { hasWeeklyTargets: false });
  await press('End set');
  await userEvent.click(await screen.findByRole('button', { name: /^10/ }));
  await press('End', 'End workout');

  expect(await screen.findByText('The workout is saved on this device.')).toBeVisible();
  expect(await screen.findByText('Compared with the last time')).toBeVisible();
  expect(screen.queryByText('The week of this workout')).not.toBeInTheDocument();
});

test('shows the week that ended on Sunday when the session ends on Monday', async () => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2027-01-17T23:50:00') });
  await saveWorkout(buildWorkout('2027-01-12', [buildDoneStage('push')]));
  openSession(['push']);
  vi.setSystemTime(new Date('2027-01-18T00:10:00'));
  await press('End set', 'End', 'End workout');

  await screen.findByRole('region', { name: 'The week of this workout' });
  expect(getItems('The week of this workout')[0]).toBe('StrengthTarget reached2 of 2 days');
});

test.each([
  { name: 'could not be saved', isRefused: true, action: 'End set', message: /did not store the workout/ },
  { name: 'has nothing done', isRefused: false, action: 'Skip stage', message: /nothing to save/ },
])('shows no week when the workout $name', async ({ isRefused, action, message }) => {
  await saveWorkout(buildWorkout('2027-01-12', [buildDoneStage('push')]));

  if (isRefused) {
    refuseToStore();
  }

  openSession(['push']);
  await press(action, 'End', 'End workout');

  expect(await screen.findByText(message)).toBeVisible();
  expect(screen.queryByText('The week of this workout')).not.toBeInTheDocument();
});
