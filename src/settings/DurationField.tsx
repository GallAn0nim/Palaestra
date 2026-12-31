import { useLanguage } from '@/i18n/useLanguage';
import { NumberField } from '@/shared/NumberField';
import { DURATION_LIMITS, type DurationName } from './settings';

type DurationFieldProps = {
  name: DurationName;
  value: number;
  onChange: (value: number) => void;
};

export function DurationField({ name, value, onChange }: DurationFieldProps) {
  const { texts } = useLanguage();
  const { min, max } = DURATION_LIMITS[name];
  const { label, hint, unit } = texts.settings.durations[name];

  return (
    <NumberField
      label={label}
      hint={hint}
      unit={unit}
      value={value}
      min={min}
      max={max}
      rangeMessage={texts.settings.allowedRange(min, max, unit)}
      onChange={onChange}
    />
  );
}
