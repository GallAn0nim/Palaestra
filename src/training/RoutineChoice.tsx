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
  onEndChoice: () => void;
};

export function RoutineChoice({ routines, chosenRoutine, selected, onChoose, onEndChoice }: RoutineChoiceProps) {
  const { texts } = useLanguage();
  const isUnchanged = chosenRoutine !== undefined && haveSameExercises(getRoutineExercises(chosenRoutine), selected);

  /** A changed routine gets its exercises back first; an unchanged one is switched off. */
  function toggleRoutine(routine: Routine) {
    if (routine.id === chosenRoutine?.id && isUnchanged) {
      onEndChoice();
    } else {
      onChoose(routine);
    }
  }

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
              onClick={() => toggleRoutine(routine)}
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
            {isUnchanged ? texts.routines.canBeChanged : texts.routines.changed(chosenRoutine.name)}
          </p>
        )}
      </div>
    </section>
  );
}
