import { useEffect, useState } from 'react';
import { readStorage, writeStorage } from '@/shared/storage';
import { applyDefaults, parseChoices, type SettingsChoices } from './settings';

const STORAGE_KEY = 'settings';

export function useSettings() {
  const [choices, setChoices] = useState(() => parseChoices(readStorage(STORAGE_KEY)));
  const settings = applyDefaults(choices, window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    document.documentElement.dataset.animations = settings.hasAnimations ? 'on' : 'off';
  }, [settings.hasAnimations]);

  function saveChoices(newChoices: SettingsChoices) {
    setChoices(newChoices);
    writeStorage(STORAGE_KEY, newChoices);
  }

  return {
    settings,
    changeSettings: (changes: SettingsChoices) => saveChoices({ ...choices, ...changes }),
    restoreDefaults: () => saveChoices({}),
  };
}
