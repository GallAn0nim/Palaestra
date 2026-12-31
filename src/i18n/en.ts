import { formatNumber, selectPlural } from './formatting';
import type { Dictionary } from './pl';

export const en: Dictionary = {
  exerciseCount: (count) =>
    `${formatNumber(count, 'en')} ${selectPlural(count, 'en', { one: 'exercise', other: 'exercises' })}`,
  stageCount: (count) => `${formatNumber(count, 'en')} ${selectPlural(count, 'en', { one: 'stage', other: 'stages' })}`,
  length: {
    sets: (count) => `${count} ${selectPlural(count, 'en', { one: 'set', other: 'sets' })}`,
    seconds: (seconds) => `${seconds} s`,
    minutes: (minutes) => `${minutes} min`,
    reps: (reps, secondsPerRep) => `${reps} × ${secondsPerRep} s`,
    perSide: (length) => `${length} per side`,
  },
  header: {
    tagline: 'Home workouts',
    openSettings: 'Settings',
  },
  start: {
    title: 'Your workout.',
    subtitle: 'Short. Regular. Simple.',
    presets: 'Presets',
    everything: 'Everything',
    clear: 'Clear',
    openDetails: (exercise) => `Details: ${exercise}`,
  },
  details: {
    close: 'Close details',
    dose: 'Recommended',
    inSession: 'In the session',
    cues: 'Technique',
    add: 'Add to session',
    remove: 'Remove from session',
  },
  plan: {
    title: 'Session plan',
    empty: 'Choose exercises from the list or use a preset.',
    removeExercise: (exercise) => `Remove from session: ${exercise}`,
    estimate: (minutes) => `About ${minutes} min with preparation and rests.`,
    estimateWithOpenSets: (minutes) =>
      `About ${minutes} min with preparation and rests. The time of the sets, which you end yourself, comes on top.`,
    start: 'Start workout',
    startShort: 'Start',
  },
  settings: {
    title: 'Settings',
    close: 'Close settings',
    done: 'Done',
    restoreDefaults: 'Restore defaults',
    durations: {
      strengthRestSeconds: { label: 'Strength rest', hint: 'Between strength sets and exercises', unit: 's' },
      transitionSeconds: { label: 'Change of exercise or side', hint: 'In mobility and cardio exercises', unit: 's' },
      preparationSeconds: { label: 'Time to get ready', hint: 'Before the first exercise', unit: 's' },
      runMinutes: { label: 'Run or run-walk', hint: 'Time in the session', unit: 'min' },
      walkMinutes: { label: 'Walk or treadmill', hint: 'Time in the session', unit: 'min' },
    },
    allowedRange: (min, max, unit) => `Enter a whole number from ${min} to ${max} ${unit}.`,
    sounds: 'Sounds',
    animations: 'Animations',
    language: 'Language',
    hint: 'You end strength sets yourself. Settings and chosen exercises are kept in this browser.',
    notRemembered:
      'The browser does not allow saving. Your settings and chosen exercises work, but will be gone after you close the page.',
  },
};
