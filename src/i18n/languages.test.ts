import { expect, test } from 'vitest';
import { detectLanguage } from './languages';

test.each([
  { browser: ['pl-PL', 'en-US'], expected: 'pl' },
  { browser: ['de-DE', 'pl', 'en'], expected: 'pl' },
  { browser: ['en-GB', 'pl-PL'], expected: 'en' },
  { browser: ['de-DE'], expected: 'en' },
  { browser: [], expected: 'en' },
])('uses $expected for a browser set to $browser', ({ browser, expected }) => {
  expect(detectLanguage(browser)).toBe(expected);
});
