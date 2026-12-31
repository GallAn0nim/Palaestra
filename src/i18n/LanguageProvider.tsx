import { type ReactNode, useEffect, useState } from 'react';
import { readStorage, writeStorage } from '@/shared/storage';
import { en } from './en';
import { detectLanguage, type Language, toLanguage } from './languages';
import { pl } from './pl';
import { LanguageContext } from './useLanguage';

const STORAGE_KEY = 'language';
const DICTIONARIES = { pl, en };

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState(
    () => toLanguage(readStorage(STORAGE_KEY)) ?? detectLanguage(navigator.languages),
  );

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  function changeLanguage(newLanguage: Language) {
    setLanguage(newLanguage);
    writeStorage(STORAGE_KEY, newLanguage);
  }

  return (
    <LanguageContext value={{ language, texts: DICTIONARIES[language], changeLanguage }}>{children}</LanguageContext>
  );
}
