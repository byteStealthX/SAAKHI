'use client';
import { useState } from 'react';
import type { Locale } from '@/lib/types';
import type { Dictionary } from '@/lib/i18n/get-dictionary';
import type { Profile } from '@/lib/types';

const AGE_GROUPS = ['18-25', '26-35', '36-45', '46-60', '60+'];
const DISTRICTS = ['Pune', 'Mumbai', 'Nagpur', 'Nashik', 'Thane', 'Chhatrapati Sambhajinagar', 'Satara', 'Kolhapur', 'Solapur'];

interface ProfileClientProps {
  locale: Locale;
  dict: Dictionary;
  profile: Profile | null;
  isLoggedIn: boolean;
}

export function ProfileClient({ locale, dict, profile: initialProfile, isLoggedIn }: ProfileClientProps) {
  const t = dict.profile;
  const [profile, setProfile] = useState(initialProfile);
  const [displayName, setDisplayName] = useState(initialProfile?.display_name || '');
  const [ageGroup, setAgeGroup] = useState(initialProfile?.age_group || '');
  const [district, setDistrict] = useState(initialProfile?.district || '');
  const [consentAi, setConsentAi] = useState(initialProfile?.consent_ai || false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  async function saveProfile() {
    setSaving(true);
    try {
      const res = await fetch('/api/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          display_name: displayName || null,
          age_group: ageGroup || null,
          district: district || null,
          preferred_lang: locale,
          consent_ai: consentAi,
        }),
      });
      if (res.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      }
    } catch { /* non-fatal */ }
    finally { setSaving(false); }
  }

  async function deleteAccount() {
    setDeleting(true);
    try {
      await fetch('/api/me', { method: 'DELETE' });
      window.location.href = `/${locale}`;
    } catch { setDeleting(false); }
  }

  async function exportData() {
    window.open('/api/me/export', '_blank');
  }

  async function signOut() {
    try {
      const { createClient } = await import('@/lib/supabase/client');
      const supabase = createClient();
      await supabase?.auth.signOut();
      window.location.href = `/${locale}`;
    } catch { window.location.href = `/${locale}`; }
  }

  if (!isLoggedIn) {
    return (
      <div className="max-w-md mx-auto px-4 py-10 flex flex-col items-center gap-5 text-center animate-fade-up">
        <div className="w-16 h-16 rounded-full bg-[#f2e39c] flex items-center justify-center">
          <span className="material-symbols-outlined text-[32px] text-[#2a110a]">account_circle</span>
        </div>
        <div>
          <h1 className="text-headline-sm text-[#2a110a]">{t.title}</h1>
          <p className="text-body-md text-[#504441] mt-2">{t.subtitle}</p>
        </div>
        <a href={`/${locale}/login`} className="w-full py-3 rounded-2xl bg-[#42251d] text-white text-label-lg text-center hover:bg-[#2a110a] transition-colors">
          Sign In
        </a>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 py-6 flex flex-col gap-5 animate-fade-up">
      <div>
        <h1 className="text-headline-md text-[#2a110a]">{t.title}</h1>
        <p className="text-body-sm text-[#504441] mt-1">{t.subtitle}</p>
      </div>

      <div className="bg-[#ffffff] rounded-3xl p-5 card-shadow flex flex-col gap-4">
        {/* Display name */}
        <div>
          <label className="text-label-md text-[#504441] mb-1 block">
            {locale === 'hi' ? 'आपका नाम' : locale === 'mr' ? 'तुमचे नाव' : 'Display Name'}
          </label>
          <input
            type="text"
            value={displayName}
            onChange={e => setDisplayName(e.target.value)}
            maxLength={80}
            className="w-full px-3 py-2.5 rounded-xl bg-[#f9f3e4] border border-[#d4c3be]/40 text-body-md text-[#1d1c13] focus:outline-none focus:border-[#695f26]"
          />
        </div>

        {/* Age group */}
        <div>
          <label className="text-label-md text-[#504441] mb-1 block">{t.ageGroup}</label>
          <select
            value={ageGroup}
            onChange={e => setAgeGroup(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-[#f9f3e4] border border-[#d4c3be]/40 text-body-md text-[#1d1c13] focus:outline-none focus:border-[#695f26]"
          >
            <option value="">—</option>
            {AGE_GROUPS.map(a => <option key={a} value={a}>{a}</option>)}
          </select>
        </div>

        {/* District */}
        <div>
          <label className="text-label-md text-[#504441] mb-1 block">{t.district}</label>
          <select
            value={district}
            onChange={e => setDistrict(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-[#f9f3e4] border border-[#d4c3be]/40 text-body-md text-[#1d1c13] focus:outline-none focus:border-[#695f26]"
          >
            <option value="">—</option>
            {DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>

        {/* AI consent */}
        <label className="flex items-start gap-3 cursor-pointer">
          <div
            onClick={() => setConsentAi(!consentAi)}
            className={`w-10 h-6 rounded-full relative transition-colors shrink-0 mt-0.5 ${consentAi ? 'bg-[#695f26]' : 'bg-[#d4c3be]'}`}
          >
            <span className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all ${consentAi ? 'left-5' : 'left-1'}`} />
          </div>
          <span className="text-body-sm text-[#504441]">{t.consentAi}</span>
        </label>

        {saved && (
          <p className="text-label-md text-[#695f26] flex items-center gap-1">
            <span className="material-symbols-outlined text-[16px]">check_circle</span>
            {t.savedSuccess}
          </p>
        )}

        <button
          onClick={saveProfile}
          disabled={saving}
          className="w-full py-3 rounded-2xl bg-[#42251d] text-white text-label-lg hover:bg-[#2a110a] transition-colors disabled:opacity-50"
        >
          {saving ? '...' : t.saveChanges}
        </button>
      </div>

      {/* Quick links */}
      <div className="flex gap-3">
        <a href={`/${locale}/reminders`} className="flex-1 p-3.5 rounded-2xl bg-[#f2e39c] text-[#2a110a] text-label-md text-center hover:bg-[#d5c783] transition-colors">
          {t.remindersLink}
        </a>
        <a href={`/${locale}/saved`} className="flex-1 p-3.5 rounded-2xl bg-[#f2e39c] text-[#2a110a] text-label-md text-center hover:bg-[#d5c783] transition-colors">
          {t.savedLink}
        </a>
      </div>

      {/* Data controls */}
      <div className="bg-[#ffffff] rounded-3xl p-5 card-shadow flex flex-col gap-3">
        <h2 className="text-title-md text-[#2a110a] flex items-center gap-1.5">
          <span className="material-symbols-outlined text-[18px] text-[#695f26]">shield_lock</span>
          {locale === 'hi' ? 'डेटा नियंत्रण' : locale === 'mr' ? 'डेटा नियंत्रण' : 'Data Controls'}
        </h2>

        <button onClick={exportData}
          className="flex items-center gap-2 px-4 py-3 rounded-xl bg-[#f9f3e4] text-[#504441] text-label-md hover:bg-[#f2e39c] hover:text-[#2a110a] transition-colors">
          <span className="material-symbols-outlined text-[18px]">download</span>
          {t.exportData}
        </button>

        <button onClick={signOut}
          className="flex items-center gap-2 px-4 py-3 rounded-xl bg-[#eee8d9] text-[#504441] text-label-md hover:bg-[#e8e2d3] transition-colors">
          <span className="material-symbols-outlined text-[18px]">logout</span>
          {t.signOut}
        </button>

        {!showDeleteConfirm ? (
          <button onClick={() => setShowDeleteConfirm(true)}
            className="flex items-center gap-2 px-4 py-3 rounded-xl bg-[#ffdad6] text-[#93000a] text-label-md hover:bg-[#ba1a1a] hover:text-white transition-colors">
            <span className="material-symbols-outlined text-[18px]">delete_forever</span>
            {t.deleteAccount}
          </button>
        ) : (
          <div className="flex flex-col gap-2 p-3 rounded-xl bg-[#ffdad6]">
            <p className="text-body-sm text-[#93000a]">{t.deleteConfirm}</p>
            <div className="flex gap-2">
              <button onClick={deleteAccount} disabled={deleting}
                className="flex-1 py-2 rounded-xl bg-[#ba1a1a] text-white text-label-md disabled:opacity-50">
                {deleting ? '...' : t.deleteAccount}
              </button>
              <button onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 py-2 rounded-xl bg-[#eee8d9] text-[#504441] text-label-md">
                {dict.reminders.cancel}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
