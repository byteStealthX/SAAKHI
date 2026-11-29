<div align="center">

<img src="public/images/sakhi-mascot.png" alt="SAAKHI / SakhiCare+ Companion Mascot" width="110" />

# 🌸 SAAKHI (SakhiCare+)

### **Care. Connect. Grow.**

**PS02 — Continuity of Care and Opportunity**  
*Women's Healthcare, Wellness, Safety, and Economic Empowerment*

[![Next.js](https://img.shields.io/badge/Next.js-16.4.6-000000?style=for-the-badge&logo=nextdotjs)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3.0-20232A?style=for-the-badge&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3.3-06B6D4?style=for-the-badge&logo=tailwindcss)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Postgres_%2B_RLS-3ECF8E?style=for-the-badge&logo=supabase)](https://supabase.com/)
[![Gemini](https://img.shields.io/badge/Google_Gemini-2.5_Flash-4285F4?style=for-the-badge&logo=google)](https://ai.google.dev/)
[![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000000?style=for-the-badge&logo=vercel)](https://saakhi-alpha.vercel.app)

[Live Demo](https://saakhi-alpha.vercel.app) · [Features](#-key-features) · [Architecture](#%EF%B8%8F-project-architecture) · [Setup](#%EF%B8%8F-installation-and-setup) · [Roadmap](#%EF%B8%8F-roadmap)

</div>

---

## 📑 Table of Contents

- [About SAAKHI](#-about-saakhi)
- [Problem Statement](#-problem-statement)
- [Our Solution](#-our-solution)
- [Key Features](#-key-features)
- [Application Screenshots](#%EF%B8%8F-application-screenshots)
- [Tech Stack](#%EF%B8%8F-tech-stack)
- [Project Architecture](#%EF%B8%8F-project-architecture)
- [Project Structure](#-project-structure)
- [Installation and Setup](#%EF%B8%8F-installation-and-setup)
- [Environment Variables](#-environment-variables)
- [Running the Application](#-running-the-application)
- [AI Integration](#-ai-integration)
- [Security and Privacy](#-security-and-privacy)
- [Responsive Design & PWA](#-responsive-design--pwa)
- [Roadmap](#%EF%B8%8F-roadmap)
- [Testing](#-testing)
- [Contributing](#-contributing)
- [License](#-license)
- [Team and Acknowledgements](#-team-and-acknowledgements)

---

## 🌸 About SAAKHI

**SAAKHI (SakhiCare+)** is a privacy-focused, multilingual (**English**, **Hindi**, and **Marathi**) digital platform designed to improve women's access to healthcare information, verified support services, preventive reminders, and economic opportunities.

Built for **PS02 — Continuity of Care and Opportunity**, SAAKHI bridges the gap between health literacy and real-world action. Whether a user is browsing anonymously as a guest or signing in for cross-device continuity, the platform helps women discover verified clinics, schedule discreet preventive check-up reminders, read WHO/MoHFW-sourced guides, ask general health questions safely, and explore government welfare schemes and livelihood training.

---

## 🚨 Problem Statement

Women—especially across semi-urban and rural communities—face compounding barriers to continuous care and opportunity:

- **Difficulty accessing trustworthy health information:** Reliable maternal, menstrual, nutritional, and screening guidance is often scattered or only available in dense English medical terminology.
- **Challenges managing preventive care:** Antenatal visits, hemoglobin checks, and routine screenings are frequently missed without simple, private reminders.
- **Limited visibility of local support services:** Finding free public hospitals, ASHA desks, NGOs, and crisis helplines by district can be slow and confusing.
- **Disconnected livelihood & scheme portals:** Maternity benefits (PMMVY, JSY), Self-Help Groups (SHGs), micro-loans, and skill programs live separately from health tools.
- **Privacy on shared devices:** Fear of exposing sensitive health details on shared family phones discourages women from creating accounts or saving personal notes.

---

## 💡 Our Solution

SAAKHI unifies healthcare literacy, local care discovery, preventive reminders, and economic opportunities into a single **Next.js App Router Progressive Web App (PWA)** built around three core principles:

1. **Zero-Barrier Guest Access + Optional Cloud Sync:** Public directories, health guides, opportunities, and Sakhi AI work without mandatory login; authenticated users gain private reminders, bookmarks, and profile controls backed by Supabase Row-Level Security (RLS).
2. **Privacy by Default:** No exact date of birth (`age_group` buckets only), no medical conditions stored, AI chat history off by default (`consent_ai = false`), and generic `.ics` calendar export wording.
3. **Deterministic Safety First:** Urgent medical, violence, and mental health queries are intercepted by deterministic regex rules *before* reaching Gemini AI, surfacing India's 24x7 toll-free helplines (`112`, `181`, `102`, `14416`) immediately.

---

## ✨ Key Features

1. **🏠 Personalized Dashboard & Onboarding (`/` · `/[locale]` · `/[locale]/welcome` · `/[locale]/onboarding`)**
   - Dedicated multilingual Landing Page (`/` and `/[locale]/welcome`) and 20-second Onboarding flow (`/[locale]/onboarding`) for language, district, age group, interests, and AI consent.
   - Home Dashboard with quick-action tiles, due-soon reminders strip, featured health guides, and privacy promise.

2. **❤️ My Health — Preventive Reminders & Bookmarks (`/[locale]/reminders` · `/[locale]/saved`)**
   - 8 preventive check-up templates (ANC visits, cervical screening, breast exam, anemia check, vaccination, postnatal visit, IFA refill, mental wellness).
   - Mark reminders **Done**, **Snooze 7 days**, **Delete**, or export privacy-safe `.ics` calendar files.
   - Bookmark providers, articles, and opportunities via `/api/saved`.

3. **📍 Care Finder — Healthcare Services & Support (`/[locale]/care` · `/[locale]/care/[id]`)**
   - 15 seeded providers across Maharashtra (Pune, Mumbai, Nagpur, Nashik, Thane, Chhatrapati Sambhajinagar, Satara, Kolhapur, Statewide) including hospitals, clinics, NGOs, ASHA desks, counselling centres, and helplines.
   - Filter by **district**, **provider type**, **free services only**, and **search query**, with 1-tap `tel:` calling.

4. **📚 Multilingual Health Library (`/[locale]/learn` · `/[locale]/learn/[slug]`)**
   - 8 guides sourced from WHO, MoHFW, NHM, ICMR-NIN, Tele-MANAS, and NCW across `maternal`, `menstrual`, `nutrition`, `mental`, and `screening` categories in English, Hindi, and Marathi.

5. **🤖 SAAKHI AI — Multilingual Health Education (`/[locale]/assistant`)**
   - Privacy consent gate before starting chat, starter prompts, markdown formatting, suggested local articles/providers, and 24x7 SOS emergency callouts.

6. **💼 Career Opportunities & Schemes (`/[locale]/opportunities`)**
   - 8 seeded opportunities spanning schemes (**PMMVY**, **JSY**, **Majhi Ladki Bahin Yojana**), **Umed SHGs**, **PM MUDRA** micro-loans, **Lakhpati Didi** & **ASHA** training, and **Home-Care** job placements with kind filters.

7. **🔐 Privacy Centre & Authentication (`/[locale]/profile` · `/[locale]/login`)**
   - Sign in via **Email Magic Link** or **Google OAuth**, or continue as a **Guest**.
   - Manage preferences, toggle AI chat history consent, export all personal data as JSON (`/api/me/export`), or permanently delete account & data (`DELETE /api/me`).

8. **🆘 Persistent 24x7 Emergency SOS Modal**
   - Always accessible from the top header with 1-tap calling for **112** (Emergency), **181** (Women Helpline), **102** (Ambulance), and **14416** (Tele-MANAS).

---

## 🖥️ Application Screenshots

### Verified Live & Design Assets

| Onboarding Flow (`/en/onboarding`) | Botanical Wellness Visual (Landing & Onboarding) | Sakhi Companion Mascot (Dashboard & AI) |
| :---: | :---: | :---: |
| <img src="docs/screenshots/onboarding.png" alt="SakhiCare+ Live Onboarding Screen" width="380" /> | <img src="public/images/botanical-lotus.png" alt="SakhiCare+ Lotus Illustration" width="220" /> | <img src="public/images/sakhi-mascot.png" alt="SakhiCare+ Companion Mascot" width="200" /> |
| *Live capture from `saakhi-alpha.vercel.app/en/onboarding`* | *Stitch illustration used on `/` & `/onboarding`* | *Stitch mascot used on Home & Sakhi AI* |

### Additional Screens (Placeholder Gallery)

> Additional full-page screenshots for the screens below can be captured from the running app and placed in `docs/screenshots/`:

| Screen | Route | Expected File Path |
|---|---|---|
| Landing Page | `/` or `/en/welcome` | `docs/screenshots/landing.png` *(add screenshot)* |
| Dashboard | `/en` | `docs/screenshots/dashboard.png` *(add screenshot)* |
| My Health (Reminders) | `/en/reminders` | `docs/screenshots/reminders.png` *(add screenshot)* |
| Care Finder | `/en/care` | `docs/screenshots/care.png` *(add screenshot)* |
| SAAKHI AI | `/en/assistant` | `docs/screenshots/assistant.png` *(add screenshot)* |
| Career Opportunities | `/en/opportunities` | `docs/screenshots/opportunities.png` *(add screenshot)* |
| Privacy Centre | `/en/profile` | `docs/screenshots/profile.png` *(add screenshot)* |

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| **Next.js 16.4.6** (App Router, Turbopack) | Full-stack React framework, SSR pages, and API Route Handlers |
| **React 19.3.0 & TypeScript 5** | Component UI and strict compile-time type safety |
| **Tailwind CSS 4.3.3** (`@tailwindcss/turbopack`) | Utility-first styling and `@theme inline` design tokens |
| **Supabase Postgres 17** (`@supabase/supabase-js`, `@supabase/ssr`) | Database storage, SSR session cookies, and Row-Level Security |
| **Supabase Auth** | Email Magic Link OTP and Google OAuth authentication |
| **Google Gemini (`@google/genai` 3.6.1)** | `gemini-2.5-flash` server-side health literacy assistant |
| **Zod 4.6.7** | Runtime request and payload schema validation |
| **lucide-react & Material Symbols** | UI iconography |
| **Vercel** | Production hosting and GitHub-integrated deployments |

---

## 🏗️ Project Architecture

```mermaid
flowchart LR
    U["User Browser / PWA\n(Client Components + sw.js)"] -->|HTTPS| P["proxy.ts\n(Supabase SSR Session Refresh)"]
    P --> SC["Next.js Server Components\n(app/[locale]/*)"]
    P --> API["API Route Handlers\n(app/api/*)"]

    SC -->|lib/data.ts| DB[("Supabase Postgres 17\nRLS + Seed Tables")]
    SC -.->|Fallback when unconfigured| SEED["lib/seed-data.ts"]

    API -->|Zod + User JWT| DB
    API -->|Admin Delete User| AUTH["Supabase Auth\n(Magic Link / Google OAuth)"]
    API -->|/api/assistant| SAFE["lib/ai/safety.ts\n(Rate Limit, Regex SOS, PII Strip)"]
    SAFE -->|Safe Query + Local RAG| GEM["Google Gemini API\n(gemini-2.5-flash, 10s timeout)"]
    GEM -->|Output Scan| API
```

---

## 📂 Project Structure

```text
SAAKHI/
├── app/
│   ├── layout.tsx                   # Root HTML shell, PWA manifest, fonts
│   ├── page.tsx                     # Root Landing Page (LandingView)
│   ├── globals.css                  # Tailwind v4 @theme tokens & utility classes
│   ├── auth/callback/route.ts       # OAuth / Magic Link code exchange + redirect guard
│   ├── api/
│   │   ├── assistant/route.ts       # POST Sakhi AI endpoint (rate limit, SOS, Gemini)
│   │   ├── providers/route.ts       # GET filtered healthcare providers
│   │   ├── reminders/route.ts       # GET, POST user preventive reminders
│   │   ├── reminders/[id]/route.ts  # PATCH, DELETE single reminder
│   │   ├── saved/route.ts           # GET, POST, DELETE polymorphic bookmarks
│   │   └── me/
│   │       ├── route.ts             # GET, PATCH profile & DELETE account
│   │       └── export/route.ts      # GET JSON data export
│   └── [locale]/                    # Localized routes (en, hi, mr)
│       ├── layout.tsx               # Header, BottomNav, ServiceWorkerRegistrar
│       ├── page.tsx                 # Home Dashboard
│       ├── welcome/page.tsx         # Multilingual Landing Page
│       ├── onboarding/              # 20-second user setup flow
│       ├── care/ & care/[id]/       # Care Finder directory & detail page
│       ├── learn/ & learn/[slug]/   # Multilingual Health Library & reader
│       ├── opportunities/page.tsx   # Schemes, SHGs, micro-loans, training & jobs
│       ├── assistant/               # Sakhi AI chat UI with consent gate
│       ├── reminders/               # Preventive check-up reminders + .ics export
│       ├── saved/                   # Saved providers, guides & opportunities
│       ├── profile/                 # Privacy Centre (prefs, consent, export, delete)
│       └── login/                   # Magic Link, Google OAuth & Guest mode
├── components/
│   ├── landing/LandingView.tsx      # Reusable multilingual Landing Page view
│   └── layout/                      # Header, BottomNav, EmergencyBanner (SOS), LanguageSwitcher, SW
├── lib/
│   ├── ai/                          # gemini.ts, prompt.ts, safety.ts
│   ├── i18n/                        # get-dictionary.ts & messages/{en,hi,mr}.json
│   ├── supabase/                    # client.ts, server.ts, middleware.ts
│   ├── data.ts                      # Supabase queries with seed-data fallback
│   ├── seed-data.ts                 # 15 providers, 8 templates, 8 articles, 8 opportunities
│   ├── validators.ts                # Zod schemas for all API routes
│   ├── types.ts & utils.ts          # Shared TypeScript types, i18n & .ics helpers
├── public/
│   ├── manifest.webmanifest         # PWA manifest
│   ├── sw.js                        # Service worker (offline precache & fallback)
│   ├── offline.html                 # Offline fallback with 24x7 helplines
│   ├── icons/                       # 192x192 & 512x512 PWA icons
│   └── images/                      # botanical-lotus.png & sakhi-mascot.png
├── supabase/
│   ├── schema.sql                   # 8 Postgres tables, trigger & RLS policies
│   └── seed.sql                     # SQL seed statements generated from seed-data.ts
├── tests/
│   └── safety-and-validators.test.ts # Node.js unit tests for AI safety & Zod
├── presentation/
│   └── SakhiCare_Plus_Presentation.pptx # 22-slide project presentation
├── proxy.ts                         # Next.js 16 proxy for Supabase session refresh
├── next.config.ts                   # Turbopack CSS rules & SW headers
└── package.json                     # Dependencies and npm scripts
```

---

## ⚙️ Installation and Setup

### 1. Prerequisites

- **Node.js** `20+` (Node `22+` recommended for built-in `--experimental-strip-types` test runner)
- **npm** `10+`
- *(Optional for guest-only local demo)* A **Supabase** project and a **Google Gemini API key**

### 2. Clone the Repository

```bash
git clone https://github.com/byteStealthX/SAAKHI.git
cd SAAKHI
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Copy the example environment file to `.env.local` and fill in your credentials:

```bash
cp .env.local.example .env.local
```

### 5. Set Up the Database (Supabase)

In your Supabase project's **SQL Editor**:

1. Run [`supabase/schema.sql`](supabase/schema.sql) to create all 8 tables, the `handle_new_user()` trigger, and Row-Level Security policies.
2. Run [`supabase/seed.sql`](supabase/seed.sql) to populate the 15 providers, 8 reminder templates, 8 articles, and 8 opportunities.
3. In **Authentication → URL Configuration**, add `http://localhost:3000/auth/callback` (and your production `/auth/callback` URL) to **Redirect URLs**.

### 6. Start the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔑 Environment Variables

Defined in [`.env.local.example`](.env.local.example) (never commit `.env.local` or share real secrets):

| Variable | Scope | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Client & Server | Your Supabase project base URL (`https://<ref>.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Client & Server | Supabase publishable / anon key for RLS-protected queries |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server-Only** | Admin key used strictly in `DELETE /api/me` to delete auth users |
| `GEMINI_API_KEY` | **Server-Only** | Google Gemini API key used strictly in `lib/ai/gemini.ts` |
| `NEXT_PUBLIC_SITE_URL` | Client & Server | Base URL for OAuth / Magic Link callbacks (e.g., `http://localhost:3000`) |

---

## 🚀 Running the Application

Scripts defined in [`package.json`](package.json):

```bash
# Start local development server (Next.js Turbopack)
npm run dev

# Create optimized production build & run TypeScript check
npm run build

# Start production server
npm run start

# Run ESLint
npm run lint

# Run unit tests (Node.js built-in test runner)
npm test
```

---

## 🧠 AI Integration

**SAAKHI AI** (`/api/assistant`) is powered by `@google/genai` using **`gemini-2.5-flash`** strictly on the server:

- **Supported Languages:** English (`en`), Hindi (`hi`), and Marathi (`mr`).
- **Processing Pipeline:**
  1. **Rate Limiting:** Limits requests to `15` per `60s` per IP.
  2. **Input Validation:** Validates message (`1–500` chars) and locale via Zod.
  3. **Deterministic Emergency Pre-Check:** Regex patterns in [`lib/ai/safety.ts`](lib/ai/safety.ts) detect medical, domestic violence, and mental health crises in EN/HI/MR *before* invoking Gemini and return immediate toll-free helpline guidance (`112`, `181`, `102`, `14416`).
  4. **Local Context Retrieval (RAG):** Matches top relevant articles and local providers from `lib/data.ts`.
  5. **PII Stripping:** Masks emails, Indian mobile numbers, and 12-digit ID numbers before sending text to Gemini.
  6. **Timeout & Output Scan:** Calls `gemini-2.5-flash` with a `10s` `AbortController` timeout and scans replies for accidental diagnoses or medication dosages.
  7. **Graceful Fallback:** If `GEMINI_API_KEY` is missing, Gemini fails, or unsafe output is detected, returns vetted local health-guide excerpts (`fallback_used: true`).

> **Medical Disclaimer:** SAAKHI AI provides **general educational information only**. It is **not** a diagnostic, medical-advice, or prescription service. Users are always encouraged to consult a qualified doctor, ANM, or ASHA worker.

---

## 🔒 Security and Privacy

- **Authentication & Authorization:** Managed by Supabase Auth + `@supabase/ssr` HTTP-only cookies refreshed in [`proxy.ts`](proxy.ts).
- **Row-Level Security (RLS):** Enabled on all 8 Postgres tables; private tables (`profiles`, `user_reminders`, `saved_items`, `assistant_messages`) restrict all operations to `TO authenticated` where `(select auth.uid()) = user_id`.
- **Trigger Function Hardening:** `EXECUTE` is revoked from `PUBLIC`, `anon`, and `authenticated` on the `handle_new_user()` `SECURITY DEFINER` function.
- **Data Minimization:** Stores only `age_group` buckets (never exact DOB) and stores no medical condition logs.
- **Consent & Data Rights:** `consent_ai` defaults to `false` (chat history off); users can export all personal data as JSON (`/api/me/export`) or permanently delete their account (`DELETE /api/me`).
- **OAuth Redirect Validation:** [`app/auth/callback/route.ts`](app/auth/callback/route.ts) validates `next` to prevent open-redirect vulnerabilities.

---

## 📱 Responsive Design & PWA

- **Mobile-First Layout:** Responsive `max-w-2xl` / `max-w-5xl` containers with a persistent 5-tab mobile bottom navigation bar (`Home`, `Care`, `Learn`, `Sakhi AI`, `Me`) and sticky top header.
- **Progressive Web App:** Includes [`public/manifest.webmanifest`](public/manifest.webmanifest) (standalone display, 192px & 512px icons) and [`public/sw.js`](public/sw.js), which precaches [`public/offline.html`](public/offline.html) (with 24x7 emergency helplines) plus `/en/care`, `/en/learn`, and `/en/opportunities` using a network-first navigation strategy while never caching `/api/*` or `/auth/*`.

---

## 🗺️ Roadmap

### Implemented
- [x] Multilingual Landing Page (`/` · `/[locale]/welcome`) and 20-second Onboarding (`/[locale]/onboarding`)
- [x] Home Dashboard (`/[locale]`) in English, Hindi, and Marathi
- [x] Care Finder directory & detail views (`/[locale]/care`) with 15 Maharashtra providers
- [x] Multilingual Health Library (`/[locale]/learn`) with 8 WHO/MoHFW/NHM guides
- [x] Schemes, SHGs, micro-loans & training portal (`/[locale]/opportunities`)
- [x] SAAKHI AI (`/[locale]/assistant`) with deterministic SOS pre-check, PII stripping & `gemini-2.5-flash`
- [x] Preventive Reminders (`/[locale]/reminders`) with `.ics` calendar export & Saved Bookmarks (`/[locale]/saved`)
- [x] Privacy Centre (`/[locale]/profile`), JSON export, account deletion & Magic Link / Google OAuth login UI
- [x] PWA manifest, service worker precaching & offline helpline fallback
- [x] Automated unit tests (`tests/safety-and-validators.test.ts`)

### Planned / Future Improvements
- [ ] Phone OTP authentication (noted in login UI for next release)
- [ ] Quick Hide discreet header toggle (i18n strings already prepared in `lib/i18n/messages/*.json`)
- [ ] Voice input & text-to-speech read-aloud (`en`, `hi`, `mr`)
- [ ] Offline IndexedDB sync for guest reminders and bookmarks
- [ ] Web Push / WhatsApp reminder notifications
- [ ] Automated Playwright end-to-end test suite
- [ ] Additional regional languages and expanded verified provider coverage

---

## 🧪 Testing

Unit tests live in [`tests/safety-and-validators.test.ts`](tests/safety-and-validators.test.ts) using Node.js's built-in test runner:

```bash
npm test
```

Verified locally:
- **Emergency Pre-Check:** English, Hindi, and Marathi medical, violence, and mental health detection + static emergency payloads.
- **PII Stripping & Output Safety:** Email, Indian phone number, and 12-digit ID masking; unsafe medication/diagnosis output detection; rate limiting.
- **Zod Validators:** Assistant, reminder, saved item, and profile update schemas.

*(In the latest verification run on this repository, all `11/11` unit tests passed across `3` suites, and `npm run build` compiled all `23` routes with `0` errors.)*

---

## 🤝 Contributing

1. Fork the repository.
2. Create a feature branch (`git checkout -b feature/your-feature`).
3. Commit your changes (`git commit -m "Add your feature"`).
4. Push to your branch (`git push origin feature/your-feature`).
5. Open a Pull Request.

---

## 📜 License

This project's software license has **not yet been specified** (no `LICENSE` file is currently present in the repository). Please contact the repository owner before redistributing or using it commercially.

---

## 👩‍💻 Team and Acknowledgements

- Built for **PS02 — Continuity of Care and Opportunity** (Nerds Room Impact-Driven Hackathon context).
- Health education references sourced from publicly available **WHO**, **MoHFW**, **NHM India**, **Anemia Mukt Bharat**, **ICMR-NIN**, **Tele-MANAS**, and **NCW** guidelines.
- Add contributor names, roles, and GitHub handles here.

---

<div align="center">

**Built with care, for a more connected and empowered future.**

### **Care. Connect. Grow.**

</div>
