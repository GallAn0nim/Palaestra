import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, test, vi } from 'vitest';
import { LanguageProvider } from './LanguageProvider';
import { useLanguage } from './useLanguage';

afterEach(() => {
  vi.restoreAllMocks();
});

function Example() {
  const { texts, changeLanguage } = useLanguage();

  return <button onClick={() => changeLanguage('en')}>{texts.exerciseCount(5)}</button>;
}

function openPage(browserLanguages: string[]) {
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue(browserLanguages);

  return render(
    <LanguageProvider>
      <Example />
    </LanguageProvider>,
  );
}

test('opens in Polish in a Polish browser and declares the language of the page', () => {
  openPage(['pl-PL']);

  expect(screen.getByRole('button')).toHaveTextContent('5 ćwiczeń');
  expect(document.documentElement).toHaveAttribute('lang', 'pl');
});

test('opens in English in a German browser', () => {
  openPage(['de-DE']);

  expect(screen.getByRole('button')).toHaveTextContent('5 exercises');
  expect(document.documentElement).toHaveAttribute('lang', 'en');
});

test('switches at once and remembers the choice', async () => {
  const { unmount } = openPage(['pl-PL']);

  await userEvent.click(screen.getByRole('button'));
  expect(screen.getByRole('button')).toHaveTextContent('5 exercises');
  expect(document.documentElement).toHaveAttribute('lang', 'en');

  unmount();
  openPage(['pl-PL']);
  expect(screen.getByRole('button')).toHaveTextContent('5 exercises');
});

test('ignores a damaged stored language', () => {
  localStorage.setItem('palaestra:language', '"klingon"');
  openPage(['pl-PL']);

  expect(screen.getByRole('button')).toHaveTextContent('5 ćwiczeń');
});
