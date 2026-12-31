import { compareByStart } from '@/history/compareByStart';
import type { Workout } from '@/history/workout';
import { formatDayWithWeekday } from '@/i18n/formatting';
import { useLanguage } from '@/i18n/useLanguage';
import { Button } from '@/shared/Button';
import styles from './DayDetails.module.css';
import { Panel } from './Panel';
import { WorkoutDetails } from './WorkoutDetails';

type DayDetailsProps = {
  day: string;
  workouts: readonly Workout[];
  onAdd: () => void;
  onDelete: (workout: Workout) => Promise<void>;
};

export function DayDetails({ day, workouts, onAdd, onDelete }: DayDetailsProps) {
  const { language, texts } = useLanguage();

  return (
    <Panel title={formatDayWithWeekday(day, language)}>
      {workouts.length === 0 && <p className={styles.empty}>{texts.day.empty}</p>}
      {[...workouts].sort(compareByStart).map((workout) => (
        <WorkoutDetails key={workout.id} workout={workout} onDelete={() => onDelete(workout)} />
      ))}
      <Button onClick={onAdd}>{texts.manual.openForDay}</Button>
    </Panel>
  );
}
