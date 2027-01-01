import { useState } from 'react';
import { EXERCISES } from '@/exercises/exercises';
import type { Workout } from '@/history/workout';
import { useLanguage } from '@/i18n/useLanguage';
import { describeStage } from './describeStage';
import styles from './RecordedReps.module.css';
import { getCountedSets, type SessionState } from './sessionReducer';
import { SetRepPicker } from './SetRepPicker';

type RecordedRepsProps = {
  session: SessionState;
  earlierWorkouts: readonly Workout[];
  onRecord: (stageIndex: number, reps: number | undefined) => void;
};

/** Lists the counted sets of a finished session, in the order of the catalogue like the comparison next to it. One of them at a time can be answered or corrected. */
export function RecordedReps({ session, earlierWorkouts, onRecord }: RecordedRepsProps) {
  const { language, texts } = useLanguage();
  const countedSets = getCountedSets(session);
  const listedSets = EXERCISES.flatMap(({ id }) => countedSets.filter(({ stage }) => stage.exerciseId === id));
  const [openStageIndex, setOpenStageIndex] = useState(() => findUnaskedSet(session));

  if (countedSets.length === 0) {
    return null;
  }

  return (
    <section className={styles.reps} aria-labelledby="reps-title">
      <h2 id="reps-title" className={styles.title}>
        {texts.reps.summaryTitle}
      </h2>
      <ul className={styles.sets}>
        {listedSets.map((countedSet) => {
          const { stageIndex, stage, reps } = countedSet;
          const { title, detail } = describeStage(stage, language, texts);
          const isOpen = stageIndex === openStageIndex;

          return (
            <li key={stageIndex} className={styles.set}>
              <button
                type="button"
                className={styles.row}
                aria-expanded={isOpen}
                onClick={() => setOpenStageIndex(isOpen ? undefined : stageIndex)}
              >
                <span>
                  {title} · {detail}
                </span>{' '}
                <span className={reps === undefined ? styles.missing : styles.count}>
                  {reps ?? texts.reps.notRecorded}
                </span>
              </button>
              {isOpen && (
                <div className={styles.picker}>
                  <SetRepPicker
                    countedSet={countedSet}
                    session={session}
                    earlierWorkouts={earlierWorkouts}
                    onRecord={onRecord}
                  />
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** No rest follows the last set of a session, so its repetitions are asked for here. */
function findUnaskedSet(session: SessionState): number | undefined {
  const lastSet = getCountedSets(session).at(-1);

  return lastSet?.stageIndex === session.stages.length - 1 ? lastSet.stageIndex : undefined;
}
