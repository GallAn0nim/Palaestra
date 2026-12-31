export const LANGUAGES = ['pl', 'en'] as const;

export type Language = (typeof LANGUAGES)[number];

export function toLanguage(value: unknown): Language | undefined {
  return LANGUAGES.find((language) => language === value);
}

/** `browserLanguages` are in the order the person prefers them, as in `navigator.languages`. */
export function detectLanguage(browserLanguages: readonly string[]): Language {
  for (const tag of browserLanguages) {
    const language = toLanguage(tag.toLowerCase().split('-')[0]);

    if (language !== undefined) {
      return language;
    }
  }

  return 'en';
}
