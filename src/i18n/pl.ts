import { formatNumber, selectPlural } from './formatting';

export const pl = {
  exerciseCount: (count: number) =>
    `${formatNumber(count, 'pl')} ${selectPlural(count, 'pl', { one: 'ćwiczenie', few: 'ćwiczenia', other: 'ćwiczeń' })}`,
  stageCount: (count: number) =>
    `${formatNumber(count, 'pl')} ${selectPlural(count, 'pl', { one: 'etap', few: 'etapy', other: 'etapów' })}`,
  length: {
    sets: (count: number) => `${count} ${selectPlural(count, 'pl', { one: 'seria', few: 'serie', other: 'serii' })}`,
    seconds: (seconds: number) => `${seconds} s`,
    minutes: (minutes: number) => `${minutes} min`,
    reps: (reps: number, secondsPerRep: number) => `${reps} × ${secondsPerRep} s`,
    perSide: (length: string) => `${length} na stronę`,
  },
  header: {
    tagline: 'Trening w domu',
    openSettings: 'Ustawienia',
  },
  start: {
    title: 'Twój trening.',
    subtitle: 'Krótko. Regularnie. Bez komplikowania.',
    presets: 'Gotowe zestawy',
    everything: 'Wszystko',
    clear: 'Wyczyść',
    openDetails: (exercise: string) => `Szczegóły: ${exercise}`,
  },
  details: {
    close: 'Zamknij szczegóły',
    dose: 'Zalecenie',
    inSession: 'W sesji',
    cues: 'Technika',
    add: 'Dodaj do sesji',
    remove: 'Usuń z sesji',
  },
  plan: {
    title: 'Plan sesji',
    empty: 'Wybierz ćwiczenia z listy albo skorzystaj z gotowego zestawu.',
    removeExercise: (exercise: string) => `Usuń z sesji: ${exercise}`,
    estimate: (minutes: number) => `Około ${minutes} min z przygotowaniem i przerwami.`,
    estimateWithOpenSets: (minutes: number) =>
      `Około ${minutes} min z przygotowaniem i przerwami. Do tego dochodzi czas serii, które kończysz samodzielnie.`,
    start: 'Rozpocznij trening',
    startShort: 'Rozpocznij',
  },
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
