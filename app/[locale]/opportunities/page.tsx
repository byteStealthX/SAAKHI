import { getDictionary, normalizeLocale } from '@/lib/i18n/get-dictionary';
import { getOpportunities } from '@/lib/data';
import { getLocalizedText } from '@/lib/utils';

const KIND_ICONS: Record<string, string> = {
  scheme: 'account_balance', training: 'school', job: 'work',
  microloan: 'payments', shg: 'groups',
};
const KIND_COLORS: Record<string, string> = {
  scheme: 'bg-[#ffdbd1] text-[#2a110a]', training: 'bg-[#dfe9a2] text-[#293000]',
  job: 'bg-[#f2e39c] text-[#2a110a]', microloan: 'bg-[#eee8d9] text-[#1d1c13]',
  shg: 'bg-[#ffdbd1] text-[#2a110a]',
};
const KINDS = ['scheme', 'training', 'job', 'microloan', 'shg'];

export default async function OpportunitiesPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ kind?: string }>;
}) {
  const [{ locale: rawLocale }, sp] = await Promise.all([params, searchParams]);
  const locale = normalizeLocale(rawLocale);
  const dict = getDictionary(locale);
  const t = dict.opportunities;
  const activeKind = sp.kind || 'all';
  const opportunities = await getOpportunities(activeKind === 'all' ? undefined : activeKind);

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 flex flex-col gap-5 animate-fade-up">
      <div>
        <h1 className="text-headline-md text-[#2a110a]">{t.title}</h1>
        <p className="text-body-md text-[#504441] mt-1">{t.subtitle}</p>
      </div>

      {/* Kind filter */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        {(['all', ...KINDS] as const).map(k => (
          <a
            key={k}
            href={k === 'all' ? `/${locale}/opportunities` : `/${locale}/opportunities?kind=${k}`}
            className={`chip shrink-0 capitalize ${activeKind === k ? 'bg-[#42251d] text-white' : 'bg-[#f9f3e4] text-[#504441]'}`}
          >
            {k === 'all' ? t.allKinds : k}
          </a>
        ))}
      </div>

      <div className="flex flex-col gap-3">
        {opportunities.map(o => {
          const title = getLocalizedText(o.title, locale);
          const description = getLocalizedText(o.description, locale);
          return (
            <div key={o.id} className="p-4 rounded-2xl bg-[#ffffff] card-shadow border border-[#d4c3be]/20 flex flex-col gap-3">
              <div className="flex items-start gap-3">
                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${KIND_COLORS[o.kind] || 'bg-[#f9f3e4]'}`}>
                  <span className="material-symbols-outlined text-[22px]">{KIND_ICONS[o.kind] || 'star'}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-title-md text-[#2a110a] line-clamp-2 flex-1">{title}</h2>
                    <span className={`chip shrink-0 capitalize ${KIND_COLORS[o.kind] || 'bg-[#f9f3e4] text-[#504441]'}`}>
                      {o.kind}
                    </span>
                  </div>
                </div>
              </div>

              {description && <p className="text-body-md text-[#504441]">{description}</p>}

              {o.eligibility && (
                <div className="flex gap-2 items-start">
                  <span className="material-symbols-outlined text-[16px] text-[#695f26] mt-0.5 shrink-0">checklist</span>
                  <div>
                    <p className="text-label-md text-[#504441]">{t.eligibility}</p>
                    <p className="text-body-sm text-[#1d1c13]">{o.eligibility}</p>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between gap-3 pt-1">
                {o.deadline ? (
                  <span className="text-label-sm text-[#504441]">
                    {t.deadline}: {new Date(o.deadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>
                ) : (
                  <span className="text-label-sm text-[#695f26]">{t.noDeadline}</span>
                )}
                {o.apply_url && (
                  <a
                    href={o.apply_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#42251d] text-white text-label-md hover:bg-[#2a110a] transition-colors shrink-0"
                  >
                    {t.applyNow}
                    <span className="material-symbols-outlined text-[14px]">open_in_new</span>
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
