import { useState } from 'react';
import { formatDateAndTime } from '@/i18n/formatting';
import { useLanguage } from '@/i18n/useLanguage';
import { type SessionState, summarize } from '@/session/sessionReducer';
import { Button } from '@/shared/Button';
import { Dialog } from '@/shared/Dialog';
import { useScreenHeading } from '@/shared/useScreenHeading';
import { createWorkout } from './createWorkout';
import { SaveFailure } from './SaveFailure';
import { removeSnapshot } from './sessionSnapshot';
import styles from './UnfinishedSession.module.css';
import { saveWorkout } from './workoutStore';

type UnfinishedSessionProps = {
  session: SessionState;
  onResume: () => void;
  /** Called when the session was saved or discarded. */
  onClose: () => void;
};

export function UnfinishedSession({ session, onResume, onClose }: UnfinishedSessionProps) {
  const { language, texts } = useLanguage();
  const headingRef = useScreenHeading();
  const [saving, setSaving] = useState<'notStarted' | 'running' | 'failed'>('notStarted');
  const [isDiscardQuestionOpen, setIsDiscardQuestionOpen] = useState(false);
  const { doneCount, totalCount } = summarize(session);
  const workout = createWorkout(session);
  const canResume = session.status !== 'finished';
  const isSaving = saving === 'running';
  const { discardQuestion } = texts.unfinishedSession;

  async function save() {
    if (workout === undefined) {
      return;
    }

    setSaving('running');

    try {
      await saveWorkout(workout);
    } catch {
      setSaving('failed');

      return;
    }

    leave();
  }

  function leave() {
    removeSnapshot(session.id);
    onClose();
  }

  return (
    <section className={styles.offer}>
      <h1 ref={headingRef} className={styles.title} tabIndex={-1}>
        {texts.unfinishedSession.title}
      </h1>
      <p className={styles.detail}>
        {texts.unfinishedSession.startedAt(formatDateAndTime(new Date(session.startedAt), language))}
      </p>
      <p className={styles.detail}>{texts.unfinishedSession.done(doneCount, totalCount)}</p>
      {saving === 'failed' && workout !== undefined && <SaveFailure workout={workout} onRetry={() => void save()} />}
      <div className={styles.actions}>
        {canResume && (
          <Button variant="primary" disabled={isSaving} onClick={onResume}>
            {texts.unfinishedSession.resume}
          </Button>
        )}
        {workout !== undefined && saving !== 'failed' && (
          <Button variant={canResume ? 'secondary' : 'primary'} disabled={isSaving} onClick={() => void save()}>
            {texts.unfinishedSession.save}
          </Button>
        )}
        <Button
          variant="ghost"
          disabled={isSaving}
          onClick={workout === undefined ? leave : () => setIsDiscardQuestionOpen(true)}
        >
          {texts.unfinishedSession.discard}
        </Button>
      </div>
      {isDiscardQuestionOpen && (
        <Dialog
          title={discardQuestion.title}
          closeLabel={discardQuestion.close}
          onClose={() => setIsDiscardQuestionOpen(false)}
          footer={
            <>
              <Button onClick={() => setIsDiscardQuestionOpen(false)}>{discardQuestion.keep}</Button>
              <Button variant="attention" onClick={leave}>
                {discardQuestion.confirm}
              </Button>
            </>
          }
        >
          {discardQuestion.message(texts.stageCount(doneCount))}
        </Dialog>
      )}
    </section>
  );
}
