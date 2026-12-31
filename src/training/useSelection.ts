import { useState } from 'react';
import type { Exercise } from '@/exercises/exercises';
import { readStorage, writeStorage } from '@/shared/storage';
import { parseSelection } from './selection';

const STORAGE_KEY = 'selection';

export function useSelection() {
  const [selected, setSelected] = useState(() => parseSelection(readStorage(STORAGE_KEY)));

  function changeSelection(exercises: Exercise[]) {
    setSelected(exercises);
    writeStorage(
      STORAGE_KEY,
      exercises.map((exercise) => exercise.id),
    );
  }

  return { selected, changeSelection };
}
