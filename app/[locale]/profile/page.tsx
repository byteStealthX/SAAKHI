import { getDictionary, normalizeLocale } from '@/lib/i18n/get-dictionary';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/server';
import { ProfileClient } from './client';
import type { Profile } from '@/lib/types';

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = normalizeLocale(rawLocale);
  const dict = getDictionary(locale);

  let profile: Profile | null = null;
  let isLoggedIn = false;

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      if (supabase) {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          isLoggedIn = true;
          const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single();
          profile = data as Profile | null;
        }
      }
    } catch { /* non-fatal */ }
  }

  return <ProfileClient locale={locale} dict={dict} profile={profile} isLoggedIn={isLoggedIn} />;
}
