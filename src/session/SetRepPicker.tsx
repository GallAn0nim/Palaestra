import { RepPicker } from '@/history/RepPicker';
import { suggestReps } from '@/history/suggestReps';
import type { Workout } from '@/history/workout';
import { useLanguage } from '@/i18n/useLanguage';
import { describeStage } from './describeStage';
import type { CountedSet, SessionState } from './sessionReducer';

type SetRepPickerProps = {
  countedSet: CountedSet;
  session: SessionState;
  earlierWorkouts: readonly Workout[];
  onRecord: (stageIndex: number, reps: number | undefined) => void;
};

/** Asks how many repetitions one set of the session had. */
export function SetRepPicker({ countedSet, session, earlierWorkouts, onRecord }: SetRepPickerProps) {
  const { language, texts } = useLanguage();
  const { stageIndex, stage, reps } = countedSet;
  const { title, detail } = describeStage(stage, language, texts);

  return (
    <RepPicker
      setName={`${title} · ${detail}`}
      suggestion={suggestReps(earlierWorkouts, session, stage)}
      reps={reps}
      onChange={(newReps) => onRecord(stageIndex, newReps)}
    />
  );
}
