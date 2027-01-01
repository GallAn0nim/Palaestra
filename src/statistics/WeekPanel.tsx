import { useLanguage } from '@/i18n/useLanguage';
import type { Streaks, WeekProgress } from '@/week/weeklyTargets';
import { WeekTargets } from '@/week/WeekTargets';
import { Panel } from './Panel';
import styles from './WeekPanel.module.css';

type WeekPanelProps = {
  progress: WeekProgress;
  streaks: Streaks;
};

export function WeekPanel({ progress, streaks }: WeekPanelProps) {
  const { texts } = useLanguage();

  return (
    <Panel title={texts.week.title}>
      <WeekTargets progress={progress} />
      <h3 className={styles.streakTitle}>{texts.week.streakTitle}</h3>
      <dl className={styles.streaks}>
        <div className={styles.streak}>
          <dt>{texts.week.currentStreak}</dt>
          <dd>{texts.week.weekCount(streaks.current)}</dd>
        </div>
        <div className={styles.streak}>
          <dt>{texts.week.longestStreak}</dt>
          <dd>{texts.week.weekCount(streaks.longest)}</dd>
        </div>
      </dl>
    </Panel>
  );
}
