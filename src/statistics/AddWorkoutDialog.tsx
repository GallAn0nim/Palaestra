import { type FormEvent, useId, useRef, useState } from 'react';
import { EXERCISES, type ExerciseId, GROUPS } from '@/exercises/exercises';
import { EXERCISE_TEXTS } from '@/exercises/exerciseTexts';
import { SaveFailure } from '@/history/SaveFailure';
import type { Workout } from '@/history/workout';
import { saveWorkout } from '@/history/workoutStore';
import { useLanguage } from '@/i18n/useLanguage';
import { Button } from '@/shared/Button';
import { Dialog } from '@/shared/Dialog';
import styles from './AddWorkoutDialog.module.css';
import { createManualWorkout } from './createManualWorkout';
import { describeEntryError } from './describeEntryError';
import { EntryField } from './EntryField';
import { getRepsFields, type ManualEntry } from './manualEntry';
import { EARLIEST_MANUAL_DAY } from './settings';
import { useManualEntry } from './useManualEntry';

type AddWorkoutDialogProps = {
  initialDay: string;
  today: string;
  onSaved: (day: string) => void;
  onClose: () => void;
};

type Saving = { state: 'notStarted' | 'running' } | { state: 'failed'; workout: Workout };

export function AddWorkoutDialog({ initialDay, today, onSaved, onClose }: AddWorkoutDialogProps) {
  const { language, texts } = useLanguage();
  const formId = useId();
  const formRef = useRef<HTMLFormElement>(null);
  // The same id in every attempt, so saving again never gives a second workout.
  const [workoutId] = useState(() => crypto.randomUUID());
  const { entry, parsedEntry, changeEntry, checkFields, findShownError } = useManualEntry(initialDay, today);
  const [saving, setSaving] = useState<Saving>({ state: 'notStarted' });
  const { groups, exercises } = EXERCISE_TEXTS[language];
  const { exerciseIds } = entry;
  const exercisesError = findShownError('exercises');
  const isCardioAmongOthers =
    exerciseIds.length > 1 && EXERCISES.some(({ id, group }) => group === 'cardio' && exerciseIds.includes(id));

  function changeForm(changes: Partial<ManualEntry>) {
    changeEntry(changes);
    // The failed workout no longer matches the form, so it must not be offered as a file.
    setSaving((current) => (current.state === 'failed' ? { state: 'notStarted' } : current));
  }

  function toggleExercise(id: ExerciseId) {
    changeForm({
      exerciseIds: exerciseIds.includes(id) ? exerciseIds.filter((chosenId) => chosenId !== id) : [...exerciseIds, id],
    });
  }

  async function save() {
    if (parsedEntry.state === 'wrong') {
      const wrongFields = [...parsedEntry.errors.keys()];
      checkFields(wrongFields);
      formRef.current?.querySelector<HTMLInputElement>(`[name="${wrongFields[0]}"]`)?.focus();

      return;
    }

    const workout = createManualWorkout(workoutId, parsedEntry.details);
    setSaving({ state: 'running' });

    try {
      await saveWorkout(workout);
    } catch {
      setSaving({ state: 'failed', workout });

      return;
    }

    onSaved(workout.date);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    void save();
  }

  return (
    <Dialog
      title={texts.manual.title}
      closeLabel={texts.manual.close}
      closedBy="closerequest"
      onClose={onClose}
      footer={
        <Button type="submit" form={formId} variant="primary" disabled={saving.state === 'running'}>
          {saving.state === 'running' ? texts.manual.saving : texts.manual.save}
        </Button>
      }
    >
      <form ref={formRef} id={formId} noValidate onSubmit={submit}>
        <div className={styles.basics}>
          <EntryField
            label={texts.manual.day}
            name="day"
            type="date"
            min={EARLIEST_MANUAL_DAY}
            max={today}
            value={entry.day}
            error={findShownError('day')}
            onChange={(day) => changeForm({ day })}
            onBlur={() => checkFields(['day'])}
          />
          <EntryField
            label={texts.manual.minutes}
            name="minutes"
            inputMode="numeric"
            value={entry.minutes}
            error={findShownError('minutes')}
            onChange={(minutes) => changeForm({ minutes })}
            onBlur={() => checkFields(['minutes'])}
          />
        </div>
        <fieldset className={styles.exercises} aria-describedby={`${formId}-hint`}>
          <legend>{texts.manual.exercises}</legend>
          <div id={`${formId}-hint`}>
            {exercisesError !== undefined && (
              <p className={styles.error}>{describeEntryError(exercisesError, texts)}</p>
            )}
            <p className={styles.hint}>{texts.manual.exercisesHint}</p>
            {isCardioAmongOthers && <p className={styles.hint}>{texts.manual.cardioHint}</p>}
          </div>
          {GROUPS.map((group) => (
            <div key={group}>
              <h3 className={styles.group}>{groups[group].name}</h3>
              {EXERCISES.filter((exercise) => exercise.group === group).map((exercise) => {
                const isChosen = exerciseIds.includes(exercise.id);
                const repsFields = isChosen ? getRepsFields(exercise) : [];

                return (
                  <div key={exercise.id}>
                    <label className={styles.exercise}>
                      <input
                        className={styles.checkbox}
                        type="checkbox"
                        name="exercises"
                        checked={isChosen}
                        onChange={() => toggleExercise(exercise.id)}
                      />
                      {exercises[exercise.id].name}
                    </label>
                    {repsFields.length > 0 && (
                      <fieldset className={styles.reps}>
                        <legend className={styles.hint}>{texts.manual.reps(exercises[exercise.id].name)}</legend>
                        <div className={styles.sets}>
                          {repsFields.map((field, index) => (
                            <EntryField
                              key={field}
                              label={texts.manual.set(index + 1)}
                              name={field}
                              inputMode="numeric"
                              value={entry.reps[field] ?? ''}
                              error={findShownError(field)}
                              onChange={(reps) => changeForm({ reps: { ...entry.reps, [field]: reps } })}
                              onBlur={() => checkFields([field])}
                            />
                          ))}
                        </div>
                      </fieldset>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </fieldset>
        {saving.state === 'failed' && (
          <div ref={scrollIntoView}>
            <SaveFailure workout={saving.workout} onRetry={() => void save()} />
          </div>
        )}
      </form>
    </Dialog>
  );
}

/** The form can be saved from any place, also far above the message about a failure. */
function scrollIntoView(element: HTMLElement | null) {
  element?.scrollIntoView({ block: 'nearest' });
}
