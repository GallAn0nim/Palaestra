import type { Dictionary } from '@/i18n/pl';
import type { Exercise } from './exercises';

type CardioMinutes = { runMinutes: number; walkMinutes: number };

export function describeLength(exercise: Exercise, cardioMinutes: CardioMinutes, texts: Dictionary): string {
  switch (exercise.mode) {
    case 'openSets':
      return texts.length.sets(exercise.sets);
    case 'timedBySetting':
      return texts.length.minutes(cardioMinutes[exercise.setting]);
    case 'timed':
      return describeSides(texts.length.seconds(exercise.seconds), exercise.hasSides, texts);
    case 'guidedReps':
      return describeSides(texts.length.reps(exercise.reps, exercise.secondsPerRep), exercise.hasSides, texts);
  }
}

function describeSides(length: string, hasSides: boolean, texts: Dictionary): string {
  return hasSides ? texts.length.perSide(length) : length;
}
