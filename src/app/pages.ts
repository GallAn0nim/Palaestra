import { ROUTINES_HASH } from '@/routines/routinesAddress';
import { STATISTICS_HASH } from '@/statistics/statisticsAddress';

export const PAGES = ['training', 'routines', 'statistics'] as const;

export type Page = (typeof PAGES)[number];

export const PAGE_HASHES: Record<Page, string> = {
  training: '#/',
  routines: ROUTINES_HASH,
  statistics: STATISTICS_HASH,
};

/** An unknown address leads to training. */
export function getPage(hash: string): Page {
  const [path] = hash.split('?');

  return PAGES.find((page) => PAGE_HASHES[page] === path) ?? 'training';
}
