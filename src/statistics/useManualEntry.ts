import { useState } from 'react';
import { type EntryError, type ManualEntry, parseManualEntry } from './manualEntry';

/** Holds the form of a workout added by hand. An error appears after the person left its field or tried to save. */
export function useManualEntry(initialDay: string, today: string) {
  const [entry, setEntry] = useState<ManualEntry>({ day: initialDay, minutes: '', exerciseIds: [], reps: {} });
  const [checkedFields, setCheckedFields] = useState<readonly string[]>([]);
  const parsedEntry = parseManualEntry(entry, today);

  return {
    entry,
    parsedEntry,
    changeEntry: (changes: Partial<ManualEntry>) => setEntry((current) => ({ ...current, ...changes })),
    checkFields: (fields: readonly string[]) => setCheckedFields((current) => [...current, ...fields]),
    findShownError(field: string): EntryError | undefined {
      return parsedEntry.state === 'wrong' && checkedFields.includes(field) ? parsedEntry.errors.get(field) : undefined;
    },
  };
}
