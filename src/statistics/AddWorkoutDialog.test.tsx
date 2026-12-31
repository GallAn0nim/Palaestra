import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { deleteWorkout, getAllWorkouts } from '@/history/workoutStore';
import { LanguageProvider } from '@/i18n/LanguageProvider';
import { AddWorkoutDialog } from './AddWorkoutDialog';

beforeEach(async () => {
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['en']);

  for (const { id } of await getAllWorkouts()) {
    await deleteWorkout(id);
  }
});

afterEach(() => {
  vi.restoreAllMocks();
});

function openForm() {
  const onSaved = vi.fn();
  render(
    <LanguageProvider>
      <AddWorkoutDialog initialDay="2027-01-14" today="2027-01-15" onSaved={onSaved} onClose={() => {}} />
    </LanguageProvider>,
  );

  return onSaved;
}

function getField(name: string) {
  return screen.getByRole('textbox', { name });
}

async function save() {
  await userEvent.click(screen.getByRole('button', { name: 'Add workout' }));
}

test('saves a workout with the repetitions that were typed', async () => {
  const onSaved = openForm();
  await userEvent.type(getField('Total time (min)'), '25');
  await userEvent.click(screen.getByRole('checkbox', { name: 'Push-ups' }));
  await userEvent.type(getField('Set 1'), '12');
  await userEvent.type(getField('Set 3'), '9');
  await save();

  await vi.waitFor(() => expect(onSaved).toHaveBeenCalledExactlyOnceWith('2027-01-14'));
  expect(await getAllWorkouts()).toMatchObject([
    { source: 'manual', date: '2027-01-14', activeSeconds: 1500, stages: [{ reps: 12 }, { number: 2 }, { reps: 9 }] },
  ]);
});

test('explains a future day next to its field and saves nothing', async () => {
  openForm();
  await userEvent.type(getField('Total time (min)'), '30');
  await userEvent.click(screen.getByRole('checkbox', { name: 'Easy Run or Run-Walk' }));
  const day = screen.getByLabelText('Day');
  fireEvent.change(day, { target: { value: '2027-01-16' } });
  await save();

  expect(day).toHaveAccessibleDescription(/has not come yet/);
  expect(day).toHaveFocus();
  expect(await getAllWorkouts()).toEqual([]);

  fireEvent.change(day, { target: { value: '2027-01-15' } });
  expect(day).toBeValid();
  expect(day).not.toHaveAccessibleDescription();
});

test('asks for an exercise and keeps the day and the time', async () => {
  openForm();
  await userEvent.type(getField('Total time (min)'), '30');
  await save();

  expect(screen.getByRole('group', { name: 'Exercises' })).toHaveAccessibleDescription(/Choose at least one exercise/);
  expect(screen.getByRole('checkbox', { name: 'Push-ups' })).toHaveFocus();
  expect(screen.getByLabelText('Day')).toHaveValue('2027-01-14');
  expect(getField('Total time (min)')).toHaveValue('30');
});

test('checks a field when it is left, not while typing', async () => {
  openForm();
  const minutes = getField('Total time (min)');
  await userEvent.type(minutes, '900');
  expect(minutes).not.toHaveAccessibleDescription();

  await userEvent.tab();
  expect(minutes).toHaveAccessibleDescription('Enter a whole number from 1 to 600.');
});

test('stays open with everything entered when saving fails, and tries again with the same workout', async () => {
  const saving = vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(() => {
    throw new DOMException('No space left', 'QuotaExceededError');
  });
  const onSaved = openForm();
  await userEvent.type(getField('Total time (min)'), '30');
  await userEvent.click(screen.getByRole('checkbox', { name: 'Easy Run or Run-Walk' }));
  await save();

  expect(await screen.findByRole('alert')).toHaveTextContent('did not store the workout');
  expect(onSaved).not.toHaveBeenCalled();
  expect(getField('Total time (min)')).toHaveValue('30');
  expect(screen.getByRole('checkbox', { name: 'Easy Run or Run-Walk' })).toBeChecked();

  saving.mockRestore();
  await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
  await vi.waitFor(() => expect(onSaved).toHaveBeenCalledOnce());
  expect(await getAllWorkouts()).toHaveLength(1);
});

test('says that the time of a run is not recorded when other exercises are chosen too', async () => {
  openForm();
  await userEvent.click(screen.getByRole('checkbox', { name: 'Easy Run or Run-Walk' }));
  expect(screen.queryByText(/add it as its own workout/)).not.toBeInTheDocument();

  await userEvent.click(screen.getByRole('checkbox', { name: 'Cat-Cow' }));
  expect(screen.getByText(/add it as its own workout/)).toBeVisible();
});

test('explains a missing exercise also when the form is sent from another field', async () => {
  openForm();
  const minutes = getField('Total time (min)');
  await userEvent.type(minutes, '30');
  fireEvent.submit(minutes);

  expect(screen.getByRole('checkbox', { name: 'Push-ups' })).toHaveFocus();
  expect(screen.getByText('Choose at least one exercise.')).toBeVisible();
});

test('does not offer a failed workout as a file after the form was changed', async () => {
  vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(() => {
    throw new DOMException('No space left', 'QuotaExceededError');
  });
  openForm();
  await userEvent.type(getField('Total time (min)'), '30');
  await userEvent.click(screen.getByRole('checkbox', { name: 'Cat-Cow' }));
  await save();
  await screen.findByRole('alert');
  await userEvent.type(getField('Total time (min)'), '5');

  expect(screen.queryByRole('button', { name: 'Save to file' })).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Add workout' })).toBeEnabled();
});
