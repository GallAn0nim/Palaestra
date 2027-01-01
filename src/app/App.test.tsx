import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { buildDoneStage, buildWorkout } from '@/history/fixtures/buildWorkout';
import { deleteWorkout, getAllWorkouts, saveWorkout } from '@/history/workoutStore';
import { LanguageProvider } from '@/i18n/LanguageProvider';
import { buildRoutine, OWN_DURATIONS } from '@/routines/fixtures/buildRoutine';
import { formatRoutineHash } from '@/routines/routinesAddress';
import { deleteRoutines, getRoutines, saveRoutine } from '@/routines/routineStore';
import { App } from './App';

beforeEach(async () => {
  window.location.hash = '';
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['en']);

  for (const { id } of await getAllWorkouts()) {
    await deleteWorkout(id);
  }
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

function openApp() {
  return render(
    <LanguageProvider>
      <App />
    </LanguageProvider>,
  );
}

async function press(name: string) {
  await userEvent.click(await screen.findByRole('button', { name }));
}

test('keeps the selection after a session when the browser refuses to store it', async () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('Denied', 'QuotaExceededError');
  });
  openApp();
  await press('Clear');
  await userEvent.click(screen.getByRole('checkbox', { name: 'Cat-Cow' }));
  await press('Start workout');
  await press('End');
  await press('End workout');
  await press('Back to the plan');

  expect(screen.getByRole('heading', { level: 1, name: 'Your workout.' })).toBeVisible();
  expect(await screen.findByRole('checkbox', { name: 'Cat-Cow' })).toBeChecked();
  expect(screen.getByRole('checkbox', { name: 'Push-ups' })).not.toBeChecked();
});

