import { STATISTICS_HASH } from '@/statistics/statisticsAddress';

export type Page = 'training' | 'statistics';

export const PAGE_HASHES: Record<Page, string> = { training: '#/', statistics: STATISTICS_HASH };

/** An unknown address leads to training. */
export function getPage(hash: string): Page {
  const [path] = hash.split('?');

  return path === PAGE_HASHES.statistics ? 'statistics' : 'training';
}
