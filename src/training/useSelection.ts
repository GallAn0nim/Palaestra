import { useState } from 'react';
import type { Exercise } from '@/exercises/exercises';
import { readStorage, removeStorage, writeStorage } from '@/shared/storage';
import { parseSelection } from './selection';

const SELECTION_KEY = 'selection';
const CHOSEN_ROUTINE_KEY = 'chosenRoutine';

/** Keeps the chosen exercises and the id of the chosen routine, whose exercises may have been changed since. */
export function useSelection() {
  const [selected, setSelected] = useState(() => parseSelection(readStorage(SELECTION_KEY)));
  const [chosenRoutineId, setChosenRoutineId] = useState(readChosenRoutineId);

  function changeSelection(exercises: Exercise[]) {
    setSelected(exercises);
    writeStorage(
      SELECTION_KEY,
      exercises.map((exercise) => exercise.id),
    );
  }

  function changeChosenRoutine(id: string | undefined) {
    setChosenRoutineId(id);

    if (id === undefined) {
      removeStorage(CHOSEN_ROUTINE_KEY);
    } else {
      writeStorage(CHOSEN_ROUTINE_KEY, id);
    }
  }

  return { selected, chosenRoutineId, changeSelection, changeChosenRoutine };
}

function readChosenRoutineId(): string | undefined {
  const stored = readStorage(CHOSEN_ROUTINE_KEY);

  return typeof stored === 'string' ? stored : undefined;
}
