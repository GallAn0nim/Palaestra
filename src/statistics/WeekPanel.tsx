import { EXERCISE_TEXTS } from '@/exercises/exerciseTexts';
import { useLanguage } from '@/i18n/useLanguage';
import type { StreakStart } from '@/week/getStreakStart';
import type { Streaks, WeekProgress } from '@/week/weeklyTargets';
import { WeekTargets } from '@/week/WeekTargets';
import { Panel } from './Panel';
import styles from './WeekPanel.module.css';

type WeekPanelProps = {
  progress: WeekProgress;
  streaks: Streaks;
  /** Shown while there is no current streak. */
  streakStart: StreakStart;
};

export function WeekPanel({ progress, streaks, streakStart }: WeekPanelProps) {
  const { language, texts } = useLanguage();
  const { groups } = EXERCISE_TEXTS[language];

  function describeStart(): string {
    if (streakStart.state === 'nextWeek') {
      return texts.week.startOnMonday;
    }

    const missing = streakStart.missing.map(
      ({ group, days }) => `${groups[group].name} – ${texts.week.dayCount(days)}`,
    );

    return texts.week.missingToStart(missing.join(', '));
  }

  return (
    <Panel title={texts.week.title}>
      <WeekTargets progress={progress} />
      <h3 className={styles.streakTitle}>{texts.week.streakTitle}</h3>
      {streaks.current === 0 && <p className={styles.start}>{describeStart()}</p>}
      {streaks.longest > 0 && (
        <dl className={styles.streaks}>
          {streaks.current > 0 && (
            <div className={styles.streak}>
              <dt>{texts.week.currentStreak}</dt>
              <dd>{texts.week.weekCount(streaks.current)}</dd>
            </div>
          )}
          <div className={styles.streak}>
            <dt>{texts.week.longestStreak}</dt>
            <dd>{texts.week.weekCount(streaks.longest)}</dd>
          </div>
        </dl>
      )}
    </Panel>
  );
}
