import { useId } from 'react';
import { LANGUAGES, type Language } from '@/i18n/languages';
import { useLanguage } from '@/i18n/useLanguage';
import styles from './LanguageChoice.module.css';

/** Each language is written in itself, so a person can find theirs in an interface they cannot read. */
const LANGUAGE_NAMES: Record<Language, string> = { pl: 'Polski', en: 'English' };

export function LanguageChoice() {
  const groupName = useId();
  const { language, texts, changeLanguage } = useLanguage();

  return (
    <fieldset className={styles.choice}>
      <legend className={styles.legend}>{texts.settings.language}</legend>
      {LANGUAGES.map((option) => (
        <label key={option} className={styles.option} lang={option}>
          <input
            className={styles.radio}
            type="radio"
            name={groupName}
            checked={option === language}
            onChange={() => changeLanguage(option)}
          />
          {LANGUAGE_NAMES[option]}
        </label>
      ))}
    </fieldset>
  );
}
