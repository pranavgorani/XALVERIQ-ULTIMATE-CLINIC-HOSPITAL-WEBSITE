# XALVERIQ — Ultimate Clinic & Hospital Website

A modern, futuristic, accessible **Clinic & Hospital** web platform built under the **XALVERIQ** brand ecosystem.

- Main Brand Reference: https://xalveriq.vercel.app/
- Pharmacy Discovery Reference: https://xalveriq.vercel.app/industries/pharmacy/

> **Authenticity & Demo Notice:** Default records use clearly labelled illustrative demonstration data (departments, doctor profiles, pharmacy stock, Maharashtra State FDA disclosure fields, and service rates). No fabricated accreditations, unverified medical credentials, online medicine sales, or patient medical-record storage are included.

---

## Tech Stack

- **Framework:** Next.js 15 (App Router) + React 19 + TypeScript 5
- **Styling:** Tailwind CSS v4 (`Plus Jakarta Sans`, `Manrope`, `Inter`, `Noto Sans Devanagari`)
- **3D & Motion:** Three.js, React Three Fiber, Drei, GSAP (`ScrollTrigger`), Lenis
- **Validation & Security:** Zod, Node `crypto` (`scryptSync` + `timingSafeEqual` + HMAC-SHA256 `HttpOnly` cookies), RBAC across 6 roles, same-origin CSRF checks, sliding-window rate limits, CSP headers
- **QR Poster:** `qrcode` (client-side scannable PNG + printable counter poster)
- **Testing:** Playwright E2E + responsive viewport verification (`320px`–`1920px`)

---

## Pages & Features

- `/` — 3D Hero (Heart + DNA helix + particles + static WebGL fallback), Body Anatomy Guide, Scroll Storytelling chapter, Hospital Floor Plan, Pharmacy Preview, Appointment Desk, FAQs
- `/about` — Mission, vision, quality & privacy philosophy, infrastructure highlights
- `/departments` & `/departments/[slug]` — 13 configurable medical departments with filters & direct booking
- `/doctors` & `/doctors/[slug]` — Specialist directory with search, filter, sort, pagination & 3D tilt cards
- `/facilities` — Critical care, imaging, lab, inpatient, emergency, pharmacy, accessibility + interactive floor plan
- `/appointments` — Appointment enquiry desk (`pending_review`), duplicate guard, POST status/reschedule/cancel lookup
- `/pharmacy` — Searchable medicine & composition catalogue, Maharashtra State FDA disclosure readiness, PTR/PTC approval gating, printable counter QR poster
- `/contact` — Location, phone/WhatsApp/email, emergency strip, map embed, validated enquiry form
- `/privacy` — Privacy, consent separation, retention notes, AI safety boundary
- `/admin` — Server-enforced RBAC Admin Dashboard (Overview, Appointments, Enquiries, Doctors, Departments, Pharmacy, Rate Versions, FAQs, Settings, Audit Logs)
- **Floating `XALVERIQ Care AI`** — Safety-guarded navigation assistant (refuses diagnosis/prescribing/report interpretation, escalates emergencies to `108 / 112`). Supports live `GEMINI_API_KEY` or clearly labelled Demo Mode.
- **Multilingual (`EN` / `हिन्दी` / `मराठी`)** + **Reduce Motion** toggle.

---

## Local Development

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

### Quality & Verification Commands

```bash
npm run typecheck
npm run build
npm run test:e2e
```

---

## Environment Variables

See [`.env.example`](./.env.example) for the full template:

| Variable | Scope | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public | Canonical site URL for metadata, sitemap & robots |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Public | WhatsApp enquiry target digits |
| `NEXT_PUBLIC_HOSPITAL_PHONE` | Public | Display phone number |
| `NEXT_PUBLIC_HOSPITAL_EMAIL` | Public | Public contact email |
| `NEXT_PUBLIC_DEMO_MODE` | Public | Set `false` in production to hide demo notices |
| `SESSION_SECRET` | Server secret | 32+ byte random string for HMAC cookie signing |
| `GEMINI_API_KEY` | Server secret | Optional; enables live Care AI grounded in approved hospital data |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Optional Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Optional Supabase publishable anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Server secret | Optional Supabase service role key |
| `ADMIN_BOOTSTRAP_EMAIL` | Server secret | Override initial Super Admin email |
| `ADMIN_BOOTSTRAP_PASSWORD` | Server secret | Override initial Super Admin password |

---

## Production Database Schema (Supabase / PostgreSQL)

Apply [`supabase/schema.sql`](./supabase/schema.sql) to provision all tables (`branches`, `hospital_settings`, `admin_users`, `departments`, `doctors`, `facilities`, `pharmacy_medicines`, `service_rate_versions`, `appointments`, `enquiries`, `faqs`, `audit_logs`), RBAC enums, indexes, and Row Level Security (RLS) policies.

> **Note on Serverless Hosting (Vercel):** Without Supabase/PostgreSQL connected, the local server-side JSON store (`data/xalveriq-db.json`) falls back to ephemeral in-memory state on read-only serverless filesystems. Connect Supabase/PostgreSQL before handling real hospital submissions in production.

---

## Deploying to Vercel

1. Push to GitHub (`main` branch).
2. Import the repository in Vercel (framework auto-detected: **Next.js**).
3. Configure environment variables (`SESSION_SECRET`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_DEMO_MODE=false`, `ADMIN_BOOTSTRAP_EMAIL`, `ADMIN_BOOTSTRAP_PASSWORD`, and optional `GEMINI_API_KEY` / Supabase vars).
4. Deploy and verify live routes, forms, Care AI guardrails, and responsive layouts.
