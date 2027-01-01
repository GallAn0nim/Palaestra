import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { LanguageProvider } from '@/i18n/LanguageProvider';
import { applyDefaults } from '@/settings/settings';
import { buildRoutine, OWN_DURATIONS } from './fixtures/buildRoutine';
import type { Routine } from './routine';
import { RoutineDialog } from './RoutineDialog';

const onSave = vi.fn<(routine: Routine) => void>();

beforeEach(() => {
  onSave.mockReset();
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['en']);
});

afterEach(() => {
  vi.restoreAllMocks();
});

function openForm(routine?: Routine) {
  render(
    <LanguageProvider>
      <RoutineDialog routine={routine} generalDurations={applyDefaults({}, false)} onSave={onSave} onClose={() => {}} />
    </LanguageProvider>,
  );
}

function getField(name: string | RegExp) {
  return screen.getByRole('textbox', { name });
}

async function choose(name: string) {
  await userEvent.click(screen.getByRole('checkbox', { name }));
}

async function save() {
  await userEvent.click(screen.getByRole('button', { name: 'Save routine' }));
}

test('saves the trimmed name and the exercises of a new routine in the order of the catalogue', async () => {
  openForm();
  await userEvent.type(getField('Name'), ' Monday ');
  await choose('Squats');
  await choose('Push-ups');
  await save();

  expect(onSave).toHaveBeenCalledExactlyOnceWith({
    id: expect.any(String),
    name: 'Monday',
    exerciseIds: ['push', 'squat'],
  });
});

test('puts an added exercise after the others, which keep their order', async () => {
  openForm(buildRoutine({ exerciseIds: ['squat', 'row'] }));
  await choose('Push-ups');
  await save();

  expect(onSave).toHaveBeenCalledExactlyOnceWith(buildRoutine({ exerciseIds: ['squat', 'row', 'push'] }));
});

test('an exercise removed and added again returns to its place', async () => {
  openForm(buildRoutine({ exerciseIds: ['squat', 'row'] }));
  await choose('Squats');
  await choose('Squats');
  await save();

  expect(onSave).toHaveBeenCalledExactlyOnceWith(buildRoutine({ exerciseIds: ['squat', 'row'] }));
});

test.each(['', '   '])('asks for a name instead of "%s" and saves nothing', async (name) => {
  openForm(buildRoutine());
  await userEvent.clear(getField('Name'));
  await userEvent.type(getField('Name'), name || '{Backspace}');
  await save();

  expect(onSave).not.toHaveBeenCalled();
  expect(getField('Name')).toHaveAccessibleDescription('Enter a name of up to 40 characters.');
  expect(getField('Name')).toHaveFocus();

  await userEvent.type(getField('Name'), 'Friday');
  expect(getField('Name')).toBeValid();
});

test('counts only the characters of the name, without spaces around it', async () => {
  openForm(buildRoutine());
  await userEvent.clear(getField('Name'));
  await userEvent.type(getField('Name'), ` ${'a'.repeat(41)}`);
  await save();
  expect(onSave).not.toHaveBeenCalled();
  expect(getField('Name')).toHaveAccessibleDescription('Enter a name of up to 40 characters.');

  await userEvent.type(getField('Name'), '{Backspace} ');
  await save();
  expect(onSave).toHaveBeenCalledExactlyOnceWith(buildRoutine({ name: 'a'.repeat(40) }));
});

test('asks for an exercise, keeps the name and saves nothing', async () => {
  openForm();
  await userEvent.type(getField('Name'), 'Monday');
  await save();

  expect(onSave).not.toHaveBeenCalled();
  expect(screen.getByRole('group', { name: 'Exercises' })).toHaveAccessibleDescription('Choose at least one exercise.');
  expect(screen.getByRole('checkbox', { name: 'Push-ups' })).toHaveFocus();
  expect(getField('Name')).toHaveValue('Monday');
});

test('shows the general durations as unavailable until own ones are turned on', async () => {
  openForm(buildRoutine());
  expect(getField(/Strength rest/)).toBeDisabled();
  expect(getField(/Strength rest/)).toHaveValue('90');

  await choose('Own durations');
  await userEvent.clear(getField(/Strength rest/));
  await userEvent.type(getField(/Strength rest/), '60');
  await save();

  expect(onSave).toHaveBeenCalledExactlyOnceWith(
    buildRoutine({
      durations: {
        strengthRestSeconds: 60,
        transitionSeconds: 8,
        preparationSeconds: 10,
        runMinutes: 25,
        walkMinutes: 5,
      },
    }),
  );
});

test('follows the general durations again after own ones are turned off', async () => {
  openForm(buildRoutine({ durations: OWN_DURATIONS }));
  expect(getField(/Strength rest/)).toHaveValue('60');
  await choose('Own durations');
  expect(getField(/Strength rest/)).toHaveValue('90');
  await save();

  expect(onSave).toHaveBeenCalledExactlyOnceWith(buildRoutine());
});

test('explains the range of a wrong duration and saves nothing', async () => {
  openForm(buildRoutine({ durations: OWN_DURATIONS }));
  await userEvent.clear(getField(/Strength rest/));
  await userEvent.type(getField(/Strength rest/), '5');
  await save();

  expect(onSave).not.toHaveBeenCalled();
  expect(screen.getByRole('alert')).toHaveTextContent('Enter a whole number from 10 to 300 s.');
  expect(getField(/Strength rest/)).toHaveFocus();
});

test('saves a duration also when the form is sent before its field is left', async () => {
  openForm(buildRoutine({ durations: OWN_DURATIONS }));
  fireEvent.change(getField(/Strength rest/), { target: { value: '45' } });
  fireEvent.submit(getField(/Strength rest/));

  expect(onSave).toHaveBeenCalledExactlyOnceWith(
    buildRoutine({ durations: { ...OWN_DURATIONS, strengthRestSeconds: 45 } }),
  );
});

test('turning own durations off forgets a wrong number', async () => {
  openForm(buildRoutine({ durations: OWN_DURATIONS }));
  await userEvent.clear(getField(/Strength rest/));
  await choose('Own durations');

  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  await save();
  expect(onSave).toHaveBeenCalledExactlyOnceWith(buildRoutine());
});
