import { createContext, useContext } from 'react';
import type { Language } from './languages';
import type { Dictionary } from './pl';

type LanguageContextValue = {
  language: Language;
  texts: Dictionary;
  changeLanguage: (language: Language) => void;
};

export const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export function useLanguage(): LanguageContextValue {
  const value = useContext(LanguageContext);

  if (value === undefined) {
    throw new Error('useLanguage must be used inside LanguageProvider.');
  }

  return value;
}
