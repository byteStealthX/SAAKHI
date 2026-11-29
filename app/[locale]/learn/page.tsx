import { getDictionary, normalizeLocale } from '@/lib/i18n/get-dictionary';
import { getArticles } from '@/lib/data';
import { getLocalizedText } from '@/lib/utils';
import Link from 'next/link';

const CATEGORIES = ['maternal', 'menstrual', 'nutrition', 'mental', 'screening'] as const;
const CATEGORY_ICONS: Record<string, string> = {
  maternal: 'pregnant_woman', menstrual: 'water_drop', nutrition: 'nutrition',
  mental: 'psychology', screening: 'biotech',
};
const CATEGORY_COLORS: Record<string, string> = {
  maternal: 'bg-[#ffdbd1]', menstrual: 'bg-[#f2e39c]', nutrition: 'bg-[#dfe9a2]',
  mental: 'bg-[#eee8d9]', screening: 'bg-[#f9f3e4]',
};

export default async function LearnPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ category?: string }>;
}) {
  const [{ locale: rawLocale }, sp] = await Promise.all([params, searchParams]);
  const locale = normalizeLocale(rawLocale);
  const dict = getDictionary(locale);
  const t = dict.learn;
  const activeCategory = sp.category || 'all';
  const articles = await getArticles(activeCategory === 'all' ? undefined : activeCategory);

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 flex flex-col gap-5 animate-fade-up">
      <div>
        <h1 className="text-headline-md text-[#2a110a]">{t.title}</h1>
        <p className="text-body-md text-[#504441] mt-1">{t.subtitle}</p>
      </div>

      {/* Category tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        <Link
          href={`/${locale}/learn`}
          className={`chip shrink-0 ${activeCategory === 'all' ? 'bg-[#42251d] text-white' : 'bg-[#f9f3e4] text-[#504441]'}`}
        >
          {t.allCategories}
        </Link>
        {CATEGORIES.map(c => (
          <Link
            key={c}
            href={`/${locale}/learn?category=${c}`}
            className={`chip shrink-0 capitalize ${activeCategory === c ? 'bg-[#42251d] text-white' : 'bg-[#f9f3e4] text-[#504441]'}`}
          >
            {c}
          </Link>
        ))}
      </div>

      {/* Articles */}
      <div className="flex flex-col gap-3">
        {articles.map(a => (
          <Link
            key={a.id}
            href={`/${locale}/learn/${a.slug}`}
            className="flex gap-4 p-4 rounded-2xl bg-[#ffffff] card-shadow border border-[#d4c3be]/20 hover:border-[#d5c783] transition-all"
          >
            <div className={`w-12 h-12 rounded-2xl ${CATEGORY_COLORS[a.category] || 'bg-[#f9f3e4]'} text-[#2a110a] flex items-center justify-center shrink-0`}>
              <span className="material-symbols-outlined text-[22px]">{CATEGORY_ICONS[a.category] || 'article'}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-title-md text-[#2a110a] line-clamp-2">{getLocalizedText(a.title, locale)}</p>
              <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                <span className="chip bg-[#f9f3e4] text-[#504441] capitalize">{a.category}</span>
                <span className="text-label-sm text-[#695f26]">{a.source_name}</span>
              </div>
            </div>
            <span className="material-symbols-outlined text-[20px] text-[#695f26] self-center shrink-0">chevron_right</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