test('replaces a wrong number in the plan with the value restored in the settings', async () => {
  openApp();
  const plan = within(await screen.findByRole('region', { name: 'Session plan' }));
  await userEvent.clear(plan.getByRole('textbox', { name: /Strength rest/ }));
  await userEvent.type(plan.getByRole('textbox', { name: /Strength rest/ }), '5');
  await press('Settings');
  await press('Restore defaults');
  await press('Done');

  expect(screen.getByRole('textbox', { name: /Strength rest/ })).toHaveValue('90');
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

test('has no settings during a session, but the sound can be switched', async () => {
  openApp();
  await press('Start workout');
  expect(screen.queryByRole('button', { name: 'Settings' })).not.toBeInTheDocument();

  await press('Turn sounds off');
  expect(screen.getByRole('button', { name: 'Turn sounds on' })).toBeVisible();
});

test('offers a workout that could not be saved instead of the start page', async () => {
  vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(() => {
    throw new DOMException('No space left', 'QuotaExceededError');
  });
  openApp();
  await press('Start workout');
  await press('Skip countdown');
  await press('End set');
  await press('End');
  await press('End workout');
  await screen.findByRole('alert');
  await press('Back to the plan');

  expect(screen.getByRole('heading', { level: 1, name: 'Unfinished workout' })).toBeVisible();
});

test('leads to the statistics and back to training', async () => {
  openApp();
  await userEvent.click(screen.getByRole('link', { name: 'Statistics' }));
  expect(await screen.findByRole('heading', { level: 1, name: 'Your statistics' })).toBeVisible();
  expect(screen.getByRole('link', { name: 'Statistics' })).toHaveAttribute('aria-current', 'page');

  await userEvent.click(screen.getByRole('link', { name: 'Training' }));
  expect(await screen.findByRole('heading', { level: 1, name: 'Your workout.' })).toBeVisible();
});

test('leads to the routines and marks them as the current page', async () => {
  openApp();
  await userEvent.click(screen.getByRole('link', { name: 'Routines' }));

  expect(await screen.findByRole('heading', { level: 1, name: 'Your routines' })).toBeVisible();
  expect(screen.getByRole('link', { name: 'Routines' })).toHaveAttribute('aria-current', 'page');
});

test('the logo leads to the start page and keeps the selection', async () => {
  openApp();
  await press('Mobility');
  await userEvent.click(screen.getByRole('link', { name: 'Statistics' }));
  await screen.findByRole('heading', { level: 1, name: 'Your statistics' });
  await userEvent.click(screen.getByRole('link', { name: /^Palaestra/ }));

  expect(await screen.findByRole('heading', { level: 1, name: 'Your workout.' })).toBeVisible();
  expect(await screen.findByRole('button', { name: 'Mobility' })).toHaveAttribute('aria-pressed', 'true');
});

test('shows the weekly targets at once when they are switched on, with earlier workouts counted', async () => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2027-01-15T12:00:00') });
  await saveWorkout(buildWorkout('2027-01-12', [buildDoneStage('push')]));
  openApp();
  await press('Settings');
  expect(screen.queryByRole('region', { name: 'This week' })).not.toBeInTheDocument();

  await userEvent.click(screen.getByRole('checkbox', { name: 'Weekly targets' }));
  expect(screen.getByRole('region', { name: 'This week' })).toHaveTextContent('Strength1 of 2 days');

  await press('Done');
  await userEvent.click(screen.getByRole('link', { name: 'Statistics' }));
  expect(await screen.findByRole('region', { name: 'This week' })).toHaveTextContent('Strength1 of 2 days');
});

test('keeps a session on the screen when the address changes, and leads back to training after it', async () => {
  openApp();
  await press('Start workout');
  window.location.hash = '#/statistics';
  await press('Skip countdown');
  expect(screen.getByRole('button', { name: 'End set' })).toBeVisible();

  await press('End');
  await press('End workout');
  await press('Back to the plan');
  expect(screen.getByRole('heading', { level: 1, name: 'Your workout.' })).toBeVisible();
});

test('offers an unfinished workout before the statistics, without a way around it', async () => {
  const { unmount } = openApp();
  await press('Start workout');
  unmount();
  window.location.hash = '#/statistics';
  openApp();

  expect(screen.getByRole('heading', { level: 1, name: 'Unfinished workout' })).toBeVisible();
  expect(screen.queryByRole('link')).not.toBeInTheDocument();

  await press('Discard');
  expect(screen.getByRole('heading', { level: 1, name: 'Your workout.' })).toBeVisible();
});

/** Push-ups and Squats, with a strength rest of 60 seconds. */
const monday = buildRoutine({ durations: OWN_DURATIONS });

async function getPlan() {
  return within(await screen.findByRole('region', { name: 'Session plan' }));
}

function isPressed(name: string) {
  return screen.getByRole('button', { name }).getAttribute('aria-pressed') === 'true';
}

test('starts a session with exactly the exercises and the durations of the chosen routine', async () => {
  saveRoutine(monday);
  openApp();
  await press('Clear');
  await userEvent.click(screen.getByRole('checkbox', { name: 'Cat-Cow' }));
  await press('Monday');
  const plan = await getPlan();
  expect(plan.getByText('Monday')).toBeVisible();
  expect(plan.getByText('60 s')).toBeVisible();
  expect(plan.queryByRole('textbox', { name: /Strength rest/ })).not.toBeInTheDocument();
  expect(plan.getByText(/^About 6 min/)).toBeVisible();

  await press('Start workout');
  expect(screen.getByText('Next stage: 1 of 6')).toBeVisible();
  expect(screen.getByRole('timer')).toHaveTextContent('00:15');
});

async function getPlannedExercises() {
  return (await getPlan()).getAllByRole('button', { name: /^Remove/ }).map(({ title }) => title.split(': ')[1]);
}

test('plans and trains in the order of the routine, with added exercises at the end', async () => {
  saveRoutine(buildRoutine({ exerciseIds: ['squat', 'row'] }));
  openApp();
  await press('Monday');
  await userEvent.click(screen.getByRole('checkbox', { name: 'Push-ups' }));
  expect(await getPlannedExercises()).toEqual(['Squats', 'Door Frame Rows', 'Push-ups']);

  await press('Start workout');
  const queue = within(screen.getByRole('region', { name: 'Remaining exercises' }));
  expect(queue.getAllByRole('listitem').map(({ textContent }) => textContent)).toEqual([
    'Squats3 sets',
    'Door Frame Rows3 sets',
    'Push-ups3 sets',
  ]);
  expect(getRoutines()).toEqual([buildRoutine({ exerciseIds: ['squat', 'row'] })]);
});

test('an exercise removed and added again keeps its place in the routine', async () => {
  saveRoutine(buildRoutine({ exerciseIds: ['squat', 'row'] }));
  openApp();
  await press('Monday');
  await userEvent.click(screen.getByRole('checkbox', { name: 'Squats' }));
  await userEvent.click(screen.getByRole('checkbox', { name: 'Squats' }));

  expect(await getPlannedExercises()).toEqual(['Squats', 'Door Frame Rows']);
  expect(screen.queryByText(/was changed/)).not.toBeInTheDocument();
});

test('plans in the order of the catalogue without a routine', async () => {
  openApp();
  await press('Clear');
  await userEvent.click(screen.getByRole('checkbox', { name: 'Squats' }));
  await userEvent.click(screen.getByRole('checkbox', { name: 'Push-ups' }));

  expect(await getPlannedExercises()).toEqual(['Push-ups', 'Squats']);
});

test('keeps the routine and its durations when an exercise is removed, and brings all back on request', async () => {
  saveRoutine(monday);
  openApp();
  await press('Monday');
  await userEvent.click(screen.getByRole('checkbox', { name: 'Squats' }));

  expect(isPressed('Monday')).toBe(true);
  expect(screen.getByText('Monday was changed for this session.')).toBeVisible();
  expect((await getPlan()).getByText('60 s')).toBeVisible();
  expect(getRoutines()).toEqual([monday]);

  await press('Monday');
  expect(isPressed('Monday')).toBe(true);
  expect(screen.getByRole('checkbox', { name: 'Squats' })).toBeChecked();
  expect(screen.queryByText(/was changed/)).not.toBeInTheDocument();
});

test('changes only the next session, and then offers the whole routine again', async () => {
  saveRoutine(monday);
  openApp();
  await press('Monday');
  await userEvent.click(screen.getByRole('checkbox', { name: 'Squats' }));
  await press('Start workout');
  expect(screen.getByText('Next stage: 1 of 3')).toBeVisible();

  await press('End');
  await press('End workout');
  await press('Back to the plan');
  expect(await screen.findByRole('checkbox', { name: 'Squats' })).toBeChecked();
  expect(isPressed('Monday')).toBe(true);
  expect(screen.queryByText(/was changed/)).not.toBeInTheDocument();
});

test.each(['Strength', 'Clear'])('%s ends the choice of a routine and brings back the general rest', async (name) => {
  saveRoutine(monday);
  openApp();
  await press('Monday');
  await press(name);

  expect(isPressed('Monday')).toBe(false);
  expect((await getPlan()).getByRole('textbox', { name: /Strength rest/ })).toHaveValue('90');
});

test('a second click switches the chosen routine off and leaves nothing selected', async () => {
  saveRoutine(monday);
  openApp();
  await press('Monday');
  await press('Monday');

  expect(isPressed('Monday')).toBe(false);
  expect((await getPlan()).getByText(/Choose exercises from the list/)).toBeVisible();

  await userEvent.click(screen.getByRole('checkbox', { name: 'Push-ups' }));
  expect((await getPlan()).getByRole('textbox', { name: /Strength rest/ })).toHaveValue('90');
});

test('a preset chosen after a routine starts a new selection', async () => {
  saveRoutine(monday);
  openApp();
  await press('Monday');
  await press('Cardio');

  expect(isPressed('Monday')).toBe(false);
  expect(isPressed('Cardio')).toBe(true);
  expect((await getPlan()).getByText('2 exercises')).toBeVisible();
});

test('the suggestion ends the choice of a routine', async () => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2027-01-15T12:00:00') });
  localStorage.setItem('palaestra:settings', JSON.stringify({ hasWeeklyTargets: true }));
  await saveWorkout(buildWorkout('2027-01-12', [buildDoneStage('push')]));
  saveRoutine(monday);
  openApp();
  await press('Monday');
  await press('Suggestion for today: Mobility');

  expect(isPressed('Monday')).toBe(false);
  expect(isPressed('Mobility')).toBe(true);
});

