import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeAll, expect, test, vi } from 'vitest';
import { deleteWorkout, saveWorkout } from '@/history/workoutStore';
import { LanguageProvider } from '@/i18n/LanguageProvider';
import { InstallSection } from './InstallSection';
import { watchInstalling } from './useInstall';

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15 Version/26.1 Safari/604.1';
const IPAD = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/26.1 Safari/605.1.15';
const EXPORT_FIRST = /Save a backup here first/;

beforeAll(watchInstalling);

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function openSection({ userAgent = 'Firefox', maxTouchPoints = 0 } = {}) {
  vi.stubGlobal(
    'navigator',
    Object.create(navigator, {
      languages: { value: ['en'] },
      userAgent: { value: userAgent },
      maxTouchPoints: { value: maxTouchPoints },
    }),
  );
  render(
    <LanguageProvider>
      <InstallSection />
    </LanguageProvider>,
  );
}

function allowInstalling(prompt: () => Promise<{ outcome: string }>) {
  act(() => {
    window.dispatchEvent(Object.assign(new Event('beforeinstallprompt', { cancelable: true }), { prompt }));
  });
}

test('gives a general hint where the browser cannot start installing', () => {
  openSection();

  expect(screen.getByText(/choose installing or adding to the home screen in its menu/)).toBeVisible();
  expect(screen.queryByRole('button')).not.toBeInTheDocument();
});

test.each([
  { device: 'an iPhone', userAgent: IPHONE },
  { device: 'an iPad', userAgent: IPAD, maxTouchPoints: 5 },
])('shows the steps for the Home Screen on $device', async ({ userAgent, maxTouchPoints }) => {
  openSection({ userAgent, maxTouchPoints });

  expect(await screen.findByText('Choose “Add to Home Screen”.')).toBeVisible();
  expect(screen.queryByText(EXPORT_FIRST)).not.toBeInTheDocument();
});

test('tells to move the workouts that Safari already holds', async () => {
  const id = crypto.randomUUID();
  await saveWorkout({
    id,
    source: 'manual',
    date: '2027-01-12',
    activeSeconds: 1200,
    status: 'complete',
    stages: [{ exerciseId: 'walk', number: 1, result: 'done', seconds: 1200 }],
  });
  openSection({ userAgent: IPHONE });

  expect(await screen.findByText(EXPORT_FIRST)).toBeVisible();
  expect(screen.getByText(/import the backup/)).toBeVisible();
  await deleteWorkout(id);
});

test('opens the install window of the browser, and gives the hint after a refusal', async () => {
  const prompt = vi.fn(() => Promise.resolve({ outcome: 'dismissed' }));
  openSection();
  allowInstalling(prompt);
  await userEvent.click(screen.getByRole('button', { name: 'Install application' }));

  expect(prompt).toHaveBeenCalledOnce();
  expect(screen.getByText(/choose installing or adding to the home screen in its menu/)).toBeVisible();
  expect(screen.getByRole('heading', { name: 'Installing' })).toHaveFocus();
});

test('shows nothing in the installed application', () => {
  vi.spyOn(window, 'matchMedia').mockImplementation((query) =>
    Object.assign(new EventTarget() as MediaQueryList, { matches: query === '(display-mode: standalone)' }),
  );
  openSection();

  expect(screen.queryByRole('heading')).not.toBeInTheDocument();
});

test('says that installing goes on after the person agreed, and then confirms it', async () => {
  openSection();
  allowInstalling(() => Promise.resolve({ outcome: 'accepted' }));
  await userEvent.click(screen.getByRole('button', { name: 'Install application' }));
  expect(screen.getByText('Installing…')).toBeVisible();
  expect(screen.getByRole('heading', { name: 'Installing' })).toHaveFocus();

  act(() => {
    window.dispatchEvent(new Event('appinstalled'));
  });
  expect(screen.getByText(/Palaestra is installed/)).toBeVisible();
});
