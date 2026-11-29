'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import type { Locale } from '@/lib/types';
import { MAHARASHTRA_DISTRICTS } from '@/lib/seed-data';

interface OnboardingClientProps {
  locale: Locale;
  isLoggedIn: boolean;
  initialProfile: {
    display_name: string | null;
    preferred_lang: Locale;
    age_group: '18-25' | '26-35' | '36-45' | '46-60' | '60+' | null;
    district: string | null;
    consent_ai: boolean;
  } | null;
}

const AGE_GROUPS = ['18-25', '26-35', '36-45', '46-60', '60+'] as const;

const INTEREST_OPTIONS: { id: string; label: Record<Locale, string> }[] = [
  { id: 'maternal', label: { en: 'Maternal & ANC Care', hi: 'मातृ एवं प्रसवपूर्व देखभाल', mr: 'मातृ व प्रसूतीपूर्व काळजी' } },
  { id: 'nutrition', label: { en: 'Nutrition & Anemia', hi: 'पोषण और एनीमिया', mr: 'पोषण आणि रक्तक्षय' } },
  { id: 'screening', label: { en: 'Preventive Screening', hi: 'निवारक जांच', mr: 'प्रतिबंधात्मक तपासणी' } },
  { id: 'mental', label: { en: 'Mental Wellbeing', hi: 'मानसिक स्वास्थ्य', mr: 'मानसिक आरोग्य' } },
  { id: 'schemes', label: { en: 'Schemes & SHGs', hi: 'सरकारी योजनाएं व SHG', mr: 'शासकीय योजना व बचत गट' } },
  { id: 'skills', label: { en: 'Skills & Livelihood', hi: 'कौशल और रोजगार', mr: 'कौशल्य आणि रोजगार' } },
];

const COPY: Record<
  Locale,
  {
    title: string;
    subtitle: string;
    nameLabel: string;
    namePlaceholder: string;
    langLabel: string;
    districtLabel: string;
    ageLabel: string;
    interestsLabel: string;
    consentLabel: string;
    consentHint: string;
    submit: string;
    saving: string;
    skip: string;
  }
> = {
  en: {
    title: 'Welcome to SakhiCare+',
    subtitle: 'Set your preferences in 20 seconds. No exact birth date or medical records are ever stored.',
    nameLabel: 'Preferred name or nickname (optional)',
    namePlaceholder: 'e.g., Sakhi',
    langLabel: 'Preferred language',
    districtLabel: 'Location preference (District)',
    ageLabel: 'Age group (never exact DOB)',
    interestsLabel: 'Select your interests',
    consentLabel: 'Allow saving my AI chat history (off by default)',
    consentHint: 'You can change this or delete your data anytime from your Profile.',
    submit: 'Save & Go to Dashboard',
    saving: 'Saving...',
    skip: 'Skip for now',
  },
  hi: {
    title: 'SakhiCare+ में आपका स्वागत है',
    subtitle: '20 सेकंड में अपनी प्राथमिकताएं चुनें। जन्मतिथि या मेडिकल रिकॉर्ड कभी सेव नहीं होते।',
    nameLabel: 'पसंदीदा नाम या उपनाम (वैकल्पिक)',
    namePlaceholder: 'जैसे: सखी',
    langLabel: 'पसंदीदा भाषा',
    districtLabel: 'जिला चुनें',
    ageLabel: 'आयु वर्ग (सटीक जन्मतिथि नहीं)',
    interestsLabel: 'अपनी रुचियां चुनें',
    consentLabel: 'मेरा AI चैट इतिहास सहेजने की अनुमति दें (डिफ़ॉल्ट रूप से बंद)',
    consentHint: 'आप इसे कभी भी अपनी प्रोफ़ाइल से बदल या हटा सकती हैं।',
    submit: 'सहेजें और आगे बढ़ें',
    saving: 'सहेजा जा रहा है...',
    skip: 'अभी छोड़ें',
  },
  mr: {
    title: 'SakhiCare+ मध्ये स्वागत आहे',
    subtitle: '20 सेकंदात तुमची पसंती निवडा. अचूक जन्मतारीख किंवा वैद्यकीय नोंदी कधीही जतन केल्या जात नाहीत.',
    nameLabel: 'आवडते नाव किंवा टोपणनाव (ऐच्छिक)',
    namePlaceholder: 'उदा. सखी',
    langLabel: 'पसंतीची भाषा',
    districtLabel: 'जिल्हा निवडा',
    ageLabel: 'वयोगट (जन्मतारीख नाही)',
    interestsLabel: 'तुमच्या आवडी निवडा',
    consentLabel: 'माझा AI चॅट इतिहास जतन करण्याची परवानगी द्या (डिफॉल्टनुसार बंद)',
    consentHint: 'तुम्ही हे कधीही प्रोफाइलमधून बदलू किंवा हटवू शकता.',
    submit: 'जतन करा आणि पुढे जा',
    saving: 'जतन होत आहे...',
    skip: 'सध्या वगळा',
  },
};

