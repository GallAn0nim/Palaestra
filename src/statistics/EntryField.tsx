import { type ComponentProps, useId } from 'react';
import { useLanguage } from '@/i18n/useLanguage';
import { describeEntryError } from './describeEntryError';
import styles from './EntryField.module.css';
import type { EntryError } from './manualEntry';

type EntryFieldProps = Omit<ComponentProps<'input'>, 'className' | 'id' | 'onChange'> & {
  label: string;
  error: EntryError | undefined;
  onChange: (value: string) => void;
};

export function EntryField({ label, error, onChange, ...inputProps }: EntryFieldProps) {
  const { texts } = useLanguage();
  const id = useId();

  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <input
        {...inputProps}
        id={id}
        className={styles.input}
        autoComplete="off"
        aria-invalid={error !== undefined}
        aria-describedby={error === undefined ? undefined : `${id}-error`}
        onChange={(event) => onChange(event.target.value)}
      />
      {error !== undefined && (
        <p id={`${id}-error`} className={styles.error}>
          {describeEntryError(error, texts)}
        </p>
      )}
    </div>
  );
}
