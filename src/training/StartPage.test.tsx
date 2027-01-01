import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, test, vi } from 'vitest';
import { buildDoneStage, buildWorkout } from '@/history/fixtures/buildWorkout';
import type { Workout } from '@/history/workout';
import * as workoutStore from '@/history/workoutStore';
import { LanguageProvider } from '@/i18n/LanguageProvider';
import { applyDefaults, type SettingsChoices } from '@/settings/settings';
import { StartPage } from './StartPage';
import { useSelection } from './useSelection';

type ExampleProps = { choices: SettingsChoices; onStart: () => void };

function Example({ choices, onStart }: ExampleProps) {
  const { selected, changeSelection } = useSelection();

  return (
    <StartPage
      selected={selected}
      settings={applyDefaults(choices, false)}
      routines={[]}
      chosenRoutine={undefined}
      onChangeSelection={changeSelection}
      onChooseExercises={changeSelection}
      onChooseRoutine={() => {}}
      onChangeSettings={() => {}}
      settingsClosedCount={0}
      onStart={onStart}
    />
  );
}

/** The exercises appear once the history is read. */
async function openStartPage(browserLanguage = 'en', choices: SettingsChoices = { hasWeeklyTargets: true }) {
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue([browserLanguage]);
  const onStart = vi.fn();
  render(
    <LanguageProvider>
      <Example choices={choices} onStart={onStart} />
    </LanguageProvider>,
  );

  await screen.findAllByRole('checkbox');

  return { onStart };
}

afterEach(() => {
  vi.restoreAllMocks();
});

function getPlan() {
  return within(screen.getByRole('region', { name: /Session plan|Plan sesji/ }));
}

test('shows three groups with 5, 7 and 2 exercises and their doses', async () => {
  await openStartPage();

  const counts = ['Strength', 'Mobility', 'Cardio'].map(
    (name) => within(screen.getByRole('region', { name })).getAllByRole('checkbox').length,
  );
  expect(counts).toEqual([5, 7, 2]);
  expect(screen.getByRole('checkbox', { name: 'Downward Dog' })).toHaveAccessibleDescription('45–60 s');
});

test('plans the strength exercises on the first visit', async () => {
  await openStartPage();

  expect(getPlan().getByText('5 exercises')).toBeVisible();
  expect(getPlan().getByText('15 stages')).toBeVisible();
  expect(getPlan().getByText(/About 22 min .* comes on top/)).toBeVisible();
});

async function press(name: string) {
  await userEvent.click(screen.getByRole('button', { name }));
}

function getActivePresets() {
  return within(screen.getByRole('region', { name: 'Presets' }))
    .getAllByRole('button', { pressed: true })
    .map((button) => button.textContent);
}

test('adds a second group and removes the first one again', async () => {
  await openStartPage();
  await press('Cardio');

  expect(getPlan().getByText('7 exercises')).toBeVisible();
  expect(getActivePresets()).toEqual(['Strength', 'Cardio']);

  await press('Strength');
  expect(getPlan().getByText('2 exercises')).toBeVisible();
  expect(getActivePresets()).toEqual(['Cardio']);
});

test('keeps the other groups marked when an exercise of one is removed', async () => {
  await openStartPage();
  await press('Mobility');
  await userEvent.click(screen.getByRole('checkbox', { name: 'Cat-Cow' }));

  expect(getActivePresets()).toEqual(['Strength']);
});

test('selects everything and removes it again', async () => {
  await openStartPage();
  await press('Everything');

  expect(getPlan().getByText('14 exercises')).toBeVisible();
  expect(getActivePresets()).toEqual(['Strength', 'Mobility', 'Cardio', 'Everything']);

  await press('Everything');
  expect(getPlan().getByText(/Choose exercises from the list/)).toBeVisible();
});

test('explains what to do and cannot start when nothing is selected', async () => {
  const { onStart } = await openStartPage();
  await userEvent.click(screen.getByRole('button', { name: 'Clear' }));

  expect(getPlan().getByText(/Choose exercises from the list/)).toBeVisible();
  expect(screen.getByRole('button', { name: 'Start workout' })).toBeDisabled();
  expect(screen.getByRole('button', { name: 'Start' })).toBeDisabled();
  expect(onStart).not.toHaveBeenCalled();
});

test('removes an exercise from the plan', async () => {
  await openStartPage();
  await userEvent.click(screen.getByRole('button', { name: 'Remove from session: Push-ups' }));

  expect(screen.getByRole('checkbox', { name: 'Push-ups' })).not.toBeChecked();
  expect(screen.getByRole('heading', { name: 'Session plan' })).toHaveFocus();
});

