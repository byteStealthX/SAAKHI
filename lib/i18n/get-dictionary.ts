import type { Locale } from '@/lib/types';
import en from './messages/en.json';
import hi from './messages/hi.json';
import mr from './messages/mr.json';

export type Dictionary = typeof en;

const dictionaries: Record<Locale, Dictionary> = {
  en,
  hi,
  mr,
};

export function normalizeLocale(raw: string | undefined): Locale {
  if (raw === 'hi' || raw === 'mr') return raw;
  return 'en';
}

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale] || dictionaries.en;
}
