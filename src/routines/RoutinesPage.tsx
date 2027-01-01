import { useEffect, useState, useSyncExternalStore } from 'react';
import { useLanguage } from '@/i18n/useLanguage';
import { buildStages, estimateTime } from '@/session/buildStages';
import type { Settings } from '@/settings/settings';
import { StorageNotice } from '@/settings/StorageNotice';
import { Button } from '@/shared/Button';
import { IconButton } from '@/shared/IconButton';
import { useScreenHeading } from '@/shared/useScreenHeading';
import { DeleteQuestion } from './DeleteQuestion';
import { getSessionSettings } from './getSessionSettings';
import { getRoutineExercises, type Routine } from './routine';
import { RoutineDialog } from './RoutineDialog';
import { areRoutinesStored, subscribeToRoutines } from './routineStore';
import { formatRoutineHash } from './routinesAddress';
import styles from './RoutinesPage.module.css';

type RoutinesPageProps = {
  routines: readonly Routine[];
  settings: Settings;
  onSave: (routine: Routine) => void;
  onDelete: (routine: Routine) => void;
};

type OpenDialog = { kind: 'form'; routine?: Routine } | { kind: 'deleteQuestion'; routine: Routine };

export function RoutinesPage({ routines, settings, onSave, onDelete }: RoutinesPageProps) {
  const { texts } = useLanguage();
  const headingRef = useScreenHeading();
  const areStored = useSyncExternalStore(subscribeToRoutines, areRoutinesStored);
  const [openDialog, setOpenDialog] = useState<OpenDialog>();
  const hasRoutines = routines.length > 0;
  const closeDialog = () => setOpenDialog(undefined);

  // The buttons of a deleted routine disappear with it, and would take the focus with them.
  useEffect(() => {
    if (document.activeElement === document.body) {
      headingRef.current?.focus({ preventScroll: true });
    }
  }, [routines.length, headingRef]);

  function describeTime(routine: Routine) {
    const stages = buildStages(getRoutineExercises(routine), getSessionSettings(settings, routine));
    const { minutes, hasOpenSets } = estimateTime(stages);

    return hasOpenSets ? texts.plan.shortEstimateWithOpenSets(minutes) : texts.plan.shortEstimate(minutes);
  }

  function saveAndClose(routine: Routine) {
    onSave(routine);
    closeDialog();
  }

  function deleteAndClose(routine: Routine) {
    onDelete(routine);
    closeDialog();
  }

  return (
    <>
      <h1 ref={headingRef} className={styles.title} tabIndex={-1}>
        {texts.routines.title}
      </h1>
      <StorageNotice wasRefused={!areStored} />
      {hasRoutines ? (
        <ul className={styles.routines}>
          {routines.map((routine) => (
            <li key={routine.id} className={styles.routine}>
              <div className={styles.description}>
                <h2 className={styles.name}>
                  <a className={styles.link} href={formatRoutineHash(routine.id)}>
                    {routine.name}
                  </a>
                </h2>
                <p className={styles.size}>
                  <span>{texts.exerciseCount(routine.exerciseIds.length)}</span>
                  <span>{describeTime(routine)}</span>
                </p>
              </div>
              <Button
                aria-label={texts.routines.editRoutine(routine.name)}
                onClick={() => setOpenDialog({ kind: 'form', routine })}
              >
                {texts.routines.edit}
              </Button>
              <IconButton
                icon="delete"
                label={texts.routines.deleteRoutine(routine.name)}
                onClick={() => setOpenDialog({ kind: 'deleteQuestion', routine })}
              />
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.empty}>{texts.routines.empty}</p>
      )}
      <Button variant="primary" onClick={() => setOpenDialog({ kind: 'form' })}>
        {hasRoutines ? texts.routines.add : texts.routines.addFirst}
      </Button>
      {openDialog?.kind === 'form' && (
        <RoutineDialog
          routine={openDialog.routine}
          generalDurations={settings}
          onSave={saveAndClose}
          onClose={closeDialog}
        />
      )}
      {openDialog?.kind === 'deleteQuestion' && (
        <DeleteQuestion
          name={openDialog.routine.name}
          onKeep={closeDialog}
          onDelete={() => deleteAndClose(openDialog.routine)}
        />
      )}
    </>
  );
}
