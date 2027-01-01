import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { buildDoneStage, buildWorkout } from '@/history/fixtures/buildWorkout';
import type { Workout } from '@/history/workout';
import { LanguageProvider } from '@/i18n/LanguageProvider';
import { MonthCalendar } from './MonthCalendar';
import { getMonthMarks } from './monthMarks';

const TODAY = '2027-01-15';

beforeEach(() => {
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['en']);
});

afterEach(() => {
  vi.restoreAllMocks();
});

function openCalendar({ month = '2027-01', workouts = [] }: { month?: string; workouts?: Workout[] } = {}) {
  const onChooseDay = vi.fn();
  const onOpenMonth = vi.fn();
  render(
    <LanguageProvider>
      <MonthCalendar
        month={month}
        today={TODAY}
        chosenDay={undefined}
        marks={getMonthMarks(workouts, month)}
        onChooseDay={onChooseDay}
        onOpenMonth={onOpenMonth}
      />
    </LanguageProvider>,
  );

  return { onChooseDay, onOpenMonth };
}

function getDay(name: string | RegExp) {
  return within(screen.getByRole('grid', { name: 'January 2027' })).getByRole('button', { name });
}

test('describes a day with its date, groups and number of workouts', () => {
  openCalendar({
    workouts: [
      buildWorkout('2027-01-12', [buildDoneStage('push')]),
      buildWorkout('2027-01-12', [buildDoneStage('cat')]),
    ],
  });

  expect(getDay('January 12, 2027, Strength, Mobility, 2 workouts')).toBeVisible();
  expect(getDay('January 13, 2027, no workouts')).toBeVisible();
});

test('explains the marks in a legend', () => {
  openCalendar();
  const legend = within(screen.getByRole('list', { name: 'Marks' }));

  expect(legend.getAllByRole('listitem').map(({ textContent }) => textContent)).toEqual([
    'Strength',
    'Mobility',
    'Cardio',
  ]);
});

test('marks today and does not offer later days or months', () => {
  openCalendar();

  expect(getDay(/^January 15, 2027/)).toHaveAttribute('aria-current', 'date');
  expect(getDay(/^January 16, 2027/)).toBeDisabled();
  expect(screen.getByRole('button', { name: 'Next month' })).toBeDisabled();
  expect(screen.queryByRole('button', { name: 'Today' })).not.toBeInTheDocument();
});

test('leads to the neighbouring months and back to the current one', async () => {
  const { onOpenMonth } = openCalendar({ month: '2026-12' });

  for (const name of ['Previous month', 'Next month', 'Today']) {
    await userEvent.click(screen.getByRole('button', { name }));
  }

  expect(onOpenMonth.mock.calls).toEqual([['2026-11'], ['2027-01'], ['2027-01']]);
});

test('has one tab stop, and arrow keys, Home and End move between available days', async () => {
  const { onChooseDay } = openCalendar();
  getDay(/^January 15, 2027/).focus();

  await userEvent.keyboard('{ArrowRight}');
  expect(getDay(/^January 15, 2027/)).toHaveFocus();
  await userEvent.keyboard('{ArrowUp}{Home}');
  expect(getDay(/^January 4, 2027/)).toHaveFocus();
  await userEvent.keyboard('{End}');
  expect(getDay(/^January 10, 2027/)).toHaveFocus();
  await userEvent.keyboard('{ArrowRight}{Enter}');

  expect(onChooseDay.mock.calls).toEqual([['2027-01-11']]);
  const tabStops = screen
    .getAllByRole('button', { name: /January \d+, 2027/ })
    .filter((button) => button.getAttribute('tabindex') === '0');
  expect(tabStops).toEqual([getDay(/^January 11, 2027/)]);
});

test('Home and End stop at the first and last available day of a week that is cut off', async () => {
  openCalendar();
  getDay(/^January 12, 2027/).focus();
  await userEvent.keyboard('{End}');
  expect(getDay(/^January 15, 2027/)).toHaveFocus();

  getDay(/^January 2, 2027/).focus();
  await userEvent.keyboard('{Home}');
  expect(getDay(/^January 1, 2027/)).toHaveFocus();
});
