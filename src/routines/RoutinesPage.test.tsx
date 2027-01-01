import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, test, vi } from 'vitest';
import { LanguageProvider } from '@/i18n/LanguageProvider';
import { applyDefaults } from '@/settings/settings';
import { buildRoutine, OWN_DURATIONS } from './fixtures/buildRoutine';
import { deleteRoutines, getRoutines, saveRoutine } from './routineStore';
import { RoutinesPage } from './RoutinesPage';
import { useRoutines } from './useRoutines';

afterEach(() => {
  vi.restoreAllMocks();
});

function Example() {
  return (
    <RoutinesPage
      routines={useRoutines()}
      settings={applyDefaults({}, false)}
      onSave={saveRoutine}
      onDelete={({ id }) => deleteRoutines([id])}
    />
  );
}

function openPage(language = 'en') {
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue([language]);
  render(
    <LanguageProvider>
      <Example />
    </LanguageProvider>,
  );
}

async function press(name: string) {
  await userEvent.click(screen.getByRole('button', { name }));
}

test('shows the number of exercises and the time with the durations of each routine', () => {
  saveRoutine(buildRoutine({ exerciseIds: ['push', 'row', 'squat', 'hollow', 'hang'] }));
  saveRoutine(
    buildRoutine({
      id: '6c1d7a4f-3a1f-4a68-8e1d-2b3c4d5e6f70',
      name: 'Run',
      exerciseIds: ['run'],
      durations: OWN_DURATIONS,
    }),
  );
  openPage();

  expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
    'Monday5 exercisesAbout 22 min + time of setsEdit',
    'Run1 exerciseAbout 31 minEdit',
  ]);
});

test('explains what a routine is and adds the first one', async () => {
  openPage();
  expect(screen.getByText(/A routine is a workout you repeat/)).toBeVisible();

  await press('Add the first routine');
  await userEvent.type(screen.getByRole('textbox', { name: 'Name' }), 'Monday');
  await userEvent.click(screen.getByRole('checkbox', { name: 'Push-ups' }));
  await press('Save routine');

  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(within(screen.getByRole('listitem')).getByRole('heading', { name: 'Monday' })).toBeVisible();
  expect(screen.getByRole('button', { name: 'Add routine' })).toBeVisible();
});

test('leaves the routine unchanged when the form is closed without saving', async () => {
  saveRoutine(buildRoutine());
  openPage();
  await press('Edit: Monday');
  await userEvent.type(screen.getByRole('textbox', { name: 'Name' }), ' changed');
  await press('Close without saving');

  expect(getRoutines()).toEqual([buildRoutine()]);
});

test('deletes a routine only after a confirmation with its name', async () => {
  saveRoutine(buildRoutine());
  openPage();
  await press('Delete: Monday');
  expect(screen.getByRole('dialog')).toHaveTextContent('The routine “Monday” will be deleted.');
  await userEvent.click(screen.getByText('Keep'));
  expect(getRoutines()).toHaveLength(1);

  await press('Delete: Monday');
  await press('Delete routine');
  expect(getRoutines()).toEqual([]);
  expect(screen.getByText(/A routine is a workout you repeat/)).toBeVisible();
});

test('says that routines are not remembered when storing is not allowed, but they work', async () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('Denied', 'QuotaExceededError');
  });
  saveRoutine(buildRoutine());
  openPage();

  expect(screen.getByText(/Your settings, routines and chosen exercises work, but will be gone/)).toBeVisible();
  expect(screen.getByRole('heading', { name: 'Monday' })).toBeVisible();
});

test('says that a routine is not remembered when the storage is full', async () => {
  const setItem = Storage.prototype.setItem;
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (this: Storage, key, value) {
    if (value !== '') {
      throw new DOMException('No space left', 'QuotaExceededError');
    }

    setItem.call(this, key, value);
  });
  openPage();
  expect(screen.queryByText(/does not allow saving/)).not.toBeInTheDocument();

  act(() => saveRoutine(buildRoutine()));
  expect(screen.getByText(/does not allow saving/)).toBeVisible();

  vi.restoreAllMocks();
  act(() => saveRoutine(buildRoutine({ name: 'Friday' })));
  expect(screen.queryByText(/does not allow saving/)).not.toBeInTheDocument();
});

test('is shown in Polish', () => {
  openPage('pl');

  expect(screen.getByRole('heading', { level: 1, name: 'Twoje plany' })).toBeVisible();
  expect(screen.getByRole('button', { name: 'Dodaj pierwszy plan' })).toBeVisible();
});
