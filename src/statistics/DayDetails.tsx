import { compareByStart } from '@/history/compareByStart';
import type { Workout } from '@/history/workout';
import { formatDayWithWeekday } from '@/i18n/formatting';
import { useLanguage } from '@/i18n/useLanguage';
import styles from './DayDetails.module.css';
import { WorkoutDetails } from './WorkoutDetails';

type DayDetailsProps = {
  day: string;
  workouts: readonly Workout[];
};

export function DayDetails({ day, workouts }: DayDetailsProps) {
  const { language, texts } = useLanguage();

  return (
    <section className={styles.details} aria-labelledby="day-title">
      <h2 id="day-title" className={styles.title}>
        {formatDayWithWeekday(day, language)}
      </h2>
      {workouts.length === 0 && <p className={styles.empty}>{texts.day.empty}</p>}
      {[...workouts].sort(compareByStart).map((workout) => (
        <WorkoutDetails key={workout.id} workout={workout} />
      ))}
    </section>
  );
}
