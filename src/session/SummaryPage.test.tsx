import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { type ExerciseId, EXERCISES } from '@/exercises/exercises';
import { readSnapshot } from '@/history/sessionSnapshot';
import { deleteWorkout, getAllWorkouts } from '@/history/workoutStore';
import { LanguageProvider } from '@/i18n/LanguageProvider';
import { applyDefaults } from '@/settings/settings';
import { buildStages } from './buildStages';
import { SessionPage } from './SessionPage';
import { startSession } from './sessionReducer';

vi.mock('./sounds');

const SESSION_ID = 'a3bb189e-8bf9-4f1c-9d5a-6f0f1b2c3d4e';
const onClose = vi.fn();

beforeEach(async () => {
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['en']);
  await deleteWorkout(SESSION_ID);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.clearAllMocks();
});

function openSession(ids: ExerciseId[]) {
  const exercises = EXERCISES.filter(({ id }) => ids.includes(id));
  const stages = buildStages(exercises, applyDefaults({ preparationSeconds: 0 }, false));
  render(
    <LanguageProvider>
      <SessionPage
        initialState={startSession(SESSION_ID, stages, Date.now())}
        hasSounds={false}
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

test('gives back the workout that is still not saved when the summary is closed', async () => {
  refuseToStore();
  openSession(['push']);
  await press('End set', 'End', 'End workout');
  await screen.findByRole('alert');
  await press('Back to the plan');

  expect(onClose).toHaveBeenCalledWith(expect.objectContaining({ id: SESSION_ID }));
});
