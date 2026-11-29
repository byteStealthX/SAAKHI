'use client';
import { useState, useMemo } from 'react';
import Link from 'next/link';
import type { Provider, Locale } from '@/lib/types';
import type { Dictionary } from '@/lib/i18n/get-dictionary';
import { cn } from '@/lib/utils';

const DISTRICTS = ['Pune', 'Mumbai', 'Nagpur', 'Nashik', 'Thane', 'Chhatrapati Sambhajinagar', 'Satara', 'Kolhapur', 'Solapur', 'Statewide'];
const TYPES = ['clinic', 'hospital', 'ngo', 'helpline', 'asha', 'counselling'];
const PROVIDER_TYPE_LABELS: Record<string, string> = {
  clinic: 'Clinic', hospital: 'Hospital', ngo: 'NGO', helpline: 'Helpline', asha: 'ASHA', counselling: 'Counselling',
};
const PROVIDER_TYPE_ICONS: Record<string, string> = {
  clinic: 'local_pharmacy', hospital: 'local_hospital', ngo: 'volunteer_activism',
  helpline: 'call', asha: 'health_and_safety', counselling: 'psychology',
};

interface Props {
  providers: Provider[];
  locale: Locale;
  dict: Dictionary;
  initialDistrict: string;
  initialType: string;
  initialQ: string;
  initialFree: boolean;
}

export function CareClientPage({ providers, locale, dict, initialDistrict, initialType, initialQ, initialFree }: Props) {
  const t = dict.care;
  const [q, setQ] = useState(initialQ);
  const [district, setDistrict] = useState(initialDistrict);
  const [type, setType] = useState(initialType);
  const [freeOnly, setFreeOnly] = useState(initialFree);

  const filtered = useMemo(() => {
    return providers.filter(p => {
      if (district && district !== 'all' && p.district.toLowerCase() !== district.toLowerCase() && p.district !== 'Statewide') return false;
      if (type && type !== 'all' && p.type !== type) return false;
      if (freeOnly && !p.is_free) return false;
      if (q) {
        const hay = `${p.name} ${p.district} ${p.address} ${p.services.join(' ')} ${p.type}`.toLowerCase();
        if (!hay.includes(q.toLowerCase())) return false;
      }
      return true;
    });
  }, [providers, q, district, type, freeOnly]);

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 flex flex-col gap-5 animate-fade-up">
      {/* Header */}
      <div>
        <h1 className="text-headline-md text-[#2a110a]">{t.title}</h1>
        <p className="text-body-md text-[#504441] mt-1">{t.subtitle}</p>
      </div>

      {/* Search */}
      <div className="relative">
        <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[20px] text-[#837470]">search</span>
        <input
          type="search"
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder={t.searchPlaceholder}
          className="w-full pl-10 pr-4 py-3 rounded-2xl bg-[#ffffff] border border-[#d4c3be]/50 text-body-md text-[#1d1c13] placeholder:text-[#837470] focus:outline-none focus:border-[#695f26] transition-colors"
        />
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <select
          value={district}
          onChange={e => setDistrict(e.target.value)}
          className="px-3 py-2 rounded-full bg-[#f9f3e4] border border-[#d4c3be]/40 text-label-md text-[#1d1c13] focus:outline-none focus:border-[#695f26]"
        >
          <option value="">{t.allDistricts}</option>
          {DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
        </select>

        <select
          value={type}
          onChange={e => setType(e.target.value)}
          className="px-3 py-2 rounded-full bg-[#f9f3e4] border border-[#d4c3be]/40 text-label-md text-[#1d1c13] focus:outline-none focus:border-[#695f26]"
        >
          <option value="">{t.allTypes}</option>
          {TYPES.map(tp => <option key={tp} value={tp}>{PROVIDER_TYPE_LABELS[tp]}</option>)}
        </select>

        <button
          onClick={() => setFreeOnly(!freeOnly)}
          className={cn(
            'flex items-center gap-1.5 px-3 py-2 rounded-full border text-label-md transition-colors',
            freeOnly ? 'bg-[#f2e39c] border-[#d5c783] text-[#2a110a]' : 'bg-[#f9f3e4] border-[#d4c3be]/40 text-[#504441]'
          )}
        >
          <span className="material-symbols-outlined text-[16px]">{freeOnly ? 'check_circle' : 'radio_button_unchecked'}</span>
          {t.freeOnly}
        </button>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="text-center py-12 text-body-md text-[#504441]">
          <span className="material-symbols-outlined text-[48px] text-[#d4c3be] mb-3 block">search_off</span>
          {t.noResults}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map(p => (
            <Link
              key={p.id}
              href={`/${locale}/care/${p.id}`}
              className="flex gap-3 p-4 rounded-2xl bg-[#ffffff] card-shadow border border-[#d4c3be]/20 hover:border-[#d5c783] transition-all"
            >
              <div className="w-11 h-11 rounded-2xl bg-[#f2e39c] text-[#2a110a] flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[22px]">{PROVIDER_TYPE_ICONS[p.type] || 'local_hospital'}</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start gap-2">
                  <p className="text-title-md text-[#2a110a] flex-1 line-clamp-1">{p.name}</p>
                  <div className="flex gap-1 shrink-0">
                    {p.verified && (
                      <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[#dfe9a2] text-[#293000] text-label-sm">
                        <span className="material-symbols-outlined text-[12px]">verified</span>
                      </span>
                    )}
                    {p.is_free && (
                      <span className="px-2 py-0.5 rounded-full bg-[#ffdbd1] text-[#2a110a] text-label-sm">{t.free}</span>
                    )}
                  </div>
                </div>
                <p className="text-body-sm text-[#504441] mt-0.5">{PROVIDER_TYPE_LABELS[p.type]} · {p.district}</p>
                {p.phone && (
                  <p className="text-body-sm text-[#695f26] mt-1 flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">call</span>
                    {p.phone}
                  </p>
                )}
              </div>
              <span className="material-symbols-outlined text-[20px] text-[#695f26] self-center shrink-0">chevron_right</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
