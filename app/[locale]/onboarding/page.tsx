import { normalizeLocale } from '@/lib/i18n/get-dictionary';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/server';
import { OnboardingClient } from './client';

type OnboardingProfile = {
  display_name: string | null;
  preferred_lang: 'en' | 'hi' | 'mr';
  age_group: '18-25' | '26-35' | '36-45' | '46-60' | '60+' | null;
  district: string | null;
  consent_ai: boolean;
};

export default async function OnboardingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = normalizeLocale(rawLocale);

  let isLoggedIn = false;
  let initialProfile: OnboardingProfile | null = null;

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      if (supabase) {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (user) {
          isLoggedIn = true;
          const { data } = await supabase
            .from('profiles')
            .select('display_name, preferred_lang, age_group, district, consent_ai')
            .eq('id', user.id)
            .single();
          if (data) initialProfile = data as OnboardingProfile;
        }
      }
    } catch {
      // Fall back to guest onboarding
    }
  }

  return (
    <OnboardingClient
      locale={locale}
      isLoggedIn={isLoggedIn}
      initialProfile={initialProfile}
    />
  );
}
