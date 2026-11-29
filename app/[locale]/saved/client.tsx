'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Bookmark, BookOpen, Briefcase, MapPin, Phone, Trash2, ArrowRight } from 'lucide-react';
import type {
  Article,
  Locale,
  Opportunity,
  Provider,
  SavedItem,
  SavedItemType,
} from '@/lib/types';
import type { Dictionary } from '@/lib/i18n/get-dictionary';
import { getLocalizedText } from '@/lib/utils';

interface SavedClientProps {
  locale: Locale;
  dict: Dictionary;
  isLoggedIn: boolean;
  initialItems: SavedItem[];
  providers: Provider[];
  articles: Article[];
  opportunities: Opportunity[];
}

export function SavedClient({
  locale,
  dict,
  isLoggedIn,
  initialItems,
  providers,
  articles,
  opportunities,
}: SavedClientProps) {
  const [items, setItems] = useState<SavedItem[]>(initialItems);
  const [removingKey, setRemovingKey] = useState<string | null>(null);

  const handleRemove = async (item_type: SavedItemType, item_id: string) => {
    const key = `${item_type}:${item_id}`;
    setRemovingKey(key);
    try {
      const res = await fetch('/api/saved', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ item_type, item_id }),
      });
      if (res.ok) {
        setItems((prev) =>
          prev.filter((i) => !(i.item_type === item_type && i.item_id === item_id))
        );
      }
    } finally {
      setRemovingKey(null);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
      <div className="space-y-1">
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-primary">
          {dict.saved.title}
        </h1>
        <p className="text-sm text-on-surface-variant">{dict.saved.subtitle}</p>
      </div>

      {!isLoggedIn ? (
        <div className="rounded-2xl bg-surface-container-lowest border border-outline-variant/40 p-6 text-center space-y-4 shadow-sm">
          <div className="w-12 h-12 rounded-full bg-primary-fixed text-primary mx-auto flex items-center justify-center">
            <Bookmark className="w-6 h-6" />
          </div>
          <p className="text-sm text-on-surface-variant max-w-md mx-auto">
            {dict.saved.signInRequired}
          </p>
          <Link
            href={`/${locale}/login`}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-on-primary text-sm font-semibold hover:bg-primary-container transition-colors"
          >
            {dict.app.signIn}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl bg-surface-container-lowest border border-outline-variant/40 p-6 text-center space-y-4 shadow-sm">
          <div className="w-12 h-12 rounded-full bg-surface-container text-primary mx-auto flex items-center justify-center">
            <Bookmark className="w-6 h-6" />
          </div>
          <p className="text-sm text-on-surface-variant">{dict.saved.empty}</p>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            <Link
              href={`/${locale}/care`}
              className="px-4 py-2 rounded-full bg-surface-container text-primary text-xs font-semibold hover:bg-surface-container-high transition-colors"
            >
              {dict.home.findCare}
            </Link>
            <Link
              href={`/${locale}/learn`}
              className="px-4 py-2 rounded-full bg-surface-container text-primary text-xs font-semibold hover:bg-surface-container-high transition-colors"
            >
              {dict.home.featuredGuides}
            </Link>
            <Link
              href={`/${locale}/opportunities`}
              className="px-4 py-2 rounded-full bg-surface-container text-primary text-xs font-semibold hover:bg-surface-container-high transition-colors"
            >
              {dict.home.opportunities}
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((saved) => {
            const key = `${saved.item_type}:${saved.item_id}`;
            const isRemoving = removingKey === key;

            if (saved.item_type === 'provider') {
              const provider = providers.find((p) => p.id === saved.item_id);
              if (!provider) return null;
              return (
                <div
                  key={saved.id}
                  className="rounded-2xl bg-surface-container-lowest border border-outline-variant/40 p-4 flex items-start justify-between gap-3 shadow-sm"
                >
                  <div className="space-y-1 min-w-0">
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-secondary">
                      <MapPin className="w-3 h-3" />
                      {provider.type}
                    </span>
                    <Link
                      href={`/${locale}/care/${provider.id}`}
                      className="block font-semibold text-primary hover:underline truncate"
                    >
                      {provider.name}
                    </Link>
                    <p className="text-xs text-on-surface-variant">
                      {provider.district}, {provider.state}
                    </p>
                    {provider.phone && (
                      <a
                        href={`tel:${provider.phone}`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-primary mt-1"
                      >
                        <Phone className="w-3 h-3" />
                        {provider.phone}
                      </a>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemove('provider', provider.id)}
                    disabled={isRemoving}
                    aria-label="Remove saved provider"
                    className="p-2 rounded-full text-on-surface-variant hover:text-error hover:bg-error-container/30 transition-colors disabled:opacity-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            }

            if (saved.item_type === 'article') {
              const article = articles.find(
                (a) => a.id === saved.item_id || a.slug === saved.item_id
              );
              if (!article) return null;
              return (
                <div
                  key={saved.id}
                  className="rounded-2xl bg-surface-container-lowest border border-outline-variant/40 p-4 flex items-start justify-between gap-3 shadow-sm"
                >
                  <div className="space-y-1 min-w-0">
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-secondary">
                      <BookOpen className="w-3 h-3" />
                      {article.category}
                    </span>
                    <Link
                      href={`/${locale}/learn/${article.slug}`}
                      className="block font-semibold text-primary hover:underline"
                    >
                      {getLocalizedText(article.title, locale)}
                    </Link>
                    <p className="text-xs text-on-surface-variant">
                      {dict.learn.source}: {article.source_name}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemove('article', saved.item_id)}
                    disabled={isRemoving}
                    aria-label="Remove saved article"
                    className="p-2 rounded-full text-on-surface-variant hover:text-error hover:bg-error-container/30 transition-colors disabled:opacity-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            }

            if (saved.item_type === 'opportunity') {
              const opp = opportunities.find((o) => o.id === saved.item_id);
              if (!opp) return null;
              return (
                <div
                  key={saved.id}
                  className="rounded-2xl bg-surface-container-lowest border border-outline-variant/40 p-4 flex items-start justify-between gap-3 shadow-sm"
                >
                  <div className="space-y-1 min-w-0">
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-secondary">
                      <Briefcase className="w-3 h-3" />
                      {opp.kind}
                    </span>
                    <Link
                      href={`/${locale}/opportunities`}
                      className="block font-semibold text-primary hover:underline"
                    >
                      {getLocalizedText(opp.title, locale)}
                    </Link>
                    <p className="text-xs text-on-surface-variant line-clamp-2">
                      {getLocalizedText(opp.description, locale)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemove('opportunity', opp.id)}
                    disabled={isRemoving}
                    aria-label="Remove saved opportunity"
                    className="p-2 rounded-full text-on-surface-variant hover:text-error hover:bg-error-container/30 transition-colors disabled:opacity-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            }

            return null;
          })}
        </div>
      )}
    </div>
  );
}