test('marks the routine and not the suggestion with the same exercises', async () => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2027-01-15T12:00:00') });
  localStorage.setItem('palaestra:settings', JSON.stringify({ hasWeeklyTargets: true }));
  await saveWorkout(buildWorkout('2027-01-12', [buildDoneStage('push')]));
  saveRoutine(buildRoutine({ exerciseIds: ['cat', 'thread', 'dog', 'couch', 'deep', 'horse', 'ninety'] }));
  openApp();
  await press('Monday');

  expect(isPressed('Monday')).toBe(true);
  expect(isPressed('Suggestion for today: Mobility')).toBe(false);
});

test('clears a routine from which all exercises were removed', async () => {
  saveRoutine(buildRoutine({ exerciseIds: ['run'] }));
  openApp();
  await press('Monday');
  await userEvent.click(screen.getByRole('checkbox', { name: 'Easy Run or Run-Walk' }));
  await press('Clear');

  expect(isPressed('Monday')).toBe(false);
});

test('marks the routine and not the preset with the same exercises', async () => {
  saveRoutine(buildRoutine({ exerciseIds: ['push', 'row', 'squat', 'hollow', 'hang'] }));
  openApp();
  await press('Monday');

  expect(isPressed('Monday')).toBe(true);
  expect(isPressed('Strength')).toBe(false);
});

