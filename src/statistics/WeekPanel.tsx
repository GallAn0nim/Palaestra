import { GROUPS } from '@/exercises/exercises';
import { EXERCISE_TEXTS } from '@/exercises/exerciseTexts';
import { useLanguage } from '@/i18n/useLanguage';
import { GroupMark } from './GroupMark';
import { Panel } from './Panel';
import { WEEKLY_TARGET_DAYS } from './settings';
import { isTargetReached, type Streaks, type WeekProgress } from './weeklyTargets';
import styles from './WeekPanel.module.css';

type WeekPanelProps = {
  progress: WeekProgress;
  streaks: Streaks;
};

export function WeekPanel({ progress, streaks }: WeekPanelProps) {
  const { language, texts } = useLanguage();
  const { groups } = EXERCISE_TEXTS[language];

  return (
    <Panel title={texts.week.title}>
      <ul className={styles.targets}>
        {GROUPS.map((group) => (
          <li key={group} className={styles.target}>
            <GroupMark group={group} />
            <span className={styles.name}>{groups[group].name}</span>
            {isTargetReached(progress, group) && <span className={styles.reached}>{texts.week.reached}</span>}
            <span className={styles.days}>{texts.week.days(progress[group], WEEKLY_TARGET_DAYS[group])}</span>
          </li>
        ))}
      </ul>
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
