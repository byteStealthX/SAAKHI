'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { Locale } from '@/lib/types';
import type { Dictionary } from '@/lib/i18n/get-dictionary';
import { cn } from '@/lib/utils';

interface BottomNavProps {
  locale: Locale;
  dict: Dictionary;
}

const NAV_ITEMS = [
  { key: 'home', icon: 'home', href: '' },
  { key: 'care', icon: 'health_and_safety', href: '/care' },
  { key: 'learn', icon: 'menu_book', href: '/learn' },
  { key: 'assistant', icon: 'psychology_alt', href: '/assistant' },
  { key: 'me', icon: 'account_circle', href: '/profile' },
] as const;

export function BottomNav({ locale, dict }: BottomNavProps) {
  const pathname = usePathname();
  const base = `/${locale}`;

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 bg-[#ffffff]/95 backdrop-blur-xl border-t border-[#d4c3be]/40"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      aria-label="Main navigation"
    >
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto px-2">
        {NAV_ITEMS.map(({ key, icon, href }) => {
          const fullHref = `${base}${href}`;
          const isActive =
            href === ''
              ? pathname === base || pathname === `${base}/`
              : pathname.startsWith(`${base}${href}`);
          return (
            <Link
              key={key}
              href={fullHref}
              className={cn(
                'flex flex-col items-center justify-center gap-0.5 px-3 py-1.5 rounded-2xl transition-all duration-200 min-w-[56px]',
                isActive
                  ? 'bg-[#f2e39c] text-[#2a110a]'
                  : 'text-[#504441] hover:bg-[#f3eddf] hover:text-[#2a110a]'
              )}
              aria-current={isActive ? 'page' : undefined}
            >
              <span className={cn('material-symbols-outlined text-[22px]', isActive && 'font-bold')}
                style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}>
                {icon}
              </span>
              <span className="text-[10px] font-bold tracking-wide leading-none">
                {dict.nav[key as keyof typeof dict.nav]}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
