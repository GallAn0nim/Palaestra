import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, test, vi } from 'vitest';
import { LanguageProvider } from '@/i18n/LanguageProvider';
import { applyDefaults } from '@/settings/settings';
import { buildRoutine, OWN_DURATIONS } from './fixtures/buildRoutine';
import { moveExercise } from './moveExercise';
import type { Routine } from './routine';
import { RoutineDetails } from './RoutineDetails';
import { getRoutines, saveRoutine } from './routineStore';
import { useRoutines } from './useRoutines';

afterEach(() => {
  vi.restoreAllMocks();
});

function Example() {
  const [routine] = useRoutines();

  return (
    routine && (
      <RoutineDetails
        routine={routine}
        settings={applyDefaults({}, false)}
        onSave={saveRoutine}
        onMoveExercise={(id, place) =>
          saveRoutine({ ...routine, exerciseIds: moveExercise(routine.exerciseIds, id, place) })
        }
      />
    )
  );
}

function openDetails(routine: Routine, language = 'en') {
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue([language]);
  saveRoutine(routine);
  render(
    <LanguageProvider>
      <Example />
    </LanguageProvider>,
  );
}

function getRows() {
  return screen.getAllByRole('listitem').map(({ textContent }) => textContent);
}

function getButton(name: string) {
  return screen.getByRole('button', { name });
}

test('shows the whole training in the order of the routine', () => {
  openDetails(buildRoutine({ exerciseIds: ['squat', 'couch'] }));

  expect(screen.getByRole('heading', { level: 1, name: 'Monday' })).toBeVisible();
  expect(screen.getByText('2 exercises')).toBeVisible();
  expect(screen.getByText('5 stages')).toBeVisible();
  // 10 s to get ready, 3 rests of 90 s, 2 sides of 50 s and 8 s between them.
  expect(screen.getByText(/^About 7 min with preparation and rests\. /)).toBeVisible();
  expect(screen.getAllByRole('definition').map(({ textContent }) => textContent)).toEqual(['90 s', '8 s', '10 s']);
  expect(getRows()).toEqual(['1Squats 3 sets', '2Couch Stretch 50 s per side']);
  expect(screen.getByRole('link', { name: 'Your routines' })).toHaveAttribute('href', '#/routines');
});

test('uses the own durations of the routine', () => {
  openDetails(buildRoutine({ exerciseIds: ['squat', 'run'], durations: OWN_DURATIONS }));

  expect(screen.getAllByRole('definition').map(({ textContent }) => textContent)).toEqual(['60 s', '5 s', '15 s']);
  // 15 s to get ready, 3 rests of 60 s and a run of 30 min.
  expect(screen.getByText(/^About 34 min/)).toBeVisible();
  expect(getRows()[1]).toBe('2Easy Run or Run-Walk 30 min');
});

test('shows the changes made in the form', async () => {
  openDetails(buildRoutine());
  await userEvent.click(getButton('Edit: Monday'));
  const form = within(screen.getByRole('dialog', { name: 'Edit routine' }));
  await userEvent.clear(form.getByRole('textbox', { name: 'Name' }));
  await userEvent.type(form.getByRole('textbox', { name: 'Name' }), 'Tuesday');
  await userEvent.click(form.getByRole('button', { name: 'Save routine' }));

  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(screen.getByRole('heading', { level: 1, name: 'Tuesday' })).toBeVisible();
});

test('moves an exercise, saves the order at once and says the new place', async () => {
  openDetails(buildRoutine({ exerciseIds: ['push', 'row', 'squat'] }));
  await userEvent.click(getButton('Move up: Squats'));

  expect(getRoutines()).toEqual([buildRoutine({ exerciseIds: ['push', 'squat', 'row'] })]);
  expect(getRows().map((row) => row?.slice(0, 4))).toEqual(['1Pus', '2Squ', '3Doo']);
  expect(screen.getByText('Squats: place 2 of 3.')).toBeVisible();
  expect(getButton('Move up: Squats')).toHaveFocus();
});

test('forgets the announced place when the routine is changed in the form', async () => {
  openDetails(buildRoutine({ exerciseIds: ['push', 'row', 'squat'] }));
  await userEvent.click(getButton('Move down: Push-ups'));
  await userEvent.click(getButton('Edit: Monday'));
  await userEvent.click(screen.getByRole('checkbox', { name: 'Push-ups' }));
  await userEvent.click(getButton('Save routine'));

  expect(screen.queryByText(/place \d/)).not.toBeInTheDocument();
});

test('follows a moved exercise that another tab moves again', async () => {
  openDetails(buildRoutine({ exerciseIds: ['push', 'row', 'squat'] }));
  await userEvent.click(getButton('Move down: Push-ups'));
  act(() => saveRoutine(buildRoutine({ exerciseIds: ['row', 'squat', 'push'] })));

  expect(screen.getByText('Push-ups: place 3 of 3.')).toBeVisible();
});

test('keeps the focus on the moved exercise at both ends of the list', async () => {
  openDetails(buildRoutine({ exerciseIds: ['push', 'row', 'squat'] }));
  getButton('Move up: Door Frame Rows').focus();
  await userEvent.keyboard('{Enter}');
  expect(getButton('Move up: Door Frame Rows')).toBeDisabled();
  expect(getButton('Move down: Door Frame Rows')).toHaveFocus();

  await userEvent.keyboard('{Enter}{Enter}');
  expect(getRoutines()[0]?.exerciseIds).toEqual(['push', 'squat', 'row']);
  expect(getButton('Move down: Door Frame Rows')).toBeDisabled();
  expect(getButton('Move up: Door Frame Rows')).toHaveFocus();
});

test('has no controls for the order of one exercise', () => {
  openDetails(buildRoutine({ exerciseIds: ['run'] }));

  expect(screen.queryByRole('button', { name: /^Move/ })).not.toBeInTheDocument();
});

test('keeps the new order and says that it will not be remembered when storing is not allowed', async () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('Denied', 'QuotaExceededError');
  });
  openDetails(buildRoutine());
  await userEvent.click(getButton('Move up: Squats'));

  expect(getRoutines()[0]?.exerciseIds).toEqual(['squat', 'push']);
  expect(screen.getByText(/will be gone after you close the page/)).toBeVisible();
});

test('is shown in Polish', async () => {
  openDetails(buildRoutine(), 'pl');
  await userEvent.click(getButton('Przesuń wyżej: Przysiady'));

  expect(screen.getByText('Przysiady: miejsce 1 z 2.')).toBeVisible();
});
