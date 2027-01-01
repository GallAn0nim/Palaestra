import { type FormEvent, useId, useRef, useState } from 'react';
import { type ExerciseId, EXERCISES, GROUPS } from '@/exercises/exercises';
import { EXERCISE_TEXTS } from '@/exercises/exerciseTexts';
import { useLanguage } from '@/i18n/useLanguage';
import { DurationField } from '@/settings/DurationField';
import { DURATION_NAMES, type DurationName, type Durations, parseDurations } from '@/settings/settings';
import { Button } from '@/shared/Button';
import { Dialog } from '@/shared/Dialog';
import { Switch } from '@/shared/Switch';
import { orderExercises } from './orderExercises';
import { parseRoutine, parseRoutineName } from './parseRoutine';
import { type Routine, ROUTINE_NAME_MAX_LENGTH } from './routine';
import styles from './RoutineDialog.module.css';

type RoutineDialogProps = {
  /** Undefined for a new routine. */
  routine: Routine | undefined;
  generalDurations: Durations;
  onSave: (routine: Routine) => void;
  onClose: () => void;
};

/** What the person typed and chose. A wrong duration is missing; without own durations there are none. */
type RoutineEntry = {
  name: string;
  exerciseIds: readonly ExerciseId[];
  durations?: Partial<Durations>;
};

export function RoutineDialog({ routine, generalDurations, onSave, onClose }: RoutineDialogProps) {
  const { language, texts } = useLanguage();
  const formTexts = texts.routines.form;
  const { groups, exercises } = EXERCISE_TEXTS[language];
  const formId = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [entry, setEntry] = useState<RoutineEntry>(routine ?? { name: '', exerciseIds: [] });
  const [wasNameLeft, setWasNameLeft] = useState(false);
  const [wasSaveTried, setWasSaveTried] = useState(false);
  const { name, exerciseIds, durations } = entry;
  const hasOwnDurations = durations !== undefined;
  const isNameWrong = (wasNameLeft || wasSaveTried) && parseRoutineName(name) === undefined;
  const areExercisesMissing = wasSaveTried && exerciseIds.length === 0;

  function changeEntry(changes: Partial<RoutineEntry>) {
    setEntry((current) => ({ ...current, ...changes }));
  }

  function changeDuration(durationName: DurationName, value: number | undefined) {
    setEntry((current) => ({ ...current, durations: { ...current.durations, [durationName]: value } }));
  }

  function toggleExercise(id: ExerciseId) {
    changeEntry({
      exerciseIds: exerciseIds.includes(id) ? exerciseIds.filter((chosenId) => chosenId !== id) : [...exerciseIds, id],
    });
  }

  function save(event: FormEvent) {
    event.preventDefault();
    const entered = parseRoutine({
      ...entry,
      id: routine?.id ?? crypto.randomUUID(),
      exerciseIds: orderExercises({ ids: exerciseIds, routineIds: routine?.exerciseIds }).map(({ id }) => id),
    });

    if (entered === undefined) {
      setWasSaveTried(true);
      formRef.current?.querySelector<HTMLInputElement>(`[name="${findWrongField(entry)}"]`)?.focus();

      return;
    }

    onSave(entered);
  }

  return (
    <Dialog
      title={routine === undefined ? formTexts.newTitle : formTexts.editTitle}
      closeLabel={formTexts.close}
      closedBy="closerequest"
      onClose={onClose}
      footer={
        <Button type="submit" form={formId} variant="primary">
          {formTexts.save}
        </Button>
      }
    >
      <form ref={formRef} id={formId} noValidate onSubmit={save}>
        <section aria-labelledby={`${formId}-basics`}>
          <h3 id={`${formId}-basics`} className={styles.title}>
            {formTexts.basics}
          </h3>
          <div className={styles.name}>
            <label htmlFor={`${formId}-name`}>{formTexts.name}</label>
            <input
              id={`${formId}-name`}
              name="name"
              className={styles.input}
              autoComplete="off"
              value={name}
              aria-invalid={isNameWrong}
              aria-describedby={isNameWrong ? `${formId}-name-error` : undefined}
              onChange={(event) => changeEntry({ name: event.target.value })}
              onBlur={() => setWasNameLeft(true)}
            />
            {/* Always there, so that the switch does not move under the finger when the error appears. */}
            <p id={`${formId}-name-error`} className={styles.nameError}>
              {isNameWrong && formTexts.nameWrong(ROUTINE_NAME_MAX_LENGTH)}
            </p>
          </div>
          <Switch
            label={formTexts.ownDurations}
            isOn={hasOwnDurations}
            onChange={(isOn) => changeEntry({ durations: isOn ? generalDurations : undefined })}
          />
          {!hasOwnDurations && <p className={styles.hint}>{formTexts.followsSettings}</p>}
          {/* The key empties fields that still hold a wrong number when own durations are turned off. */}
          <div key={String(hasOwnDurations)} className={styles.durations}>
            {DURATION_NAMES.map((durationName) => (
              <DurationField
                key={durationName}
                name={durationName}
                value={durations?.[durationName] ?? generalDurations[durationName]}
                isDisabled={!hasOwnDurations}
                onChange={(value) => changeDuration(durationName, value)}
                onType={(value) => changeDuration(durationName, value)}
              />
            ))}
          </div>
        </section>
        <fieldset
          className={styles.exercises}
          aria-describedby={areExercisesMissing ? `${formId}-exercises-error` : undefined}
        >
          <legend className={styles.title}>{formTexts.exercises}</legend>
          {areExercisesMissing && (
            <p id={`${formId}-exercises-error`} className={styles.error}>
              {formTexts.exercisesMissing}
            </p>
          )}
          {GROUPS.map((group) => (
            <div key={group}>
              <h4 className={styles.group}>{groups[group].name}</h4>
              {EXERCISES.filter((exercise) => exercise.group === group).map(({ id }) => (
                <label key={id} className={styles.exercise}>
                  <input
                    className={styles.checkbox}
                    type="checkbox"
                    name="exercises"
                    checked={exerciseIds.includes(id)}
                    onChange={() => toggleExercise(id)}
                  />
                  {exercises[id].name}
                </label>
              ))}
            </div>
          ))}
        </fieldset>
      </form>
    </Dialog>
  );
}

/** Returns the name of the first wrong field of an entry that cannot be saved, in the order of the form. */
function findWrongField({ name, durations }: RoutineEntry): string {
  if (parseRoutineName(name) === undefined) {
    return 'name';
  }

  const correctDurations = parseDurations(durations ?? {});
  const wrongDuration = DURATION_NAMES.find((durationName) => correctDurations[durationName] === undefined);

  return durations !== undefined && wrongDuration !== undefined ? wrongDuration : 'exercises';
}
