import { formatNumber, selectPlural } from './formatting';

export const pl = {
  exerciseCount: (count: number) =>
    `${formatNumber(count, 'pl')} ${selectPlural(count, 'pl', { one: 'ćwiczenie', few: 'ćwiczenia', other: 'ćwiczeń' })}`,
  settings: {
    title: 'Ustawienia',
    close: 'Zamknij ustawienia',
    done: 'Gotowe',
    restoreDefaults: 'Przywróć domyślne',
    durations: {
      strengthRestSeconds: { label: 'Przerwy siłowe', hint: 'Między seriami i ćwiczeniami siłowymi', unit: 's' },
      transitionSeconds: {
        label: 'Zmiana ćwiczenia lub strony',
        hint: 'Przy ćwiczeniach mobilności i cardio',
        unit: 's',
      },
      preparationSeconds: { label: 'Czas na przygotowanie', hint: 'Przed pierwszym ćwiczeniem', unit: 's' },
      runMinutes: { label: 'Bieg / marszobieg', hint: 'Czas w sesji', unit: 'min' },
      walkMinutes: { label: 'Spacer / bieżnia', hint: 'Czas w sesji', unit: 'min' },
    },
    allowedRange: (min: number, max: number, unit: string) => `Wpisz liczbę całkowitą od ${min} do ${max} ${unit}.`,
    sounds: 'Sygnały dźwiękowe',
    animations: 'Animacje',
    language: 'Język',
    hint: 'Serie siłowe kończysz samodzielnie. Ustawienia i wybór ćwiczeń zapisują się w tej przeglądarce.',
    notRemembered:
      'Przeglądarka nie pozwala na zapis. Ustawienia i wybór ćwiczeń działają, ale znikną po zamknięciu strony.',
  },
};

export type Dictionary = typeof pl;
