import { type KeyboardEvent, useId, useState } from 'react';
import styles from './NumberField.module.css';
import { parseWithinRange } from './parseWithinRange';

type NumberFieldProps = {
  label: string;
  hint?: string;
  unit: string;
  value: number;
  min: number;
  max: number;
  rangeMessage: string;
  onChange: (value: number) => void;
};

/** Reports a new value when the person leaves the field, so a half-typed number is never used. */
export function NumberField({ label, hint, unit, value, min, max, rangeMessage, onChange }: NumberFieldProps) {
  const id = useId();
  const [typedText, setTypedText] = useState<string>();
  const [wasLeft, setWasLeft] = useState(false);

  const typedNumber = typedText === undefined ? value : parseWithinRange(typedText, min, max);
  const hasError = wasLeft && typedNumber === undefined;

  function commit() {
    if (typedNumber === undefined) {
      setWasLeft(true);

      return;
    }

    setTypedText(undefined);
    setWasLeft(false);

    if (typedNumber !== value) {
      onChange(typedNumber);
    }
  }

  function commitOnEnter(event: KeyboardEvent) {
    if (event.key === 'Enter') {
      commit();
    }
  }

  return (
    <div>
      <div className={styles.row}>
        <label htmlFor={id}>
          {label}
          {hint !== undefined && <span className={styles.hint}>{hint}</span>}
        </label>
        <span className={styles.control}>
          <input
            id={id}
            className={styles.input}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={typedText ?? value}
            aria-invalid={hasError}
            aria-describedby={hasError ? `${id}-unit ${id}-error` : `${id}-unit`}
            onChange={(event) => setTypedText(event.target.value)}
            onBlur={commit}
            onKeyDown={commitOnEnter}
          />
          <span id={`${id}-unit`} className={styles.unit}>
            {unit}
          </span>
        </span>
      </div>
      {hasError && (
        <p id={`${id}-error`} className={styles.error} role="alert">
          {rangeMessage}
        </p>
      )}
    </div>
  );
}
