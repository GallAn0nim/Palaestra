import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { RegisterSWOptions } from 'virtual:pwa-register';
import { beforeEach, expect, test, vi } from 'vitest';
import { App } from '@/app/App';
import { LanguageProvider } from '@/i18n/LanguageProvider';
import { registerOffline } from './registerOffline';

const { registerSW } = vi.hoisted(() => ({ registerSW: vi.fn<(options: RegisterSWOptions) => () => Promise<void>>() }));

vi.mock('virtual:pwa-register', () => ({ registerSW }));

const OFFER = 'A new version of Palaestra is ready.';

beforeEach(() => {
  window.location.hash = '';
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['en']);
});

async function press(name: string) {
  await userEvent.click(await screen.findByRole('button', { name }));
}

test('offers a new version only after the session and its summary, on both pages', async () => {
  registerOffline();
  render(
    <LanguageProvider>
      <App />
    </LanguageProvider>,
  );
  expect(screen.queryByText(OFFER)).not.toBeInTheDocument();

  await press('Start workout');
  act(() => registerSW.mock.lastCall?.[0].onNeedRefresh?.());
  expect(screen.queryByText(OFFER)).not.toBeInTheDocument();

  await press('End');
  await press('End workout');
  expect(screen.getByRole('heading', { name: 'Session ended early' })).toBeVisible();
  expect(screen.queryByText(OFFER)).not.toBeInTheDocument();

  await press('Back to the plan');
  expect(screen.getByText(OFFER)).toBeVisible();

  await userEvent.click(screen.getByRole('link', { name: 'Statistics' }));
  expect(await screen.findByRole('heading', { name: 'Your statistics' })).toBeVisible();
  expect(screen.getByRole('button', { name: 'Load new version' })).toBeVisible();
});
