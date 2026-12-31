import { formatNumber, selectPlural } from './formatting';

export const pl = {
  exerciseCount: (count: number) =>
    `${formatNumber(count, 'pl')} ${selectPlural(count, 'pl', { one: 'ćwiczenie', few: 'ćwiczenia', other: 'ćwiczeń' })}`,
};

export type Dictionary = typeof pl;
