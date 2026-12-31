import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { EXERCISES } from '@/exercises/exercises';
import { LanguageProvider } from '@/i18n/LanguageProvider';
import { buildStages } from '@/session/buildStages';
import { type SessionEvent, sessionReducer, startSession } from '@/session/sessionReducer';
import { applyDefaults } from '@/settings/settings';
import { readSnapshot, writeSnapshot } from './sessionSnapshot';
import { UnfinishedSession } from './UnfinishedSession';
import { deleteWorkout, getAllWorkouts } from './workoutStore';

const SESSION_ID = 'a3bb189e-8bf9-4f1c-9d5a-6f0f1b2c3d4e';
const START = new Date(2027, 0, 15, 18, 0, 0).getTime();
const onResume = vi.fn();
const onClose = vi.fn();

beforeEach(async () => {
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['en']);
  await deleteWorkout(SESSION_ID);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.clearAllMocks();
});

/** Without preparation, a break comes after each of the 15 stages. */
function offerSession(actions: SessionEvent['type'][]) {
  const strength = EXERCISES.filter(({ group }) => group === 'strength');
  const stages = buildStages(strength, applyDefaults({ preparationSeconds: 0 }, false));
  const session = actions.reduce(
    (state, type, index) => sessionReducer(state, { type, now: START + (index + 1) * 10_000 }),
    startSession(SESSION_ID, stages, START),
  );
  writeSnapshot(session);
  const restored = readSnapshot();

  if (restored === undefined) {
    throw new Error('The snapshot must be readable.');
  }

  render(
    <LanguageProvider>
      <UnfinishedSession session={restored} onResume={onResume} onClose={onClose} />
    </LanguageProvider>,
  );
}

const FIVE_STAGES_WITH_BREAKS = Array.from({ length: 10 }, () => 'complete' as const);

async function press(name: string) {
  await userEvent.click(screen.getByRole('button', { name }));
}

test('says when the session started and how much was done', async () => {
  offerSession(FIVE_STAGES_WITH_BREAKS);
  expect(screen.getByText(/Started: January 15, 2027/)).toBeVisible();
  expect(screen.getByText('Stages done: 5 of 15')).toBeVisible();

  await press('Resume workout');
  expect(onResume).toHaveBeenCalledOnce();
});

test('saves what was done as a partial workout on the day of the start', async () => {
  offerSession(FIVE_STAGES_WITH_BREAKS);
  await press('Save what was done');

  await vi.waitFor(() => expect(onClose).toHaveBeenCalledOnce());
  expect(await getAllWorkouts()).toMatchObject([{ id: SESSION_ID, status: 'partial', date: '2027-01-15' }]);
  expect(readSnapshot()).toBeUndefined();
});

test('discards the session only after a confirmation that names the loss', async () => {
  offerSession(FIVE_STAGES_WITH_BREAKS);
  await press('Discard');
  expect(screen.getByRole('dialog')).toHaveTextContent('You will lose 5 stages done in this workout.');
  await press('Keep');
  expect(readSnapshot()).toBeDefined();

  await press('Discard');
  await press('Discard workout');
  expect(onClose).toHaveBeenCalledOnce();
  expect(readSnapshot()).toBeUndefined();
  expect(await getAllWorkouts()).toEqual([]);
});

test('offers no saving, and discards at once, when no stage was done', async () => {
  offerSession([]);
  expect(screen.queryByRole('button', { name: 'Save what was done' })).not.toBeInTheDocument();

  await press('Discard');
  expect(onClose).toHaveBeenCalledOnce();
});

test('a session that ended without being saved can be saved but not resumed', async () => {
  offerSession(['complete', 'end']);

  expect(screen.queryByRole('button', { name: 'Resume workout' })).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Save what was done' })).toBeVisible();
});

test('keeps the session when the browser refuses to store the workout', async () => {
  vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(() => {
    throw new DOMException('No space left', 'QuotaExceededError');
  });
  offerSession(FIVE_STAGES_WITH_BREAKS);
  await press('Save what was done');

  expect(await screen.findByRole('alert')).toHaveTextContent('The browser did not store the workout.');
  expect(screen.getByRole('button', { name: 'Try again' })).toBeEnabled();
  expect(onClose).not.toHaveBeenCalled();
  expect(readSnapshot()).toBeDefined();
});
