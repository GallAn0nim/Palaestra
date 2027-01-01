import { formatMonthOfDay, formatNumber } from '@/i18n/formatting';
import { useLanguage } from '@/i18n/useLanguage';
import { getFirstDay } from '@/shared/calendarDays';
import { formatHours } from './formatHours';
import styles from './MonthPanel.module.css';
import { Panel } from './Panel';
import type { MonthTotals } from './totals';

type MonthPanelProps = {
  month: string;
  totals: MonthTotals;
};

export function MonthPanel({ month, totals }: MonthPanelProps) {
  const { language, texts } = useLanguage();

  return (
    <Panel title={texts.totals.month(formatMonthOfDay(getFirstDay(month), language))}>
      <dl className={styles.results}>
        <div className={styles.result}>
          <dt>{texts.totals.workouts}</dt>
          <dd>{formatNumber(totals.workoutCount, language)}</dd>
        </div>
        <div className={styles.result}>
          <dt>{texts.totals.days}</dt>
          <dd>{formatNumber(totals.dayCount, language)}</dd>
        </div>
        <div className={styles.result}>
          <dt>{texts.totals.time}</dt>
          <dd>{formatHours(totals.seconds, texts)}</dd>
        </div>
      </dl>
    </Panel>
  );
}
