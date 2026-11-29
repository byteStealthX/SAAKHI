export type Locale = 'en' | 'hi' | 'mr';

export interface LocalizedText {
  en: string;
  hi: string;
  mr: string;
}

export type ProviderType =
  | 'clinic'
  | 'hospital'
  | 'ngo'
  | 'helpline'
  | 'asha'
  | 'counselling';

export interface Provider {
  id: string;
  name: string;
  type: ProviderType;
  services: string[];
  district: string;
  state: string;
  address: string;
  phone: string;
  hours: string;
  is_free: boolean;
  lat: number | null;
  lng: number | null;
  languages: string[];
  verified: boolean;
}

export interface ReminderTemplate {
  id: string;
  slug: string;
  title: LocalizedText;
  description: LocalizedText;
  default_interval_days: number;
  min_age: number | null;
  max_age: number | null;
}

export type ReminderStatus = 'pending' | 'done' | 'snoozed';

export interface UserReminder {
  id: string;
  user_id: string;
  template_id: string | null;
  custom_title: string | null;
  due_date: string; // YYYY-MM-DD
  repeat_days: number | null;
  status: ReminderStatus;
  created_at: string;
  template?: ReminderTemplate | null;
}

export type ArticleCategory =
  | 'maternal'
  | 'menstrual'
  | 'nutrition'
  | 'mental'
  | 'screening';

export interface Article {
  id: string;
  slug: string;
  category: ArticleCategory;
  title: LocalizedText;
  body: LocalizedText;
  source_name: string;
  source_url: string;
  published: boolean;
}

export type OpportunityKind =
  | 'scheme'
  | 'training'
  | 'job'
  | 'microloan'
  | 'shg';

export interface Opportunity {
  id: string;
  title: LocalizedText;
  kind: OpportunityKind;
  description: LocalizedText;
  eligibility: string;
  apply_url: string;
  district: string;
  state: string;
  deadline: string | null;
}

export type SavedItemType = 'provider' | 'article' | 'opportunity';

export interface SavedItem {
  id: string;
  user_id: string;
  item_type: SavedItemType;
  item_id: string;
  created_at?: string;
}

export interface Profile {
  id: string;
  display_name: string | null;
  preferred_lang: Locale;
  age_group: '18-25' | '26-35' | '36-45' | '46-60' | '60+' | null;
  district: string | null;
  state: string;
  consent_ai: boolean;
  created_at: string;
}

export interface AssistantSuggestedAction {
  type: 'article' | 'provider' | 'reminder';
  id: string;
  label?: string;
}

export interface AssistantResponsePayload {
  answer: string;
  suggested_actions: AssistantSuggestedAction[];
  see_doctor: boolean;
  flagged_emergency?: boolean;
  emergency_type?: 'medical' | 'violence' | 'mental_health';
  fallback_used?: boolean;
  disclaimer: string;
}

export interface ApiErrorPayload {
  error: {
    code: string;
    message: string;
  };
}
