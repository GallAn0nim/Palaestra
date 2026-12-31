import { expect, test } from 'vitest';
import { EXERCISE_TEXTS } from '@/exercises/exerciseTexts';
import { en } from './en';
import { pl } from './pl';

const SAME_IN_BOTH_LANGUAGES = [
  's',
  'min',
  '2 s',
  '2 min',
  '2 × 5 s',
  '2×',
  '2 h',
  'Cardio',
  '45–60 s',
  '30–60 s',
  'Hollow Hold',
  'Cat-Cow',
  'Thread the Needle',
  'Downward Dog',
  'Couch Stretch',
  'Deep Squat Hold',
  'Horse Stance',
  '90/90 Pigeon Sit',
];

/** Lists every text with its path; texts with parameters are written with example values. */
function listTexts(value: unknown, path = ''): { path: string; text: string }[] {
  if (typeof value === 'function') {
    return [{ path, text: String(value(2, 5, 's')) }];
  }

  if (typeof value === 'object' && value !== null) {
    return Object.entries(value).flatMap(([key, child]) => listTexts(child, `${path}/${key}`));
  }

  return [{ path, text: String(value) }];
}

test.each([
  { name: 'interface', polish: pl, english: en },
  { name: 'exercises', polish: EXERCISE_TEXTS.pl, english: EXERCISE_TEXTS.en },
])('every text of the $name is translated', ({ polish, english }) => {
  const englishTexts = new Map(listTexts(english).map(({ path, text }) => [path, text]));
  const untranslated = listTexts(polish).filter(
    ({ path, text }) => englishTexts.get(path) === text && !SAME_IN_BOTH_LANGUAGES.includes(text),
  );

  expect(untranslated).toEqual([]);
});
