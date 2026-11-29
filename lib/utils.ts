import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { Locale, LocalizedText } from './types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getLocalizedText(
  text: LocalizedText | string | null | undefined,
  locale: Locale
): string {
  if (!text) return '';
  if (typeof text === 'string') return text;
  return text[locale] || text.en || text.hi || text.mr || '';
}

export function formatDueDate(dateStr: string, locale: Locale): string {
  try {
    const date = new Date(dateStr + 'T00:00:00');
    const locMap: Record<Locale, string> = {
      en: 'en-IN',
      hi: 'hi-IN',
      mr: 'mr-IN',
    };
    return new Intl.DateTimeFormat(locMap[locale], {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(date);
  } catch {
    return dateStr;
  }
}

export function isDueTodayOrOverdue(dateStr: string): boolean {
  const today = new Date().toISOString().slice(0, 10);
  return dateStr <= today;
}

/**
 * Generates a privacy-safe .ics calendar file string.
 * Uses generic wording ("Health Care Appointment") so sensitive condition names
 * never leak onto a shared phone's lock screen.
 */
export function generateReminderIcs(dueDate: string, id: string): string {
  const cleanDate = dueDate.replace(/-/g, '');
  const nowStamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//SakhiCare+//Health Reminder//EN',
    'BEGIN:VEVENT',
    `UID:sakhicare-${id}@sakhicare.app`,
    `DTSTAMP:${nowStamp}`,
    `DTSTART;VALUE=DATE:${cleanDate}`,
    'SUMMARY:SakhiCare+ Check-in Reminder',
    'DESCRIPTION:Your scheduled appointment or wellness check-in is due today.',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}
