import { createClient, isSupabaseConfigured } from './supabase/server';
import {
  SEED_ARTICLES,
  SEED_OPPORTUNITIES,
  SEED_PROVIDERS,
  SEED_REMINDER_TEMPLATES,
} from './seed-data';
import type {
  Article,
  Opportunity,
  Provider,
  ReminderTemplate,
} from './types';

export interface ProviderFilter {
  district?: string;
  service?: string;
  type?: string;
  free?: boolean;
  q?: string;
}

export async function getProviders(filters: ProviderFilter = {}): Promise<Provider[]> {
  let items: Provider[] = [];

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      if (supabase) {
        const { data, error } = await supabase
          .from('providers')
          .select('*')
          .order('verified', { ascending: false });
        if (!error && data && data.length > 0) {
          items = data as Provider[];
        }
      }
    } catch {
      // Fall back to seed data
    }
  }

  if (items.length === 0) {
    items = SEED_PROVIDERS;
  }

  return items.filter((p) => {
    if (
      filters.district &&
      filters.district !== 'all' &&
      p.district.toLowerCase() !== filters.district.toLowerCase() &&
      p.district.toLowerCase() !== 'statewide'
    ) {
      return false;
    }
    if (filters.type && filters.type !== 'all' && p.type !== filters.type) {
      return false;
    }
    if (filters.free && !p.is_free) {
      return false;
    }
    if (
      filters.service &&
      filters.service !== 'all' &&
      !p.services.some((s) => s.toLowerCase() === filters.service!.toLowerCase())
    ) {
      return false;
    }
    if (filters.q) {
      const needle = filters.q.toLowerCase();
      const hay = `${p.name} ${p.district} ${p.address} ${p.services.join(' ')} ${p.type}`.toLowerCase();
      if (!hay.includes(needle)) return false;
    }
    return true;
  });
}

export async function getProviderById(id: string): Promise<Provider | null> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      if (supabase) {
        const { data, error } = await supabase
          .from('providers')
          .select('*')
          .eq('id', id)
          .single();
        if (!error && data) return data as Provider;
      }
    } catch {
      // Fall back
    }
  }
  return SEED_PROVIDERS.find((p) => p.id === id) || null;
}

export async function getReminderTemplates(): Promise<ReminderTemplate[]> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      if (supabase) {
        const { data, error } = await supabase
          .from('reminder_templates')
          .select('*');
        if (!error && data && data.length > 0) {
          return data as ReminderTemplate[];
        }
      }
    } catch {
      // Fall back
    }
  }
  return SEED_REMINDER_TEMPLATES;
}

export async function getArticles(category?: string): Promise<Article[]> {
  let items: Article[] = [];

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      if (supabase) {
        const { data, error } = await supabase
          .from('articles')
          .select('*')
          .eq('published', true);
        if (!error && data && data.length > 0) {
          items = data as Article[];
        }
      }
    } catch {
      // Fall back
    }
  }

  if (items.length === 0) {
    items = SEED_ARTICLES;
  }

  if (category && category !== 'all') {
    return items.filter((a) => a.category === category);
  }
  return items;
}

export async function getArticleBySlug(slug: string): Promise<Article | null> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      if (supabase) {
        const { data, error } = await supabase
          .from('articles')
          .select('*')
          .eq('slug', slug)
          .eq('published', true)
          .single();
        if (!error && data) return data as Article;
      }
    } catch {
      // Fall back
    }
  }
  return SEED_ARTICLES.find((a) => a.slug === slug) || null;
}

export async function getOpportunities(kind?: string): Promise<Opportunity[]> {
  let items: Opportunity[] = [];

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      if (supabase) {
        const { data, error } = await supabase.from('opportunities').select('*');
        if (!error && data && data.length > 0) {
          items = data as Opportunity[];
        }
      }
    } catch {
      // Fall back
    }
  }

  if (items.length === 0) {
    items = SEED_OPPORTUNITIES;
  }

  if (kind && kind !== 'all') {
    return items.filter((o) => o.kind === kind);
  }
  return items;
}
