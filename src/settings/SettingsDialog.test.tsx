import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { LanguageProvider } from '@/i18n/LanguageProvider';
import { SettingsDialog } from './SettingsDialog';
import { useSettings } from './useSettings';

beforeEach(() => {
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['en']);
});

afterEach(() => {
  vi.restoreAllMocks();
});

function Example() {
  const { settings, changeSettings, restoreDefaults } = useSettings();

  return (
    <SettingsDialog
      settings={settings}
      onChange={changeSettings}
      onRestoreDefaults={restoreDefaults}
      onClose={() => {}}
    />
  );
}

function openSettings() {
  return render(
    <LanguageProvider>
      <Example />
    </LanguageProvider>,
  );
}

async function enter(label: RegExp, text: string) {
  const field = screen.getByRole('textbox', { name: label });
  await userEvent.clear(field);
  await userEvent.type(field, text);
  await userEvent.tab();
}

test('remembers changes without a save action', async () => {
  const { unmount } = openSettings();
  await userEvent.click(screen.getByRole('checkbox', { name: 'Sounds' }));
  await enter(/Strength rest/, '60');

  unmount();
  openSettings();
  expect(screen.getByRole('checkbox', { name: 'Sounds' })).not.toBeChecked();
  expect(screen.getByRole('textbox', { name: /Strength rest/ })).toHaveValue('60');
  expect(screen.queryByText(/does not allow saving/)).not.toBeInTheDocument();
});

test('hides the weekly targets until they are switched on, and remembers the choice', async () => {
  const { unmount } = openSettings();
  expect(screen.getByRole('checkbox', { name: 'Weekly targets' })).not.toBeChecked();
  await userEvent.click(screen.getByRole('checkbox', { name: 'Weekly targets' }));

  unmount();
  openSettings();
  expect(screen.getByRole('checkbox', { name: 'Weekly targets' })).toBeChecked();
});

test('explains the allowed range and keeps the last correct value in use', async () => {
  const { unmount } = openSettings();
  await enter(/Strength rest/, '5');
  expect(screen.getByRole('alert')).toHaveTextContent('Enter a whole number from 10 to 300 s.');

  unmount();
  openSettings();
  expect(screen.getByRole('textbox', { name: /Strength rest/ })).toHaveValue('90');
});

test('restores durations, sounds, animations and hidden weekly targets but not the language', async () => {
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['pl']);
  openSettings();
  await userEvent.click(screen.getByRole('radio', { name: 'English' }));
  await enter(/Strength rest/, '60');
  await enter(/Walk or treadmill/, '999');
  await userEvent.click(screen.getByRole('checkbox', { name: 'Sounds' }));
  await userEvent.click(screen.getByRole('checkbox', { name: 'Animations' }));
  await userEvent.click(screen.getByRole('checkbox', { name: 'Weekly targets' }));
  await userEvent.click(screen.getByRole('button', { name: 'Restore defaults' }));

  expect(screen.getByRole('textbox', { name: /Strength rest/ })).toHaveValue('90');
  expect(screen.getByRole('textbox', { name: /Walk or treadmill/ })).toHaveValue('5');
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  expect(screen.getByRole('checkbox', { name: 'Sounds' })).toBeChecked();
  expect(screen.getByRole('checkbox', { name: 'Animations' })).toBeChecked();
  expect(screen.getByRole('checkbox', { name: 'Weekly targets' })).not.toBeChecked();
  expect(screen.getByRole('radio', { name: 'English' })).toBeChecked();
});

test('switches the language at once', async () => {
  openSettings();
  await userEvent.click(screen.getByRole('radio', { name: 'Polski' }));

  expect(screen.getByRole('dialog', { name: 'Ustawienia' })).toBeVisible();
});

test('keeps animations on after reopening when chosen against the system preference', async () => {
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (query) => Object.assign(new EventTarget(), { matches: true, media: query }) as MediaQueryList,
  );
  const { unmount } = openSettings();
  expect(screen.getByRole('checkbox', { name: 'Animations' })).not.toBeChecked();
  expect(document.documentElement).toHaveAttribute('data-animations', 'off');
  await userEvent.click(screen.getByRole('checkbox', { name: 'Animations' }));

  unmount();
  openSettings();
  expect(screen.getByRole('checkbox', { name: 'Animations' })).toBeChecked();
  expect(document.documentElement).toHaveAttribute('data-animations', 'on');
});

test('works and says that nothing is remembered when storing is not allowed', async () => {
  vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
    throw new DOMException('Denied', 'SecurityError');
  });
  openSettings();
  await enter(/Strength rest/, '60');

  expect(screen.getByRole('textbox', { name: /Strength rest/ })).toHaveValue('60');
  expect(screen.getByText(/does not allow saving/)).toBeVisible();
});
