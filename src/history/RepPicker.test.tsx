import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { LanguageProvider } from '@/i18n/LanguageProvider';
import { RepPicker } from './RepPicker';
import type { RepSuggestion } from './suggestReps';

beforeEach(() => {
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['en']);
});

afterEach(() => {
  vi.restoreAllMocks();
});

function Example({ suggestion }: { suggestion: RepSuggestion }) {
  const [reps, setReps] = useState<number>();

  return <RepPicker setName="Squats · Set 1 of 3" suggestion={suggestion} reps={reps} onChange={setReps} />;
}

function openPicker(suggestion: RepSuggestion) {
  render(
    <LanguageProvider>
      <Example suggestion={suggestion} />
    </LanguageProvider>,
  );
}

function getCountButtons() {
  return screen.getAllByRole('button').filter((button) => button.hasAttribute('aria-pressed'));
}

function getChosen() {
  return getCountButtons().filter((button) => button.getAttribute('aria-pressed') === 'true');
}

test('shows one button for every suggested count and marks the last one', () => {
  openPicker({ min: 8, max: 16, last: 12 });

  expect(screen.getByRole('group', { name: 'How many repetitions? Squats · Set 1 of 3' })).toBeVisible();
  expect(getCountButtons().map((button) => button.textContent?.trim())).toEqual([
    '8',
    '9',
    '10',
    '11',
    '12 last',
    '13',
    '14',
    '15',
    '16',
  ]);
});

test('has every other count up to 100 in the list', () => {
  openPicker({ min: 1, max: 15 });
  const options = screen.getAllByRole('option').map((option) => option.textContent);

  expect(options).toEqual(['–', ...Array.from({ length: 85 }, (_, index) => String(index + 16))]);
});

test('chooses with a tap, changes the choice from the list, and clears it', async () => {
  openPicker({ min: 8, max: 16, last: 12 });
  await userEvent.click(screen.getByRole('button', { name: '13' }));
  expect(getChosen()).toEqual([screen.getByRole('button', { name: '13' })]);

  await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Other count' }), '22');
  expect(getChosen()).toEqual([]);
  expect(screen.getByRole('combobox')).toHaveValue('22');

  await userEvent.click(screen.getByRole('button', { name: 'Clear count' }));
  expect(screen.getByRole('combobox')).toHaveValue('');
  expect(screen.getByRole('button', { name: 'Clear count' })).toBeDisabled();
});

test('works with the keyboard', async () => {
  openPicker({ min: 8, max: 16, last: 12 });
  await userEvent.tab();
  await userEvent.tab();
  await userEvent.keyboard('{Enter}');

  expect(getChosen()).toEqual([screen.getByRole('button', { name: '9' })]);
});
