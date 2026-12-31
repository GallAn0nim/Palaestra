import { formatNumber, selectPlural } from './formatting';
import type { Dictionary } from './pl';

export const en: Dictionary = {
  exerciseCount: (count) =>
    `${formatNumber(count, 'en')} ${selectPlural(count, 'en', { one: 'exercise', other: 'exercises' })}`,
};
