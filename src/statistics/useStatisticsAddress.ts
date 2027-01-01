import { getMonth } from '@/shared/calendarDays';
import { openHash, replaceHash, useHash } from '@/shared/useHash';
import { formatStatisticsHash, parseStatisticsHash } from './statisticsAddress';

/** Keeps the shown month and day in the address. Back moves between months, not between days. */
export function useStatisticsAddress(today: string) {
  const view = parseStatisticsHash(useHash(), today);

  return {
    view,
    openMonth: (month: string) => openHash(formatStatisticsHash({ month })),
    chooseDay(day: string) {
      const month = getMonth(day);
      const changeHash = month === view.month ? replaceHash : openHash;
      changeHash(formatStatisticsHash({ month, day }));
    },
  };
}
