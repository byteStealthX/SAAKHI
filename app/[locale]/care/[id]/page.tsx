import { notFound } from 'next/navigation';
import { getDictionary, normalizeLocale } from '@/lib/i18n/get-dictionary';
import { getProviderById } from '@/lib/data';
import Link from 'next/link';

const TYPE_LABELS: Record<string, string> = {
  clinic: 'Clinic', hospital: 'Hospital', ngo: 'NGO',
  helpline: 'Helpline', asha: 'ASHA Desk', counselling: 'Counselling Centre',
};
const SERVICE_LABELS: Record<string, string> = {
  antenatal: 'Antenatal Care', delivery: 'Delivery', screening: 'Screening',
  mental_health: 'Mental Health', nutrition: 'Nutrition', immunization: 'Immunization',
  anemia: 'Anemia', counselling: 'Counselling', legal_aid: 'Legal Aid',
  postnatal: 'Postnatal Care', emergency: 'Emergency',
};

export default async function ProviderDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale: rawLocale, id } = await params;
  const locale = normalizeLocale(rawLocale);
  const dict = getDictionary(locale);
  const t = dict.care;
  const provider = await getProviderById(id);
  if (!provider) notFound();

  return (
    <div className="max-w-lg mx-auto px-4 py-6 animate-fade-up">
      <Link href={`/${locale}/care`} className="inline-flex items-center gap-1 text-label-md text-[#695f26] hover:underline mb-4">
        <span className="material-symbols-outlined text-[18px]">arrow_back</span>
        {t.backToCare}
      </Link>

      <div className="bg-[#ffffff] rounded-3xl p-6 card-shadow flex flex-col gap-5">
        {/* Header */}
        <div className="flex gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#f2e39c] text-[#2a110a] flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[28px]">local_hospital</span>
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-headline-sm text-[#2a110a]">{provider.name}</h1>
            <p className="text-body-md text-[#504441] mt-0.5">{TYPE_LABELS[provider.type] || provider.type}</p>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {provider.is_free && (
                <span className="chip bg-[#ffdbd1] text-[#2a110a]">🆓 Free</span>
              )}
              {provider.verified && (
                <span className="chip bg-[#dfe9a2] text-[#293000]">✓ Verified</span>
              )}
            </div>
          </div>
        </div>

        {/* Contact */}
        {provider.phone && (
          <a
            href={`tel:${provider.phone}`}
            className="flex items-center justify-center gap-2 py-3 px-5 rounded-2xl bg-[#42251d] text-white text-label-lg hover:bg-[#2a110a] transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">call</span>
            {t.callNow}: {provider.phone}
          </a>
        )}

        {/* Details */}
        <div className="flex flex-col gap-3">
          {provider.address && (
            <div className="flex gap-3">
              <span className="material-symbols-outlined text-[20px] text-[#695f26] shrink-0 mt-0.5">location_on</span>
              <div>
                <p className="text-label-md text-[#504441]">{t.address}</p>
                <p className="text-body-md text-[#1d1c13]">{provider.address}</p>
              </div>
            </div>
          )}
          {provider.hours && (
            <div className="flex gap-3">
              <span className="material-symbols-outlined text-[20px] text-[#695f26] shrink-0 mt-0.5">schedule</span>
              <div>
                <p className="text-label-md text-[#504441]">{t.hours}</p>
                <p className="text-body-md text-[#1d1c13]">{provider.hours}</p>
              </div>
            </div>
          )}
          {provider.languages?.length > 0 && (
            <div className="flex gap-3">
              <span className="material-symbols-outlined text-[20px] text-[#695f26] shrink-0 mt-0.5">translate</span>
              <div>
                <p className="text-label-md text-[#504441]">{t.languages}</p>
                <p className="text-body-md text-[#1d1c13]">{provider.languages.join(', ').toUpperCase()}</p>
              </div>
            </div>
          )}
        </div>

        {/* Services */}
        {provider.services?.length > 0 && (
          <div>
            <p className="text-label-md text-[#504441] mb-2">{t.services}</p>
            <div className="flex flex-wrap gap-2">
              {provider.services.map(s => (
                <span key={s} className="chip bg-[#f2e39c] text-[#2a110a]">
                  {SERVICE_LABELS[s] || s}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
