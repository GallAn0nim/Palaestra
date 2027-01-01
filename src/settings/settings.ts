import { isRecord } from '@/shared/isRecord';

export type DurationName =
  'strengthRestSeconds' | 'transitionSeconds' | 'preparationSeconds' | 'runMinutes' | 'walkMinutes';

export type Durations = Record<DurationName, number>;

export type Settings = Durations & {
  hasSounds: boolean;
  hasAnimations: boolean;
  hasWeeklyTargets: boolean;
};

/** Only what the person changed, so everything else keeps following the defaults. */
export type SettingsChoices = Partial<Settings>;

export const DURATION_LIMITS: Record<DurationName, { min: number; max: number }> = {
  strengthRestSeconds: { min: 10, max: 300 },
  transitionSeconds: { min: 0, max: 60 },
  preparationSeconds: { min: 0, max: 30 },
  runMinutes: { min: 1, max: 180 },
  walkMinutes: { min: 1, max: 180 },
};

export const DURATION_NAMES: readonly DurationName[] = [
  'strengthRestSeconds',
  'transitionSeconds',
  'preparationSeconds',
  'runMinutes',
  'walkMinutes',
];

export function applyDefaults(choices: SettingsChoices, prefersReducedMotion: boolean): Settings {
  return {
    strengthRestSeconds: 90,
    transitionSeconds: 8,
    preparationSeconds: 10,
    runMinutes: 25,
    walkMinutes: 5,
    hasSounds: true,
    hasAnimations: !prefersReducedMotion,
    hasWeeklyTargets: false,
    ...choices,
  };
}

/** Checks every stored value separately, so one damaged value does not lose the others. */
export function parseChoices(stored: unknown): SettingsChoices {
  if (!isRecord(stored)) {
    return {};
  }

  const choices: SettingsChoices = parseDurations(stored);

  for (const name of ['hasSounds', 'hasAnimations', 'hasWeeklyTargets'] as const) {
    const value = stored[name];

    if (typeof value === 'boolean') {
      choices[name] = value;
    }
  }

  return choices;
}

/** Keeps the durations that are within their limits. */
export function parseDurations(stored: Record<string, unknown>): Partial<Durations> {
  const durations: Partial<Durations> = {};

  for (const name of DURATION_NAMES) {
    const value = stored[name];
    const { min, max } = DURATION_LIMITS[name];

    if (typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max) {
      durations[name] = value;
    }
  }

  return durations;
}
