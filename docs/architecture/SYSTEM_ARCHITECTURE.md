# System Architecture

The XALVERIQ Clinic & Hospital platform uses a single full-stack **Next.js 15 App Router** repository deployed on **Vercel**.

## Core Components
- **Presentation Layer (`src/app/**`, `src/components/**`):** SSR & client interactive React 19 UI styled with Tailwind CSS v4.
- **3D & Motion Layer (`src/components/three/HeroCanvas.tsx`):** Dynamically imported React Three Fiber scene with WebGL fallback and `IntersectionObserver` / `visibilitychange` pausing.
- **Localization Layer (`src/locales/{en,hi,mr}.json`):** Strongly typed dictionary consumed via `AppProviders`.
- **Edge Security Middleware (`src/middleware.ts`):** Request IDs, HTTP method allowlist, and `no-store` caching headers on sensitive routes.
- **API Layer (`src/app/api/**`):** Zod-validated Route Handlers with byte limits, rate limiting, CSRF origin verification, and RBAC.
- **Data Layer (`src/lib/db.ts` + `supabase/schema.sql`):** Local atomic JSON persistence for development/single-node runtime; turnkey PostgreSQL/Supabase schema with RLS for multi-instance production.
- **Care AI Layer (`src/lib/ai-engine.ts`):** Pre-LLM guardrail classifier + optional Gemini REST call + output secret sanitizer.

## External Boundaries
- Optional **Google Gemini API** (`GEMINI_API_KEY` server-only).
- Optional **Supabase / PostgreSQL** (`supabase/schema.sql`).
- **Google Fonts CDN** (`Inter`, `Manrope`, `Plus Jakarta Sans`, `Noto Sans Devanagari`, `Mukta`).
- **OpenStreetMap** embed & **Google Maps** directions links.
- **WhatsApp** (`https://wa.me/...`) deep links.
