import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import { LanguageProvider } from '@/i18n/LanguageProvider';
import { applyDefaults } from '@/settings/settings';
import { StartPage } from './StartPage';
import { useSelection } from './useSelection';

function Example({ onStart }: { onStart: () => void }) {
  const { selected, changeSelection } = useSelection();

  return (
    <StartPage
      selected={selected}
      settings={applyDefaults({}, false)}
      onChangeSelection={changeSelection}
      onChangeSettings={() => {}}
      onStart={onStart}
    />
  );
}

function openStartPage(browserLanguage = 'en') {
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue([browserLanguage]);
  const onStart = vi.fn();
  render(
    <LanguageProvider>
      <Example onStart={onStart} />
    </LanguageProvider>,
  );

  return { onStart };
}

function getPlan() {
  return within(screen.getByRole('region', { name: /Session plan|Plan sesji/ }));
}

test('shows three groups with 5, 7 and 2 exercises and their doses', () => {
  openStartPage();

  const counts = ['Strength', 'Mobility', 'Cardio'].map(
    (name) => within(screen.getByRole('region', { name })).getAllByRole('checkbox').length,
  );
  expect(counts).toEqual([5, 7, 2]);
  expect(screen.getByRole('checkbox', { name: 'Downward Dog' })).toHaveAccessibleDescription('45–60 s');
});

test('plans the strength exercises on the first visit', () => {
  openStartPage();

  expect(getPlan().getByText('5 exercises')).toBeVisible();
  expect(getPlan().getByText('15 stages')).toBeVisible();
  expect(getPlan().getByText(/About 22 min .* comes on top/)).toBeVisible();
});

test('replaces the selection with a preset and marks it as active', async () => {
  openStartPage();
  await userEvent.click(screen.getByRole('button', { name: 'Mobility' }));

  expect(getPlan().getByText('7 exercises')).toBeVisible();
  expect(screen.getByRole('button', { name: 'Mobility' })).toHaveAttribute('aria-pressed', 'true');

  await userEvent.click(screen.getByRole('checkbox', { name: 'Cat-Cow' }));
  expect(screen.getByRole('button', { name: 'Mobility' })).toHaveAttribute('aria-pressed', 'false');
});

test('explains what to do and cannot start when nothing is selected', async () => {
  const { onStart } = openStartPage();
  await userEvent.click(screen.getByRole('button', { name: 'Clear' }));

  expect(getPlan().getByText(/Choose exercises from the list/)).toBeVisible();
  expect(screen.getByRole('button', { name: 'Start workout' })).toBeDisabled();
  expect(screen.getByRole('button', { name: 'Start' })).toBeDisabled();
  expect(onStart).not.toHaveBeenCalled();
});

test('removes an exercise from the plan', async () => {
  openStartPage();
  await userEvent.click(screen.getByRole('button', { name: 'Remove from session: Push-ups' }));

  expect(screen.getByRole('checkbox', { name: 'Push-ups' })).not.toBeChecked();
  expect(screen.getByRole('heading', { name: 'Session plan' })).toHaveFocus();
});

test('shows the details without changing the selection and can add the exercise', async () => {
  openStartPage();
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
  openStartPage('pl');
  expect(getPlan().getByText('5 ćwiczeń')).toBeVisible();

  await userEvent.click(screen.getByRole('checkbox', { name: 'Pompki' }));
  await userEvent.click(screen.getByRole('checkbox', { name: 'Przysiady' }));
  expect(getPlan().getByText('3 ćwiczenia')).toBeVisible();

  await userEvent.click(screen.getByRole('checkbox', { name: 'Hollow Hold' }));
  await userEvent.click(screen.getByRole('checkbox', { name: 'Zwis na drążku' }));
  expect(getPlan().getByText('1 ćwiczenie')).toBeVisible();
});
