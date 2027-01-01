import { GROUPS } from '@/exercises/exercises';
import { EXERCISE_TEXTS } from '@/exercises/exerciseTexts';
import { useLanguage } from '@/i18n/useLanguage';
import { GroupMark } from './GroupMark';
import { WEEKLY_TARGET_DAYS } from './settings';
import { isTargetReached, type WeekProgress } from './weeklyTargets';
import styles from './WeekTargets.module.css';

/** Lists the days of each group against its target. */
export function WeekTargets({ progress }: { progress: WeekProgress }) {
  const { language, texts } = useLanguage();
  const { groups } = EXERCISE_TEXTS[language];

  return (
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
  );
}
