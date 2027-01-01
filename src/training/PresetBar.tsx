import type { Exercise } from '@/exercises/exercises';
import { EXERCISE_TEXTS } from '@/exercises/exerciseTexts';
import { useLanguage } from '@/i18n/useLanguage';
import { Button } from '@/shared/Button';
import styles from './PresetBar.module.css';
import { getPresetExercises, type Preset, PRESETS } from './selection';

type PresetBarProps = {
  activePreset: Preset | undefined;
  canClear: boolean;
  onChange: (exercises: Exercise[]) => void;
};

export function PresetBar({ activePreset, canClear, onChange }: PresetBarProps) {
  const { language, texts } = useLanguage();
  const { groups } = EXERCISE_TEXTS[language];

  return (
    <section className={styles.bar} aria-label={texts.start.presets}>
      {PRESETS.map((preset) => (
        <button
          key={preset}
          type="button"
          className={styles.preset}
          aria-pressed={preset === activePreset}
          onClick={() => onChange(getPresetExercises(preset))}
        >
          {preset === 'everything' ? texts.start.everything : groups[preset].name}
        </button>
      ))}
      <Button variant="ghost" disabled={!canClear} onClick={() => onChange([])}>
        {texts.start.clear}
      </Button>
    </section>
  );
}