test('changes the general rest in the plan of a routine that follows it', async () => {
  saveRoutine(buildRoutine());
  openApp();
  await press('Monday');
  const rest = (await getPlan()).getByRole('textbox', { name: /Strength rest/ });
  await userEvent.clear(rest);
  await userEvent.type(rest, '120{Enter}');
  await press('Strength');

  expect((await getPlan()).getByRole('textbox', { name: /Strength rest/ })).toHaveValue('120');
});

test('has the routine chosen after the page is opened again', async () => {
  saveRoutine(monday);
  const { unmount } = openApp();
  await press('Monday');
  unmount();
  openApp();

  expect(await screen.findByRole('button', { name: 'Monday' })).toHaveAttribute('aria-pressed', 'true');
});

test('selects the exercises added to the chosen routine', async () => {
  saveRoutine(buildRoutine({ exerciseIds: ['push'] }));
  openApp();
  await press('Monday');
  await userEvent.click(screen.getByRole('link', { name: 'Routines' }));
  await press('Edit: Monday');
  await userEvent.click(screen.getByRole('checkbox', { name: 'Squats' }));
  await press('Save routine');
  await userEvent.click(screen.getByRole('link', { name: 'Training' }));

  expect(await screen.findByRole('checkbox', { name: 'Squats' })).toBeChecked();
  expect(isPressed('Monday')).toBe(true);
});

test('opens the details of a routine from the list, without choosing it', async () => {
  saveRoutine(monday);
  openApp();
  await userEvent.click(await screen.findByRole('link', { name: 'Routines' }));
  await userEvent.click(screen.getByRole('link', { name: 'Monday' }));

  expect(await screen.findByRole('heading', { level: 1, name: 'Monday' })).toHaveFocus();
  expect(screen.getByRole('link', { name: 'Routines' })).toHaveAttribute('aria-current', 'page');

  await userEvent.click(screen.getByRole('link', { name: 'Training' }));
  expect(await screen.findByRole('button', { name: 'Monday' })).toHaveAttribute('aria-pressed', 'false');
});

test('shows the list when the routine from the address does not exist or is deleted', async () => {
  saveRoutine(monday);
  window.location.hash = formatRoutineHash(monday.id);
  openApp();
  expect(screen.getByRole('heading', { level: 1, name: 'Monday' })).toBeVisible();

  act(() => deleteRoutines([monday.id]));
  expect(screen.getByRole('heading', { level: 1, name: 'Your routines' })).toBeVisible();
});

