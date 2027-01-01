import { type ComponentProps, type RefObject, useRef } from 'react';
import { flushSync } from 'react-dom';
import { Icon } from '@/shared/Icon';
import { IconButton } from '@/shared/IconButton';
import { useLanguage } from '@/i18n/useLanguage';
import styles from './ExerciseRow.module.css';

type ExerciseRowProps = {
  name: string;
  length: string;
  /** Counted from 0. */
  place: number;
  exerciseCount: number;
  isDragged: boolean;
  /** How far the row stands from its place, in pixels. Undefined while no row is dragged. */
  shift: number | undefined;
  handleEvents: Pick<ComponentProps<'span'>, 'onPointerDown' | 'onPointerMove' | 'onPointerUp' | 'onPointerCancel'>;
  onMove: (place: number) => void;
};

/** One exercise of a routine, with the handle and the buttons that change its place. */
export function ExerciseRow({
  name,
  length,
  place,
  exerciseCount,
  isDragged,
  shift,
  handleEvents,
  onMove,
}: ExerciseRowProps) {
  const { texts } = useLanguage();
  const upRef = useRef<HTMLButtonElement>(null);
  const downRef = useRef<HTMLButtonElement>(null);
  const isFirst = place === 0;
  const isLast = place === exerciseCount - 1;
  const draggingStyle = isDragged ? styles.isDragged : styles.makesRoom;
  const stateStyle = shift === undefined ? '' : draggingStyle;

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
    <li
      className={`${styles.row} ${stateStyle}`}
      style={shift === undefined ? undefined : { transform: `translateY(${shift}px)` }}
    >
      {exerciseCount > 1 && (
        <span className={styles.handle} aria-hidden="true" {...handleEvents}>
          <Icon name="drag" />
        </span>
      )}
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
