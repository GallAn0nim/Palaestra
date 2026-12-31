import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { LanguageProvider } from '@/i18n/LanguageProvider';
import { App } from './App';

test('opens on the start page', () => {
  render(
    <LanguageProvider>
      <App />
    </LanguageProvider>,
  );

  expect(screen.getByRole('heading', { level: 1, name: 'Your workout.' })).toBeVisible();
});
