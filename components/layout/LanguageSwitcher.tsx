'use client';
import { useRouter, usePathname } from 'next/navigation';
import type { Locale } from '@/lib/types';

const LOCALES: { code: Locale; label: string; native: string }[] = [
  { code: 'en', label: 'English', native: 'EN' },
  { code: 'hi', label: 'Hindi', native: 'हि' },
  { code: 'mr', label: 'Marathi', native: 'म' },
];

interface LanguageSwitcherProps {
  locale: Locale;
}

export function LanguageSwitcher({ locale }: LanguageSwitcherProps) {
  const router = useRouter();
  const pathname = usePathname();

  function switchLocale(next: Locale) {
    if (next === locale) return;
    // Store preference
    document.cookie = `sakhi_locale=${next}; path=/; max-age=31536000; SameSite=Lax`;
    // Replace locale segment in path
    const segments = pathname.split('/');
    segments[1] = next;
    router.push(segments.join('/') || '/');
  }

  return (
    <div className="flex items-center gap-1 p-1 rounded-full bg-[#f9f3e4] border border-[#d4c3be]/40">
      {LOCALES.map(({ code, native }) => (
        <button
          key={code}
          onClick={() => switchLocale(code)}
          className={
            code === locale
              ? 'px-2.5 py-1 rounded-full bg-[#f2e39c] text-[#2a110a] text-label-md font-bold transition-all'
              : 'px-2.5 py-1 rounded-full text-[#504441] text-label-md hover:bg-[#eee8d9] transition-all'
          }
          aria-label={`Switch to ${code}`}
          aria-pressed={code === locale}
        >
          {native}
        </button>
      ))}
    </div>
  );
}