test('shows the details without changing the selection and can add the exercise', async () => {
  await openStartPage();
  await userEvent.click(screen.getByRole('button', { name: 'Details: Couch Stretch' }));

  const details = within(screen.getByRole('dialog', { name: 'Couch Stretch' }));
  expect(details.getByText('45–60 s / side')).toBeVisible();
  expect(details.getByText('50 s per side')).toBeVisible();
  expect(details.getAllByRole('listitem')).toHaveLength(3);
  expect(screen.getByRole('checkbox', { name: 'Couch Stretch' })).not.toBeChecked();

  await userEvent.click(details.getByRole('button', { name: 'Add to session' }));
  expect(screen.getByRole('checkbox', { name: 'Couch Stretch' })).toBeChecked();
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

test('uses the right Polish forms for the number of exercises', async () => {
  await openStartPage('pl');
  expect(getPlan().getByText('5 ćwiczeń')).toBeVisible();

  await userEvent.click(screen.getByRole('checkbox', { name: 'Pompki' }));
  await userEvent.click(screen.getByRole('checkbox', { name: 'Przysiady' }));
  expect(getPlan().getByText('3 ćwiczenia')).toBeVisible();

  await userEvent.click(screen.getByRole('checkbox', { name: 'Hollow Hold' }));
  await userEvent.click(screen.getByRole('checkbox', { name: 'Zwis na drążku' }));
  expect(getPlan().getByText('1 ćwiczenie')).toBeVisible();
});

function getStartBar() {
  return within(screen.getByRole('button', { name: 'Start' }).parentElement ?? document.body);
}

test('shows the same time in the start bar as in the plan', async () => {
  await openStartPage();
  await press('Clear');
  await press('Mobility');

  expect(getPlan().getByText(/^About 9 min with/)).toBeVisible();
  expect(getStartBar().getByText('7 exercises')).toBeInTheDocument();
  expect(getStartBar().getByText('About 9 min')).toBeInTheDocument();
});

test('says in the start bar that the time of sets comes on top', async () => {
  await openStartPage();

  expect(getStartBar().getByText('5 exercises')).toBeInTheDocument();
  expect(getStartBar().getByText('About 22 min + time of sets')).toBeInTheDocument();
});

test('shows no time in the start bar when nothing is selected', async () => {
  await openStartPage();
  await userEvent.click(screen.getByRole('button', { name: 'Clear' }));

  expect(getStartBar().getByText('0 exercises')).toBeInTheDocument();
  expect(getStartBar().queryByText(/min/)).not.toBeInTheDocument();
});

test('shows no progress of the week before the first workout', async () => {
  await openStartPage();

  expect(screen.queryByRole('region', { name: 'This week' })).not.toBeInTheDocument();
  expect(screen.queryByText(/Suggestion/)).not.toBeInTheDocument();
});

test('shows no progress of the week when the history cannot be read, and can still start', async () => {
  vi.spyOn(workoutStore, 'getAllWorkouts').mockRejectedValue(new DOMException('Denied', 'InvalidStateError'));
  const { onStart } = await openStartPage();
  await userEvent.click(screen.getByRole('button', { name: 'Start workout' }));

  expect(screen.queryByRole('region', { name: 'This week' })).not.toBeInTheDocument();
  expect(onStart).toHaveBeenCalledOnce();
});

test('shows nothing but the title until the history is read, so nothing moves afterwards', async () => {
  let finishReading = (_workouts: Workout[]) => {};
  vi.spyOn(workoutStore, 'getAllWorkouts').mockReturnValue(
    new Promise((resolve) => {
      finishReading = resolve;
    }),
  );
  const opening = openStartPage();
  expect(screen.getByRole('heading', { level: 1 })).toBeVisible();
  expect(screen.queryByRole('button')).not.toBeInTheDocument();

  finishReading([buildWorkout('2027-01-12', [buildDoneStage('cat')])]);
  await opening;
  expect(screen.getByRole('region', { name: 'This week' })).toBeVisible();
});

test('shows neither the week nor a suggestion when the weekly targets are switched off', async () => {
  vi.spyOn(workoutStore, 'getAllWorkouts').mockResolvedValue([buildWorkout('2027-01-12', [buildDoneStage('cat')])]);
  await openStartPage('en', {});

  expect(screen.queryByRole('region', { name: 'This week' })).not.toBeInTheDocument();
  expect(screen.queryByText(/Suggestion/)).not.toBeInTheDocument();
});