export function OnboardingClient({
  locale,
  isLoggedIn,
  initialProfile,
}: OnboardingClientProps) {
  const router = useRouter();
  const [selectedLang, setSelectedLang] = useState<Locale>(
    initialProfile?.preferred_lang ?? locale
  );
  const [displayName, setDisplayName] = useState(initialProfile?.display_name ?? '');
  const [district, setDistrict] = useState(initialProfile?.district ?? 'Pune');
  const [ageGroup, setAgeGroup] = useState<(typeof AGE_GROUPS)[number]>(
    initialProfile?.age_group ?? '26-35'
  );
  const [interests, setInterests] = useState<string[]>(['maternal', 'schemes']);
  const [consentAi, setConsentAi] = useState(initialProfile?.consent_ai ?? false);
  const [saving, setSaving] = useState(false);

  const t = COPY[selectedLang];

  const toggleInterest = (id: string) => {
    setInterests((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      document.cookie = `sakhicare_lang=${selectedLang}; path=/; max-age=31536000; SameSite=Lax`;
      if (typeof window !== 'undefined') {
        localStorage.setItem(
          'sakhicare_onboarding',
          JSON.stringify({
            display_name: displayName || null,
            preferred_lang: selectedLang,
            district,
            age_group: ageGroup,
            interests,
            consent_ai: consentAi,
          })
        );
      }

      if (isLoggedIn) {
        await fetch('/api/me', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            display_name: displayName.trim() || null,
            preferred_lang: selectedLang,
            age_group: ageGroup,
            district,
            consent_ai: consentAi,
          }),
        });
      }

      router.push(`/${selectedLang}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6 animate-fade-up">
      <div className="rounded-3xl bg-[#f9f3e4] border border-[#d4c3be]/50 p-5 flex items-center gap-4">
        <img
          src="/images/botanical-lotus.png"
          alt="SakhiCare+ Wellness"
          className="w-16 h-16 rounded-2xl object-cover shrink-0 border border-[#d4c3be]/40"
        />
        <div>
          <h1 className="font-serif text-2xl font-semibold text-[#2a110a]">{t.title}</h1>
          <p className="text-sm text-[#504441] mt-0.5">{t.subtitle}</p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-3xl bg-white border border-[#d4c3be]/50 p-5 sm:p-6 space-y-5 shadow-sm"
      >
        {/* Preferred Name */}
        <div className="space-y-1.5">
          <label className="text-label-lg text-[#2a110a] block">{t.nameLabel}</label>
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder={t.namePlaceholder}
            maxLength={80}
            className="w-full px-4 py-2.5 rounded-xl border border-[#d4c3be] bg-[#fff9ea] text-sm text-[#1d1c13] focus:outline-none focus:border-[#2a110a]"
          />
        </div>

        {/* Language */}
        <div className="space-y-1.5">
          <label className="text-label-lg text-[#2a110a] block">{t.langLabel}</label>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { code: 'en', label: 'English' },
                { code: 'hi', label: 'हिन्दी' },
                { code: 'mr', label: 'मराठी' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => setSelectedLang(opt.code)}
                className={`py-2.5 rounded-xl text-sm font-semibold border transition-colors ${
                  selectedLang === opt.code
                    ? 'bg-[#2a110a] text-white border-[#2a110a]'
                    : 'bg-[#f9f3e4] text-[#504441] border-[#d4c3be]/60 hover:bg-[#eee8d9]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* District & Age Group */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-label-lg text-[#2a110a] block">{t.districtLabel}</label>
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#d4c3be] bg-[#fff9ea] text-sm text-[#1d1c13]"
            >
              {MAHARASHTRA_DISTRICTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-label-lg text-[#2a110a] block">{t.ageLabel}</label>
            <select
              value={ageGroup}
              onChange={(e) => setAgeGroup(e.target.value as (typeof AGE_GROUPS)[number])}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#d4c3be] bg-[#fff9ea] text-sm text-[#1d1c13]"
            >
              {AGE_GROUPS.map((ag) => (
                <option key={ag} value={ag}>
                  {ag}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Interests */}
        <div className="space-y-2">
          <label className="text-label-lg text-[#2a110a] block">{t.interestsLabel}</label>
          <div className="flex flex-wrap gap-2">
            {INTEREST_OPTIONS.map((item) => {
              const active = interests.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleInterest(item.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                    active
                      ? 'bg-[#dfe9a2] text-[#191e00] border-[#90995a]'
                      : 'bg-[#f9f3e4] text-[#504441] border-[#d4c3be]/60'
                  }`}
                >
                  {item.label[selectedLang]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Privacy Consent */}
        <label className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#f9f3e4] cursor-pointer">
          <input
            type="checkbox"
            checked={consentAi}
            onChange={(e) => setConsentAi(e.target.checked)}
            className="mt-1 w-4 h-4 accent-[#2a110a]"
          />
          <div className="space-y-0.5">
            <span className="text-sm font-semibold text-[#2a110a] block">{t.consentLabel}</span>
            <span className="text-xs text-[#504441] block">{t.consentHint}</span>
          </div>
        </label>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <Link
            href={`/${selectedLang}`}
            className="text-sm font-semibold text-[#504441] hover:text-[#2a110a] underline"
          >
            {t.skip}
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-full bg-[#2a110a] text-white text-sm font-semibold hover:bg-[#42251d] transition-colors disabled:opacity-50"
          >
            {saving ? t.saving : t.submit}
          </button>
        </div>
      </form>
    </div>
  );
}