test('a new order of the chosen routine keeps the exercises changed for one session', async () => {
  saveRoutine(buildRoutine({ exerciseIds: ['push', 'row', 'squat'] }));
  openApp();
  await press('Monday');
  await userEvent.click(screen.getByRole('checkbox', { name: 'Door Frame Rows' }));
  await userEvent.click(screen.getByRole('link', { name: 'Routines' }));
  await userEvent.click(screen.getByRole('link', { name: 'Monday' }));
  await press('Move up: Squats');
  await press('Move up: Squats');
  await userEvent.click(screen.getByRole('link', { name: 'Training' }));

  expect(await getPlannedExercises()).toEqual(['Squats', 'Push-ups']);
  expect(screen.getByText('Monday was changed for this session.')).toBeVisible();
});

test('deleting the chosen routine keeps its exercises and brings back the general durations', async () => {
  saveRoutine(monday);
  openApp();
  await press('Monday');
  await userEvent.click(screen.getByRole('link', { name: 'Routines' }));
  await press('Delete: Monday');
  await press('Delete routine');
  await userEvent.click(screen.getByRole('link', { name: 'Training' }));

  expect((await getPlan()).getByText('2 exercises')).toBeVisible();
  expect(screen.getByRole('checkbox', { name: 'Push-ups' })).toBeChecked();
  expect((await getPlan()).getByRole('textbox', { name: /Strength rest/ })).toHaveValue('90');
  expect(screen.queryByRole('button', { name: 'Monday' })).not.toBeInTheDocument();
});

test('resumes an interrupted session with its exercises and durations after the routine was deleted', async () => {
  saveRoutine(monday);
  const { unmount } = openApp();
  await press('Monday');
  await press('Start workout');
  unmount();
  deleteRoutines([monday.id]);
  openApp();
  await press('Resume workout');
  await press('Resume');
  await press('Skip countdown');
  await press('End set');

  expect(screen.getByText('Next stage: 2 of 6')).toBeVisible();
  expect(screen.getByRole('timer')).toHaveTextContent('01:00');
});

test('resumes an interrupted session in its order after the order of the routine was changed', async () => {
  saveRoutine(monday);
  const { unmount } = openApp();
  await press('Monday');
  await press('Start workout');
  unmount();
  saveRoutine({ ...monday, exerciseIds: ['squat', 'push'] });
  openApp();
  await press('Resume workout');

  const queue = within(screen.getByRole('region', { name: 'Remaining exercises' }));
  expect(queue.getAllByRole('listitem').map(({ textContent }) => textContent)).toEqual([
    'Push-ups3 sets',
    'Squats3 sets',
  ]);
});

test('saves a workout from a routine like one of single exercises, and keeps it after the routine is deleted', async () => {
  saveRoutine(monday);
  openApp();
  await press('Monday');
  await press('Start workout');
  await press('Skip countdown');
  await press('End set');
  await press('End');
  await press('End workout');
  await press('Back to the plan');
  const [workout] = await getAllWorkouts();
  deleteRoutines([monday.id]);

  expect(Object.keys(workout ?? {}).toSorted()).toEqual(
    ['id', 'source', 'date', 'startedAt', 'activeSeconds', 'status', 'stages'].toSorted(),
  );
  expect(workout?.stages[0]).toMatchObject({ exerciseId: 'push', number: 1, result: 'done' });
  expect(await getAllWorkouts()).toEqual([workout]);
});

test('restoring the defaults keeps the own durations of a routine', async () => {
  saveRoutine(monday);
  openApp();
  await press('Monday');
  await press('Settings');
  await press('Restore defaults');
  await press('Done');

  expect(isPressed('Monday')).toBe(true);
  expect((await getPlan()).getByText('60 s')).toBeVisible();
  expect(getRoutines()).toEqual([monday]);
});
