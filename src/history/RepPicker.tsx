import type { ChangeEvent } from 'react';
import { useLanguage } from '@/i18n/useLanguage';
import { Button } from '@/shared/Button';
import styles from './RepPicker.module.css';
import { REPS_MAX } from './settings';
import type { RepSuggestion } from './suggestReps';

type RepPickerProps = {
  /** Names the set, for example "Push-ups · Set 1 of 3". */
  setName: string;
  suggestion: RepSuggestion;
  reps: number | undefined;
  onChange: (reps: number | undefined) => void;
};

export function RepPicker({ setName, suggestion, reps, onChange }: RepPickerProps) {
  const { texts } = useLanguage();
  const counts = Array.from({ length: REPS_MAX }, (_, index) => index + 1);
  const isOnButton = (count: number) => count >= suggestion.min && count <= suggestion.max;
  const listedReps = reps === undefined || isOnButton(reps) ? '' : String(reps);

  function chooseFromList(event: ChangeEvent<HTMLSelectElement>) {
    onChange(event.target.value === '' ? undefined : Number(event.target.value));
  }

  return (
    <fieldset className={styles.picker}>
      <legend className={styles.question}>
        {texts.reps.question} <span className={styles.setName}>{setName}</span>
      </legend>
      <div className={styles.counts}>
        {counts.filter(isOnButton).map((count) => (
          <button
            key={count}
            type="button"
            className={count === suggestion.last ? `${styles.count} ${styles.isLast}` : styles.count}
            aria-pressed={count === reps}
            onClick={() => onChange(count)}
          >
            {count} {count === suggestion.last && <span className={styles.lastLabel}>{texts.reps.last}</span>}
          </button>
        ))}
      </div>
      <div className={styles.others}>
        <label className={styles.list}>
          {texts.reps.other}
          <span className={styles.selectBox}>
            <select className={styles.select} value={listedReps} onChange={chooseFromList}>
              <option value="">–</option>
              {counts
                .filter((count) => !isOnButton(count))
                .map((count) => (
                  <option key={count} value={count}>
                    {count}
                  </option>
                ))}
            </select>
          </span>
        </label>
        <Button variant="ghost" disabled={reps === undefined} onClick={() => onChange(undefined)}>
          {texts.reps.clear}
        </Button>
      </div>
    </fieldset>
  );
}
