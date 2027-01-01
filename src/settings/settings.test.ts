import { expect, test } from 'vitest';
import { applyDefaults, DURATION_LIMITS, parseChoices } from './settings';

test('has the default values and limits of the specification', () => {
  expect(applyDefaults({}, false)).toEqual({
    strengthRestSeconds: 90,
    transitionSeconds: 8,
    preparationSeconds: 10,
    runMinutes: 25,
    walkMinutes: 5,
    hasSounds: true,
    hasAnimations: true,
    hasWeeklyTargets: false,
  });
  expect(DURATION_LIMITS).toEqual({
    strengthRestSeconds: { min: 10, max: 300 },
    transitionSeconds: { min: 0, max: 60 },
    preparationSeconds: { min: 0, max: 30 },
    runMinutes: { min: 1, max: 180 },
    walkMinutes: { min: 1, max: 180 },
  });
});

test('turns animations off when the system asks for reduced motion', () => {
  expect(applyDefaults({}, true).hasAnimations).toBe(false);
});

test('prefers the own choice to the system preference', () => {
  expect(applyDefaults({ hasAnimations: true }, true).hasAnimations).toBe(true);
});

test('keeps correct stored values and drops damaged ones', () => {
  const stored = {
    strengthRestSeconds: 60,
    transitionSeconds: '8',
    preparationSeconds: 31,
    runMinutes: 2.5,
    walkMinutes: null,
    hasSounds: false,
    hasAnimations: 'yes',
    hasWeeklyTargets: true,
    unknown: 1,
  };

  expect(parseChoices(stored)).toEqual({ strengthRestSeconds: 60, hasSounds: false, hasWeeklyTargets: true });
});

test.each([undefined, null, 'text', 5, []])('uses no choices when %j is stored', (stored) => {
  expect(parseChoices(stored)).toEqual({});
});

test('keeps an own preparation time when the default is different', () => {
  expect(applyDefaults(parseChoices({ preparationSeconds: 5 }), false).preparationSeconds).toBe(5);
});
