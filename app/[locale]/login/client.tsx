'use client';
import { useState } from 'react';
import type { Locale } from '@/lib/types';
import type { Dictionary } from '@/lib/i18n/get-dictionary';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';

interface LoginClientProps { locale: Locale; dict: Dictionary; }

export function LoginClient({ locale, dict }: LoginClientProps) {
  const t = dict.auth;
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const configured = isSupabaseConfigured();

  async function sendMagicLink() {
    if (!email.trim() || !configured) return;
    setLoading(true); setError('');
    try {
      const supabase = createClient();
      if (!supabase) throw new Error('Supabase not configured');
      const { error: err } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: `${window.location.origin}/auth/callback?next=/${locale}` },
      });
      if (err) throw err;
      setSent(true);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Something went wrong.');
    } finally { setLoading(false); }
  }

  async function googleSignIn() {
    if (!configured) return;
    const supabase = createClient();
    if (!supabase) return;
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback?next=/${locale}` },
    });
  }

  return (
    <div className="max-w-sm mx-auto px-4 py-10 flex flex-col gap-6 animate-fade-up">
      <div className="text-center">
        <div className="w-16 h-16 rounded-full bg-[#f2e39c] mx-auto flex items-center justify-center mb-4">
          <span className="material-symbols-outlined text-[32px] text-[#2a110a]">favorite</span>
        </div>
        <h1 className="text-headline-sm text-[#2a110a]">{t.title}</h1>
        <p className="text-body-md text-[#504441] mt-2">{t.subtitle}</p>
      </div>

      {!configured && (
        <div className="p-4 rounded-2xl bg-[#ffdad6] border border-[#ba1a1a]/30">
          <p className="text-body-sm text-[#93000a]">
            Supabase is not yet configured. Add your keys to <code>.env.local</code> to enable authentication.
            You can still browse the app as a guest.
          </p>
        </div>
      )}

      {sent ? (
        <div className="p-5 rounded-2xl bg-[#dfe9a2] text-center">
          <span className="material-symbols-outlined text-[36px] text-[#293000] mb-2 block">mark_email_read</span>
          <p className="text-title-md text-[#293000]">{t.magicLinkSent}</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <div>
            <label className="text-label-md text-[#504441] mb-1 block">{t.emailLabel}</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && sendMagicLink()}
              placeholder={t.emailPlaceholder}
              disabled={!configured || loading}
              className="w-full px-4 py-3 rounded-2xl bg-[#f9f3e4] border border-[#d4c3be]/40 text-body-md text-[#1d1c13] placeholder:text-[#837470] focus:outline-none focus:border-[#695f26] transition-colors disabled:opacity-50"
            />
          </div>

          {error && <p className="text-body-sm text-[#ba1a1a]">{error}</p>}

          <button
            onClick={sendMagicLink}
            disabled={!email.trim() || !configured || loading}
            className="w-full py-3 rounded-2xl bg-[#42251d] text-white text-label-lg hover:bg-[#2a110a] transition-colors disabled:opacity-40"
          >
            {loading ? '...' : t.sendMagicLink}
          </button>

          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-[#d4c3be]/50" />
            <span className="text-label-md text-[#837470]">{t.or}</span>
            <div className="flex-1 h-px bg-[#d4c3be]/50" />
          </div>

          <button
            onClick={googleSignIn}
            disabled={!configured}
            className="w-full py-3 rounded-2xl bg-[#f9f3e4] border border-[#d4c3be]/40 text-[#1d1c13] text-label-lg flex items-center justify-center gap-2 hover:bg-[#f2e39c] transition-colors disabled:opacity-40"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            {t.continueGoogle}
          </button>

          <a
            href={`/${locale}`}
            className="text-center text-label-md text-[#695f26] hover:underline py-2"
          >
            {t.continueGuest}
          </a>
        </div>
      )}

      <p className="text-body-sm text-[#504441] text-center">{t.phoneNote}</p>
    </div>
  );
}
