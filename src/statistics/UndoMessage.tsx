import { useEffect, useEffectEvent, useId, useRef, useState } from 'react';
import type { Workout } from '@/history/workout';
import { saveWorkout } from '@/history/workoutStore';
import { formatDay } from '@/i18n/formatting';
import { useLanguage } from '@/i18n/useLanguage';
import { Button } from '@/shared/Button';
import { IconButton } from '@/shared/IconButton';
import { UNDO_MILLISECONDS } from './settings';
import styles from './UndoMessage.module.css';

type UndoMessageProps = {
  workout: Workout;
  /** Called when the workout is back, or when undoing is no longer offered. */
  onClose: (hadFocus: boolean) => void;
};

export function UndoMessage({ workout, onClose }: UndoMessageProps) {
  const { language, texts } = useLanguage();
  const messageId = useId();
  const messageRef = useRef<HTMLDivElement>(null);
  const undoRef = useRef<HTMLButtonElement>(null);
  const [restoring, setRestoring] = useState<'notStarted' | 'running' | 'failed'>('notStarted');
  const closeAfterTime = useEffectEvent(close);

  // The deleted workout had the focus, so without this the keyboard would start from the top of the page.
  useEffect(() => undoRef.current?.focus({ preventScroll: true }), []);

  useEffect(() => {
    if (restoring !== 'notStarted') {
      return;
    }

    const timer = setTimeout(() => closeAfterTime(), UNDO_MILLISECONDS);

    return () => clearTimeout(timer);
  }, [restoring]);

  function close() {
    onClose(messageRef.current?.contains(document.activeElement) ?? false);
  }

  // The button is not really disabled while it works, because that would take the focus away from it.
  async function restore() {
    if (restoring === 'running') {
      return;
    }

    setRestoring('running');

    try {
      await saveWorkout(workout);
    } catch {
      setRestoring('failed');

      return;
    }

    close();
  }

  return (
    <div ref={messageRef} className={styles.message}>
      <output id={messageId} className={styles.text}>
        {restoring === 'failed' ? texts.undo.failed : texts.undo.deleted(formatDay(workout.date, language))}
      </output>
      <Button
        ref={undoRef}
        aria-describedby={messageId}
        aria-disabled={restoring === 'running'}
        onClick={() => void restore()}
      >
        {texts.undo.undo}
      </Button>
      <IconButton icon="close" label={texts.undo.close} disabled={restoring === 'running'} onClick={close} />
    </div>
  );
}
