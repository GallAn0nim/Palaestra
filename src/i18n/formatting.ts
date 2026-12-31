import type { Language } from './languages';

type PluralForms = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string };

export function formatNumber(value: number, language: Language): string {
  return new Intl.NumberFormat(language).format(value);
}

export function formatDate(date: Date, language: Language): string {
  return new Intl.DateTimeFormat(language, { dateStyle: 'long' }).format(date);
}

export function formatDateAndTime(date: Date, language: Language): string {
  return new Intl.DateTimeFormat(language, { dateStyle: 'long', timeStyle: 'short' }).format(date);
}

export function selectPlural(count: number, language: Language, forms: PluralForms): string {
  return forms[new Intl.PluralRules(language).select(count)] ?? forms.other;
}

/** `day` is a calendar day such as 2027-01-12, which is the same in every time zone. */
export function formatDay(day: string, language: Language): string {
  return formatInUtc(day, language, { dateStyle: 'long' });
}

export function formatDayWithWeekday(day: string, language: Language): string {
  return formatInUtc(day, language, { dateStyle: 'full' });
}

export function formatDayOfMonth(day: string, language: Language): string {
  return formatInUtc(day, language, { day: 'numeric' });
}

export function formatMonthOfDay(day: string, language: Language): string {
  return formatInUtc(day, language, { month: 'long', year: 'numeric' });
}

export function formatWeekday(day: string, language: Language, length: 'short' | 'long'): string {
  return formatInUtc(day, language, { weekday: length });
}

export function formatTime(date: Date, language: Language): string {
  return new Intl.DateTimeFormat(language, { timeStyle: 'short' }).format(date);
}

function formatInUtc(day: string, language: Language, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat(language, { ...options, timeZone: 'UTC' }).format(new Date(`${day}T00:00:00Z`));
}
