import { getDictionary, normalizeLocale } from '@/lib/i18n/get-dictionary';
import { getReminderTemplates } from '@/lib/data';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/server';
import { RemindersClient } from './client';
import type { UserReminder } from '@/lib/types';

export default async function RemindersPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = normalizeLocale(rawLocale);
  const dict = getDictionary(locale);
  const templates = await getReminderTemplates();

  let reminders: UserReminder[] = [];
  let isLoggedIn = false;

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      if (supabase) {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          isLoggedIn = true;
          const { data } = await supabase
            .from('user_reminders')
            .select('*, template:reminder_templates(*)')
            .eq('user_id', user.id)
            .order('due_date', { ascending: true });
          reminders = (data || []) as UserReminder[];
        }
      }
    } catch { /* non-fatal */ }
  }

  return (
    <RemindersClient
      locale={locale}
      dict={dict}
      templates={templates}
      initialReminders={reminders}
      isLoggedIn={isLoggedIn}
    />
  );
}
