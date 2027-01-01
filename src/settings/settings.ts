export type DurationName =
  'strengthRestSeconds' | 'transitionSeconds' | 'preparationSeconds' | 'runMinutes' | 'walkMinutes';

export type Settings = Record<DurationName, number> & {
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

const DURATION_NAMES: readonly DurationName[] = [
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
  if (typeof stored !== 'object' || stored === null) {
    return {};
  }

  const values = new Map<string, unknown>(Object.entries(stored));
  const choices: SettingsChoices = {};

  for (const name of DURATION_NAMES) {
    const value = values.get(name);
    const { min, max } = DURATION_LIMITS[name];

    if (typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max) {
      choices[name] = value;
    }
  }

  for (const name of ['hasSounds', 'hasAnimations', 'hasWeeklyTargets'] as const) {
    const value = values.get(name);

    if (typeof value === 'boolean') {
      choices[name] = value;
    }
  }

  return choices;
}
