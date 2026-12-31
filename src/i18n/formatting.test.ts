import { expect, test } from 'vitest';
import { en } from './en';
import { formatDate, formatNumber } from './formatting';
import { pl } from './pl';

test('uses Polish plural forms', () => {
  const texts = [1, 3, 5, 12, 22].map(pl.exerciseCount);

  expect(texts).toEqual(['1 ćwiczenie', '3 ćwiczenia', '5 ćwiczeń', '12 ćwiczeń', '22 ćwiczenia']);
});

test('uses English plural forms', () => {
  expect([1, 3].map(en.exerciseCount)).toEqual(['1 exercise', '3 exercises']);
});

test('writes dates and numbers as the language does', () => {
  const date = new Date(2027, 0, 15);

  expect(formatDate(date, 'pl')).toBe('15 stycznia 2027');
  expect(formatDate(date, 'en')).toBe('January 15, 2027');
  expect(formatNumber(1.5, 'pl')).toBe('1,5');
  expect(formatNumber(1.5, 'en')).toBe('1.5');
});
