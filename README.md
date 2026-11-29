# SakhiCare+

A privacy-first, multilingual (**English**, **Hindi**, **Marathi**) women's health, safety, and empowerment PWA built with **Next.js (App Router)**, **Supabase**, and **Gemini 2.5 Flash**.

## Architecture

- **Monolith:** Single Next.js App Router application (`app/[locale]/...` + `app/api/...`).
- **Database & Auth:** Supabase Postgres with Row-Level Security (RLS) on all private tables (`profiles`, `user_reminders`, `saved_items`, `assistant_messages`). Public directories (`providers`, `reminder_templates`, `articles`, `opportunities`) gracefully fall back to local TypeScript seed data (`lib/seed-data.ts`) when Supabase is not configured.
- **AI Assistant (`/api/assistant`):** Server-only `@google/genai` (`gemini-2.5-flash`) with deterministic emergency pre-check (medical, violence, mental health), PII stripping, strict non-diagnostic clinical guardrails, 10s timeout, and static fallbacks.
- **Privacy by Default:** No exact DOB (age group only), no health conditions stored, chat history off by default (`consent_ai = false`), Quick Hide discreet mode in the header, and privacy-safe `.ics` calendar exports.
- **PWA:** `public/manifest.webmanifest`, `public/sw.js`, and `public/offline.html` with 24x7 emergency helplines.

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.local.example` to `.env.local` and fill in your keys:
   ```bash
   cp .env.local.example .env.local
   ```
   - `NEXT_PUBLIC_SUPABASE_URL` & `NEXT_PUBLIC_SUPABASE_ANON_KEY` (optional for public demo; required for login, reminders, saved items, and profile)
   - `SUPABASE_SERVICE_ROLE_KEY` (server-only; required for account deletion)
   - `GEMINI_API_KEY` (server-only; required for live AI responses, otherwise uses safe static fallback)

3. **Set up Supabase (optional for guest demo):**
   Run `supabase/schema.sql` followed by `supabase/seed.sql` in your Supabase SQL Editor.

4. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) (redirects to `/en`).

## Key Routes

- `/[locale]` — Home dashboard with quick actions, due reminders, featured guides, and privacy promise
- `/[locale]/care` & `/[locale]/care/[id]` — Verified healthcare providers, NGOs, ASHA desks, and helplines with district/type/free filters
- `/[locale]/learn` & `/[locale]/learn/[slug]` — Multilingual health library (WHO / MoHFW / NHM)
- `/[locale]/opportunities` — Government schemes (PMMVY, JSY), SHGs, micro-loans, and skill training
- `/[locale]/assistant` — Sakhi AI Health Guide with consent gate and emergency detection
- `/[locale]/reminders` — Preventive check-up reminders with `.ics` calendar export
- `/[locale]/saved` — Bookmarked providers, guides, and opportunities
- `/[locale]/profile` — Preferences, AI consent toggle, JSON data export, and account deletion
- `/[locale]/login` — Magic link, Google OAuth, and Guest mode
