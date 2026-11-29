import Link from 'next/link';
import type { Locale } from '@/lib/types';
import type { Dictionary } from '@/lib/i18n/get-dictionary';
import { EmergencyBanner } from './EmergencyBanner';
import { LanguageSwitcher } from './LanguageSwitcher';

interface HeaderProps {
  locale: Locale;
  dict: Dictionary;
}

export function Header({ locale, dict }: HeaderProps) {
  return (
    <header className="fixed top-0 left-0 right-0 z-40 h-14 bg-[#fff9ea]/90 backdrop-blur-xl border-b border-[#d4c3be]/30 flex items-center px-4 gap-3">
      {/* Logo */}
      <Link href={`/${locale}`} className="flex items-center gap-2 mr-auto">
        <div className="w-7 h-7 rounded-full bg-[#42251d] flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined text-[16px] text-white" style={{ fontVariationSettings: "'FILL' 1" }}>
            favorite
          </span>
        </div>
        <span className="text-headline-sm text-[#2a110a] hidden sm:block">SakhiCare+</span>
      </Link>

      {/* Privacy badge */}
      <div className="hidden md:flex items-center gap-1.5 text-body-sm text-[#504441]">
        <span className="material-symbols-outlined text-[16px] text-[#695f26]">verified</span>
        <span>Private &amp; Confidential</span>
      </div>

      {/* Language + SOS */}
      <LanguageSwitcher locale={locale} />
      <EmergencyBanner locale={locale} />
    </header>
  );
}
