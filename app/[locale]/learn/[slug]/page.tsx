import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getDictionary, normalizeLocale } from '@/lib/i18n/get-dictionary';
import { getArticleBySlug } from '@/lib/data';
import { getLocalizedText } from '@/lib/utils';

function renderMarkdown(text: string) {
  // Minimal markdown → HTML: bold, bullet lists, headings
  return text
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/^#{1,3} (.+)$/gm, '<h3>$1</h3>')
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    .replace(/(<li>[\s\S]+?<\/li>)/g, '<ul>$1</ul>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/^(?!<)(.+)$/gm, (m) => m.startsWith('<') ? m : m);
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: rawLocale, slug } = await params;
  const locale = normalizeLocale(rawLocale);
  const dict = getDictionary(locale);
  const t = dict.learn;
  const article = await getArticleBySlug(slug);
  if (!article) notFound();

  const title = getLocalizedText(article.title, locale);
  const body = getLocalizedText(article.body, locale);

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 animate-fade-up">
      <Link href={`/${locale}/learn`} className="inline-flex items-center gap-1 text-label-md text-[#695f26] hover:underline mb-4">
        <span className="material-symbols-outlined text-[18px]">arrow_back</span>
        {t.backToLearn}
      </Link>

      <article className="bg-[#ffffff] rounded-3xl p-6 card-shadow">
        <div className="chip bg-[#f2e39c] text-[#2a110a] mb-4 capitalize">{article.category}</div>
        <h1 className="text-headline-md text-[#2a110a] mb-4">{title}</h1>

        <div
          className="prose-sakhi text-body-lg text-[#1d1c13]"
          dangerouslySetInnerHTML={{ __html: `<p>${renderMarkdown(body)}</p>` }}
        />

        {/* Source */}
        {article.source_name && (
          <div className="mt-6 pt-4 border-t border-[#d4c3be]/30 flex items-center gap-2">
            <span className="material-symbols-outlined text-[16px] text-[#695f26]">verified_user</span>
            <span className="text-label-md text-[#504441]">{t.source}: </span>
            {article.source_url ? (
              <a href={article.source_url} target="_blank" rel="noopener noreferrer"
                className="text-label-md text-[#695f26] hover:underline">
                {article.source_name}
              </a>
            ) : (
              <span className="text-label-md text-[#504441]">{article.source_name}</span>
            )}
          </div>
        )}
      </article>

      {/* AI disclaimer */}
      <div className="mt-4 p-3.5 rounded-2xl bg-[#f9f3e4] border border-[#d4c3be]/30 flex items-start gap-2">
        <span className="material-symbols-outlined text-[18px] text-[#695f26] mt-0.5 shrink-0">info</span>
        <p className="text-body-sm text-[#504441]">
          {locale === 'hi' ? 'यह जानकारी सामान्य शैक्षणिक उद्देश्य के लिए है। किसी भी स्वास्थ्य समस्या के लिए डॉक्टर से मिलें।' :
           locale === 'mr' ? 'ही माहिती सामान्य शैक्षणिक हेतूसाठी आहे. कोणत्याही आरोग्य समस्यांसाठी डॉक्टरांना भेटा.' :
           'This content is for general educational purposes only. For personal health concerns, consult a qualified doctor.'}
        </p>
      </div>
    </div>
  );
}
