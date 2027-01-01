import type { Exercise } from '@/exercises/exercises';
import { useLanguage } from '@/i18n/useLanguage';
import { getRoutineExercises, type Routine } from '@/routines/routine';
import { ROUTINES_HASH } from '@/routines/routinesAddress';
import styles from './RoutineChoice.module.css';
import { haveSameExercises } from './selection';

type RoutineChoiceProps = {
  routines: readonly Routine[];
  chosenRoutine: Routine | undefined;
  selected: readonly Exercise[];
  onChoose: (routine: Routine) => void;
};

export function RoutineChoice({ routines, chosenRoutine, selected, onChoose }: RoutineChoiceProps) {
  const { texts } = useLanguage();

  return (
    <section className={styles.choice} aria-labelledby="routines-title">
      <h2 id="routines-title" className={styles.title}>
        {texts.routines.title}
      </h2>
      {routines.length === 0 ? (
        <p className={styles.hint}>
          {texts.routines.startHint}{' '}
          <a className={styles.link} href={ROUTINES_HASH}>
            {texts.routines.addFirst}
          </a>
        </p>
      ) : (
        <div className={styles.routines}>
          {routines.map((routine) => (
            <button
              key={routine.id}
              type="button"
              className={styles.routine}
              aria-pressed={routine.id === chosenRoutine?.id}
              onClick={() => onChoose(routine)}
            >
              {routine.name}
            </button>
          ))}
        </div>
      )}
      {/* Shown from the moment of choosing, so that the exercises do not move under the finger when one is changed. */}
      <div aria-live="polite">
        {chosenRoutine !== undefined && (
          <p className={styles.hint}>
            {haveSameExercises(getRoutineExercises(chosenRoutine), selected)
              ? texts.routines.canBeChanged
              : texts.routines.changed(chosenRoutine.name)}
          </p>
        )}
      </div>
    </section>
  );
}
