import { expect, test } from 'vitest';
import { applyDefaults } from '@/settings/settings';
import { buildRoutine, OWN_DURATIONS } from './fixtures/buildRoutine';
import { getSessionSettings } from './getSessionSettings';

const settings = applyDefaults({ strengthRestSeconds: 120, hasSounds: false }, false);

test('uses the general settings without a routine and with one that follows them', () => {
  expect(getSessionSettings(settings, undefined)).toEqual(settings);
  expect(getSessionSettings(settings, buildRoutine())).toEqual(settings);
});

test('uses the own durations of the routine, and the general sounds and animations', () => {
  expect(getSessionSettings(settings, buildRoutine({ durations: OWN_DURATIONS }))).toEqual({
    ...settings,
    ...OWN_DURATIONS,
  });
});
