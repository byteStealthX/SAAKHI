-- SakhiCare+ Supabase Database Schema & RLS Policies
-- Run this in Supabase SQL Editor or via `supabase db push`

create extension if not exists "pgcrypto";

-- 1. Profile (1:1 with auth.users). Minimal PII.
create table if not exists profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text,
  preferred_lang text default 'en' check (preferred_lang in ('en','hi','mr')),
  age_group text check (age_group in ('18-25','26-35','36-45','46-60','60+')),
  district text,
  state text default 'Maharashtra',
  consent_ai boolean default false,
  created_at timestamptz default now()
);

-- Automatically create a profile row when a new user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. Public: healthcare providers / support services
create table if not exists providers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type text check (type in ('clinic','hospital','ngo','helpline','asha','counselling')),
  services text[],
  district text,
  state text default 'Maharashtra',
  address text,
  phone text,
  hours text,
  is_free boolean default false,
  lat double precision,
  lng double precision,
  languages text[],
  verified boolean default false
);

-- 3. Public: reminder templates (preventive care)
create table if not exists reminder_templates (
  id uuid primary key default gen_random_uuid(),
  slug text unique,
  title jsonb not null,
  description jsonb,
  default_interval_days int,
  min_age int,
  max_age int
);

-- 4. Private: user's scheduled reminders
create table if not exists user_reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles on delete cascade,
  template_id uuid references reminder_templates on delete set null,
  custom_title text,
  due_date date not null,
  repeat_days int,
  status text default 'pending' check (status in ('pending','done','snoozed')),
  created_at timestamptz default now()
);

-- 5. Public: multilingual education
create table if not exists articles (
  id uuid primary key default gen_random_uuid(),
  slug text unique,
  category text check (category in ('maternal','menstrual','nutrition','mental','screening')),
  title jsonb not null,
  body jsonb not null,
  source_name text,
  source_url text,
  published boolean default true
);

-- 6. Public: economic opportunities
create table if not exists opportunities (
  id uuid primary key default gen_random_uuid(),
  title jsonb not null,
  kind text check (kind in ('scheme','training','job','microloan','shg')),
  description jsonb,
  eligibility text,
  apply_url text,
  district text,
  state text default 'Maharashtra',
  deadline date
);

-- 7. Private: bookmarks (polymorphic)
create table if not exists saved_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles on delete cascade,
  item_type text not null check (item_type in ('provider','article','opportunity')),
  item_id uuid not null,
  created_at timestamptz default now(),
  unique (user_id, item_type, item_id)
);

-- 8. Optional: AI messages (stored only if user opts in)
create table if not exists assistant_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles on delete cascade,
  role text check (role in ('user','assistant')),
  content text,
  flagged_emergency boolean default false,
  created_at timestamptz default now()
);

-- ==========================================
-- ROW LEVEL SECURITY (RLS)
-- ==========================================

alter table profiles enable row level security;
create policy "Users can view own profile" on profiles for select using (auth.uid() = id);
create policy "Users can insert own profile" on profiles for insert with check (auth.uid() = id);
create policy "Users can update own profile" on profiles for update using (auth.uid() = id);
create policy "Users can delete own profile" on profiles for delete using (auth.uid() = id);

alter table user_reminders enable row level security;
create policy "Users can manage own reminders" on user_reminders for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

alter table saved_items enable row level security;
create policy "Users can manage own saved items" on saved_items for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

alter table assistant_messages enable row level security;
create policy "Users can manage own assistant messages" on assistant_messages for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Public tables: read-only for everyone, no client insert/update/delete
alter table providers enable row level security;
create policy "Public read providers" on providers for select using (true);

alter table reminder_templates enable row level security;
create policy "Public read reminder_templates" on reminder_templates for select using (true);

alter table articles enable row level security;
create policy "Public read articles" on articles for select using (published = true);

alter table opportunities enable row level security;
create policy "Public read opportunities" on opportunities for select using (true);
