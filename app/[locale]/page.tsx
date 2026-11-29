import Link from 'next/link';
import { getDictionary, normalizeLocale } from '@/lib/i18n/get-dictionary';
import { getArticles, getReminderTemplates } from '@/lib/data';
import { getLocalizedText, isDueTodayOrOverdue, formatDueDate } from '@/lib/utils';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/server';

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = normalizeLocale(rawLocale);
  const dict = getDictionary(locale);
  const t = dict.home;

  // Load articles and templates (always from seed fallback)
  const [articles, templates] = await Promise.all([
    getArticles(),
    getReminderTemplates(),
  ]);

  // Try to get user's pending reminders
  let dueReminders: { id: string; custom_title: string | null; due_date: string; template?: { title: { en: string; hi: string; mr: string } } | null }[] = [];
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      if (supabase) {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data } = await supabase
            .from('user_reminders')
            .select('id, custom_title, due_date, template:reminder_templates(title)')
            .eq('user_id', user.id)
            .eq('status', 'pending')
            .order('due_date', { ascending: true })
            .limit(3);
          dueReminders = (data || []).map((row) => ({
            id: String(row.id),
            custom_title: row.custom_title ? String(row.custom_title) : null,
            due_date: String(row.due_date),
            template: Array.isArray(row.template)
              ? (row.template[0] as { title: { en: string; hi: string; mr: string } } | undefined) ?? null
              : (row.template as { title: { en: string; hi: string; mr: string } } | null),
          }));
        }
      }
    } catch { /* non-fatal */ }
  }

  const QUICK_ACTIONS = [
    { icon: 'health_and_safety', href: `/${locale}/care`, title: t.findCare, desc: t.findCareDesc, color: 'bg-[#ffdbd1] text-[#2a110a]' },
    { icon: 'psychology_alt', href: `/${locale}/assistant`, title: t.askSakhi, desc: t.askSakhiDesc, color: 'bg-[#f2e39c] text-[#2a110a]' },
    { icon: 'task_alt', href: `/${locale}/reminders`, title: t.reminders, desc: t.remindersDesc, color: 'bg-[#dfe9a2] text-[#293000]' },
    { icon: 'work_outline', href: `/${locale}/opportunities`, title: t.opportunities, desc: t.opportunitiesDesc, color: 'bg-[#eee8d9] text-[#1d1c13]' },
  ];

  const CATEGORY_ICONS: Record<string, string> = {
    maternal: 'pregnant_woman', menstrual: 'water_drop', nutrition: 'nutrition',
    mental: 'psychology', screening: 'biotech',
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 flex flex-col gap-6 animate-fade-up">

      {/* Greeting */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className="text-label-sm text-[#695f26] uppercase tracking-widest font-bold">
            {locale === 'hi' ? 'आपका स्वागत है' : locale === 'mr' ? 'आपले स्वागत आहे' : 'Welcome back'}
          </p>
          <h1 className="text-headline-lg text-[#2a110a]">
            {t.greeting} <span className="inline-block">🌸</span>
          </h1>
          <p className="text-body-md text-[#504441]">{t.subtitle}</p>
        </div>
        <Link href={`/${locale}/onboarding`} title="Personalize SakhiCare+">
          <img
            src="/images/sakhi-mascot.png"
            alt="Sakhi Companion"
            className="w-16 h-16 rounded-2xl object-cover border border-[#d4c3be]/50 shadow-sm shrink-0 hover:scale-105 transition-transform"
          />
        </Link>
      </div>

      {/* Quick Actions Grid */}
      <section>
        <h2 className="text-title-md text-[#2a110a] mb-3">{t.quickActions}</h2>
        <div className="grid grid-cols-2 gap-3">
          {QUICK_ACTIONS.map((a) => (
            <Link
              key={a.href}
              href={a.href}
              className="flex flex-col gap-2 p-4 rounded-2xl bg-[#ffffff] card-shadow hover:shadow-md border border-[#d4c3be]/30 transition-all active:scale-95"
            >
              <div className={`w-10 h-10 rounded-xl ${a.color} flex items-center justify-center`}>
                <span className="material-symbols-outlined text-[22px]">{a.icon}</span>
              </div>
              <div>
                <p className="text-title-md text-[#2a110a] leading-tight">{a.title}</p>
                <p className="text-body-sm text-[#504441] mt-0.5">{a.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Reminders strip */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-title-md text-[#2a110a] flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[20px] text-[#695f26]">task_alt</span>
            {t.todaysReminders}
          </h2>
          <Link href={`/${locale}/reminders`} className="text-label-md text-[#695f26] hover:underline">
            {t.viewAll}
          </Link>
        </div>

        {dueReminders.length > 0 ? (
          <div className="flex flex-col gap-2">
            {dueReminders.map((r) => {
              const title = r.custom_title ||
                (r.template ? getLocalizedText(r.template.title as { en: string; hi: string; mr: string }, locale) : '');
              const overdue = isDueTodayOrOverdue(r.due_date);
              return (
                <div key={r.id} className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#f9f3e4] border border-[#d4c3be]/30">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${overdue ? 'bg-[#ffdad6] text-[#93000a]' : 'bg-[#f2e39c] text-[#2a110a]'}`}>
                    <span className="material-symbols-outlined text-[16px]">
                      {overdue ? 'priority_high' : 'schedule'}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-title-md text-[#2a110a] truncate">{title}</p>
                    <p className="text-body-sm text-[#504441]">{formatDueDate(r.due_date, locale)}</p>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-4 rounded-2xl bg-[#f9f3e4] border border-dashed border-[#d4c3be] text-center">
            <p className="text-body-md text-[#504441] mb-3">{t.noReminders}</p>
            <Link
              href={`/${locale}/reminders`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#42251d] text-white text-label-md hover:bg-[#2a110a] transition-colors"
            >
              <span className="material-symbols-outlined text-[16px]">add</span>
              {t.addReminder}
            </Link>
          </div>
        )}
      </section>

      {/* Featured Articles */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-title-md text-[#2a110a] flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[20px] text-[#695f26]">menu_book</span>
            {t.featuredGuides}
          </h2>
          <Link href={`/${locale}/learn`} className="text-label-md text-[#695f26] hover:underline">
            {t.viewAll}
          </Link>
        </div>
        <div className="flex flex-col gap-3">
          {articles.slice(0, 3).map((a) => (
            <Link
              key={a.id}
              href={`/${locale}/learn/${a.slug}`}
              className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#ffffff] card-shadow border border-[#d4c3be]/20 hover:border-[#d5c783] transition-all"
            >
              <div className="w-10 h-10 rounded-xl bg-[#f2e39c] text-[#2a110a] flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[20px]">
                  {CATEGORY_ICONS[a.category] || 'article'}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-title-md text-[#2a110a] line-clamp-1">
                  {getLocalizedText(a.title, locale)}
                </p>
                <p className="text-body-sm text-[#504441] capitalize">{a.category} · {a.source_name}</p>
              </div>
              <span className="material-symbols-outlined text-[18px] text-[#695f26] shrink-0">chevron_right</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Privacy promise */}
      <div className="flex items-start gap-2 p-3.5 rounded-2xl bg-[#f9f3e4] border border-[#d4c3be]/30">
        <span className="material-symbols-outlined text-[18px] text-[#695f26] mt-0.5 shrink-0">shield_lock</span>
        <p className="text-body-sm text-[#504441]">{t.privacyPromise}</p>
      </div>
    </div>
  );
}
