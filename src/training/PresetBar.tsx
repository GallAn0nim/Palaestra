import type { Exercise } from '@/exercises/exercises';
import { EXERCISE_TEXTS } from '@/exercises/exerciseTexts';
import { useLanguage } from '@/i18n/useLanguage';
import { Button } from '@/shared/Button';
import styles from './PresetBar.module.css';
import { isPresetActive, PRESETS, togglePreset } from './selection';

type PresetBarProps = {
  selected: readonly Exercise[];
  canClear: boolean;
  onChange: (exercises: Exercise[]) => void;
};

export function PresetBar({ selected, canClear, onChange }: PresetBarProps) {
  const { language, texts } = useLanguage();
  const { groups } = EXERCISE_TEXTS[language];

  return (
    <section className={styles.bar} aria-label={texts.start.presets}>
      {PRESETS.map((preset) => (
        <button
          key={preset}
          type="button"
          className={styles.preset}
          aria-pressed={isPresetActive(preset, selected)}
          onClick={() => onChange(togglePreset(preset, selected))}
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
