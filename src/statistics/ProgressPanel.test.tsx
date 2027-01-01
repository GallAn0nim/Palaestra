import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { buildDoneStage, buildPushUps, buildWorkout } from '@/history/fixtures/buildWorkout';
import type { Workout } from '@/history/workout';
import { LanguageProvider } from '@/i18n/LanguageProvider';
import { ProgressPanel } from './ProgressPanel';

beforeEach(() => {
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['en']);
});

afterEach(() => {
  vi.restoreAllMocks();
});

function openPanel(workouts: Workout[]) {
  render(
    <LanguageProvider>
      <ProgressPanel workouts={workouts} />
    </LanguageProvider>,
  );
}

function getHeights(): number[] {
  const dots = [...screen.getByRole('img').querySelectorAll('circle')];

  return dots.map((dot) => Number(dot.getAttribute('cy')));
}

test('draws the best set of each workout and lists the same values as text', async () => {
  openPanel([
    buildPushUps('2027-01-10', [8, 10]),
    buildPushUps('2027-01-12', [12, 9]),
    buildPushUps('2027-01-14', [14]),
  ]);

  const [first, second, third, ...others] = getHeights();
  expect(others).toEqual([]);
  expect(first).toBeGreaterThan(second ?? 0);
  expect(second).toBeGreaterThan(third ?? 0);

  await userEvent.click(screen.getByText('Show values'));
  const rows = within(screen.getByRole('table')).getAllByRole('row').slice(1);
  expect(rows.map(({ textContent }) => textContent)).toEqual([
    'January 10, 202710 repetitions',
    'January 12, 202712 repetitions',
    'January 14, 202714 repetitions',
  ]);
});

test('draws equal values as a level line', () => {
  openPanel([buildPushUps('2027-01-10', [10]), buildPushUps('2027-01-12', [10])]);

  expect(new Set(getHeights()).size).toBe(1);
});

test('shows a single value with a note instead of a chart', () => {
  openPanel([buildPushUps('2027-01-10', [10])]);

  expect(screen.getByText('10 repetitions')).toBeVisible();
  expect(screen.getByText(/Progress will appear after the next workout/)).toBeVisible();
  expect(screen.queryByRole('img')).not.toBeInTheDocument();
});

test('starts with the first exercise that has values, and shows the longest holds of another', async () => {
  openPanel([
    buildWorkout('2027-01-10', [
      buildDoneStage('squat', { reps: 20 }),
      buildDoneStage('hang', { number: 1, seconds: 30 }),
      buildDoneStage('hang', { number: 2, seconds: 75 }),
    ]),
  ]);
  const choice = screen.getByRole('combobox', { name: 'Exercise' });
  expect(choice).toHaveDisplayValue('Squats');

  await userEvent.selectOptions(choice, 'Bar Hang');
  expect(screen.getByText('1 min 15 s')).toBeVisible();
  await userEvent.selectOptions(choice, 'Push-ups');
  expect(screen.getByText('There are no recorded results of this exercise yet.')).toBeVisible();
});
