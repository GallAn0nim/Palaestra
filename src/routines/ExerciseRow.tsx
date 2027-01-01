import { type RefObject, useRef } from 'react';
import { flushSync } from 'react-dom';
import { IconButton } from '@/shared/IconButton';
import { useLanguage } from '@/i18n/useLanguage';
import styles from './ExerciseRow.module.css';

type ExerciseRowProps = {
  name: string;
  length: string;
  /** Counted from 0. */
  place: number;
  exerciseCount: number;
  onMove: (place: number) => void;
};

/** One exercise of a routine, with the buttons that change its place. */
export function ExerciseRow({ name, length, place, exerciseCount, onMove }: ExerciseRowProps) {
  const { texts } = useLanguage();
  const upRef = useRef<HTMLButtonElement>(null);
  const downRef = useRef<HTMLButtonElement>(null);
  const isFirst = place === 0;
  const isLast = place === exerciseCount - 1;

  /** Moving the row in the page takes the focus away, and a button at the end of the list cannot have it. */
  function moveAndKeepFocus(
    newPlace: number,
    used: RefObject<HTMLButtonElement | null>,
    other: RefObject<HTMLButtonElement | null>,
  ) {
    flushSync(() => onMove(newPlace));
    const next = used.current?.disabled ? other : used;
    next.current?.focus();
  }

  return (
    <li className={styles.row}>
      <span className={styles.place} aria-hidden="true">
        {place + 1}
      </span>
      <span className={styles.description}>
        <span className={styles.name}>{name}</span> <span className={styles.length}>{length}</span>
      </span>
      {exerciseCount > 1 && (
        <>
          <IconButton
            ref={upRef}
            icon="up"
            label={texts.routines.details.moveUp(name)}
            disabled={isFirst}
            onClick={() => moveAndKeepFocus(place - 1, upRef, downRef)}
          />
          <IconButton
            ref={downRef}
            icon="down"
            label={texts.routines.details.moveDown(name)}
            disabled={isLast}
            onClick={() => moveAndKeepFocus(place + 1, downRef, upRef)}
          />
        </>
      )}
    </li>
  );
}
