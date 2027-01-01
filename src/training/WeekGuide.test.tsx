import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { ExerciseId } from '@/exercises/exercises';
import { buildDoneStage, buildWorkout } from '@/history/fixtures/buildWorkout';
import type { Workout } from '@/history/workout';
import { LanguageProvider } from '@/i18n/LanguageProvider';
import { getPresetExercises, toggleExercise, togglePreset } from './selection';
import { useSelection } from './useSelection';
import { WeekGuide } from './WeekGuide';

const MONDAY = '2027-01-11';
const TUESDAY = '2027-01-12';
const WEDNESDAY = '2027-01-13';

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['en']);
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

function train(day: string, ...exerciseIds: ExerciseId[]) {
  return buildWorkout(
    day,
    exerciseIds.map((exerciseId) => buildDoneStage(exerciseId)),
  );
}

function Example({ workouts }: { workouts: readonly Workout[] }) {
  const { selected, changeSelection } = useSelection();

  return (
    <>
      <WeekGuide workouts={workouts} selected={selected} onChooseExercises={changeSelection} />
      <output aria-label="Selected">{selected.map(({ id }) => id).join(' ')}</output>
    </>
  );
}

function openGuide(now: string, workouts: readonly Workout[]) {
  vi.setSystemTime(new Date(now));
  render(
    <LanguageProvider>
      <Example workouts={workouts} />
    </LanguageProvider>,
  );
}

function getDays() {
  return within(screen.getByRole('region', { name: 'This week' }))
    .getAllByRole('listitem')
    .map((item) => item.textContent);
}

test('shows the days of each group against the targets', () => {
  openGuide(`${WEDNESDAY}T18:00:00`, [train(MONDAY, 'push'), train(TUESDAY, 'cat')]);

  expect(getDays()).toEqual(['Strength1 of 2 days', 'Mobility1 of 3 days', 'Cardio0 of 1 days']);
});

test('changes the selection only when the suggestion is accepted, and then marks it as chosen', async () => {
  localStorage.setItem('palaestra:selection', JSON.stringify(toggleExercise('push', []).map(({ id }) => id)));
  openGuide(`${WEDNESDAY}T18:00:00`, [train(MONDAY, 'push', 'cat', 'run')]);
  const suggestion = screen.getByRole('button', { name: 'Suggestion for today: Mobility' });
  expect(screen.getByRole('status', { name: 'Selected' })).toHaveTextContent(/^push$/);
  expect(suggestion).toHaveAttribute('aria-pressed', 'false');

  await userEvent.click(suggestion);
  expect(screen.getByRole('status', { name: 'Selected' })).toHaveTextContent(
    /^cat thread dog couch deep horse ninety$/,
  );
  expect(suggestion).toHaveAttribute('aria-pressed', 'true');
  expect(suggestion).toHaveFocus();
});

test('leaves only the suggested group when it was selected among others', async () => {
  const strengthAndMobility = togglePreset('mobility', getPresetExercises('strength'));
  localStorage.setItem('palaestra:selection', JSON.stringify(strengthAndMobility.map(({ id }) => id)));
  openGuide(`${WEDNESDAY}T18:00:00`, [train(MONDAY, 'push', 'cat', 'run')]);
  const suggestion = screen.getByRole('button', { name: 'Suggestion for today: Mobility' });
  expect(suggestion).toHaveAttribute('aria-pressed', 'false');

  await userEvent.click(suggestion);
  expect(screen.getByRole('status', { name: 'Selected' })).toHaveTextContent(
    /^cat thread dog couch deep horse ninety$/,
  );
  expect(suggestion).toHaveAttribute('aria-pressed', 'true');
});

test('says that the part of today is done', () => {
  openGuide(`${WEDNESDAY}T18:00:00`, [train(MONDAY, 'push', 'run'), train(TUESDAY, 'push'), train(WEDNESDAY, 'cat')]);

  expect(screen.getByText('Everything for today is done.')).toBeVisible();
  expect(screen.queryByRole('button')).not.toBeInTheDocument();
});

test('says that the week is complete', () => {
  openGuide(`${WEDNESDAY}T18:00:00`, [
    train(MONDAY, 'push', 'cat', 'run'),
    train(TUESDAY, 'push', 'cat'),
    train(WEDNESDAY, 'cat'),
  ]);

  expect(screen.getByText('All targets of this week are reached.')).toBeVisible();
  expect(screen.queryByRole('button')).not.toBeInTheDocument();
});

test('starts again from 0 when Monday comes while the page stays visible', () => {
  openGuide('2027-01-17T23:59:30', [train(MONDAY, 'push')]);
  expect(getDays()[0]).toBe('Strength1 of 2 days');

  act(() => {
    vi.advanceTimersByTime(60_000);
  });
  expect(getDays()[0]).toBe('Strength0 of 2 days');
});
