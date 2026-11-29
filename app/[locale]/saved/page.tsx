import { getDictionary, normalizeLocale } from '@/lib/i18n/get-dictionary';
import { getArticles, getOpportunities, getProviders } from '@/lib/data';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/server';
import { SavedClient } from './client';
import type { SavedItem } from '@/lib/types';

export default async function SavedPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = normalizeLocale(rawLocale);
  const dict = getDictionary(locale);

  const [providers, articles, opportunities] = await Promise.all([
    getProviders(),
    getArticles(),
    getOpportunities(),
  ]);

  let savedItems: SavedItem[] = [];
  let isLoggedIn = false;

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
            .from('saved_items')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false });
          savedItems = (data || []) as SavedItem[];
        }
      }
    } catch {
      // Non-fatal
    }
  }

  return (
    <SavedClient
      locale={locale}
      dict={dict}
      isLoggedIn={isLoggedIn}
      initialItems={savedItems}
      providers={providers}
      articles={articles}
      opportunities={opportunities}
    />
  );
}
