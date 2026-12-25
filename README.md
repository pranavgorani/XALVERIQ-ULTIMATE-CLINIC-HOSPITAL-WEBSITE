# XALVERIQ — Clinic & Hospital Digital Platform

A security-hardened, multilingual, 3D-enhanced **Clinic & Hospital** web platform built under the **XALVERIQ** brand ecosystem for Maharashtra, India.

- **Production URL:** https://xalveriq-ultimate-clinic-hospital-w.vercel.app
- **Main Brand Reference:** https://xalveriq.vercel.app/
- **Pharmacy Discovery Reference:** https://xalveriq.vercel.app/industries/pharmacy/
- **Documentation Hub:** [`docs/README.md`](./docs/README.md)

> **Authenticity Notice:** No fabricated accreditations, unverified medical credentials, online medicine sales, prescription uploads, or patient electronic medical records are stored in this MVP.

---

## Key Features

- **Futuristic 3D Hero:** Interactive medical-glass Heart, rotating DNA double helix, orbital rings, hardware-scaled particles, mouse parallax, scroll drift, pause-on-hidden, and static image fallback.
- **Multilingual (`EN` / `हिन्दी` / `मराठी`):** `333` matched localization keys (`src/locales/{en,hi,mr}.json`) with `Noto Sans Devanagari` + `Mukta` typography and automated parity tests.
- **Departments & Interactive Body Guide:** 13 configurable specialities paired with educational body-region navigation (non-diagnostic).
- **Doctors Directory:** Search, filter, sort, pagination, 3D tilt cards, and **6 unique WebP Indian doctor portraits** (`public/images/doctors/`) with automated duplicate-image checks.
- **Appointment Enquiry Desk:** Zod-validated requests (`pending_review`), duplicate idempotency blocking, honeypot spam trap, and privacy-preserving `POST` status/reschedule/cancel lookup.
- **Integrated Pharmacy Discovery:** Search by medicine/composition/strength, category & stock filters, Maharashtra State FDA disclosure readiness (`Form 20/21`, MSPC registration, PTR/PTC approval gating), and printable/downloadable QR counter poster.
- **XALVERIQ Care AI:** Navigation assistant with hard-coded prompt-injection resistance, secret-output redaction, medical diagnosis/dosage refusal, and emergency escalation (`108 / 112`). Supports live `GEMINI_API_KEY` or Guided Navigation Mode.
- **RBAC Admin Dashboard (`/admin`):** 6 server-enforced roles (`super_admin`, `hospital_admin`, `receptionist`, `content_editor`, `department_manager`, `rate_approver`), account lockout, timing-safe anti-enumeration login, `HttpOnly` HMAC cookies, and audit logging.

---

## Actual Technology Stack

| Layer | Technology | Responsibility |
| --- | --- | --- |
| Frontend Framework | Next.js `15.5.31` (App Router) | SSR, routing, API routes, image optimization, middleware |
| UI Library | React `19.1.0` | Component architecture and client interactivity |
| Language | TypeScript `5.8.3` | Strict compile-time typing |
| Styling | Tailwind CSS `4.1.6` + PostCSS | Responsive design system and Devanagari typography rules |
| 3D Graphics | Three.js `0.175`, React Three Fiber `9.1`, Drei `10.0` | Interactive 3D heart, DNA helix, and particle scene |
| Animation & Scroll | GSAP `3.12` (`ScrollTrigger`), Lenis `1.3` | Smooth scrolling & scroll storytelling chapter |
| Validation | Zod `3.24` | Client/server input & schema validation with size caps |
| Auth & Crypto | Node.js `crypto` (`scryptSync`, `timingSafeEqual`, HMAC-SHA256) | Password hashing, signed `HttpOnly` session cookies, idempotency |
| QR Generation | `qrcode` `1.5` | Printable & downloadable counter QR poster |
| Local Store / Prod DB | Atomic JSON (`src/lib/db.ts`) + Supabase PostgreSQL schema (`supabase/schema.sql`) | Local persistence + production RLS SQL schema |
| AI Integration | Google Gemini REST API (`gemini-2.0-flash`, optional) | Approved-knowledge hospital navigation |
| Testing | Playwright `1.66.1` (`chromium-1260`) | E2E, i18n parity, responsive, image uniqueness & security regression |
| Hosting & CI/CD | GitHub + Vercel | Automatic production deployments from `main` |

---

## System Architecture

```mermaid
flowchart TD
    U[Website Visitors]
    M[Mobile & Desktop Browsers]
    V[Vercel CDN & Edge Middleware]
    W[Next.js 15 App Router UI]
    AUTH[HMAC Cookie Auth & RBAC]
    API[Validated API Routes]
    DB[(Local JSON Store / Supabase PostgreSQL Schema)]
    AI[Care AI Guardrail Engine + Optional Gemini API]
    LOG[Structured Redacted Security Logger + Audit Trail]

    U --> V
    M --> V
    V --> W
    W --> AUTH
    AUTH --> API
    API --> DB
    API --> AI
    API --> LOG
```

## Application Workflow

```mermaid
flowchart LR
    A[Visitor] --> B[Website EN / HI / MR]
    B --> C[Department & Facility Discovery]
    C --> D[Doctor Directory]
    D --> E[Appointment Enquiry Form]
    E --> F[Server Zod + Byte Limit Validation]
    F --> G[Idempotency & Rate Limit Check]
    G --> H[(Database: pending_review)]
    H --> I[Reference Number Receipt]
    I --> J[Admin Reception Review & Confirmation]
```

## Security Architecture

```mermaid
flowchart TD
    A[Incoming Request]
    B[HTTPS + CSP + HSTS + Security Headers]
    C[Middleware Method Check & X-Request-Id]
    D[Origin Check + Rate Limiting + Byte Limits]
    E[Zod Validation & Honeypot]
    F[HMAC Session Authentication]
    G[Server-side RBAC Deny-by-Default]
    H[Database RLS Schema / Server Policy]
    I[Safe JSON Response]
    J[Redacted Logs & Audit Trail]
    K[401 / 403 / 413 / 429 Block]

    A --> B --> C --> D
    D -->|Allowed| E
    D -->|Suspicious| K
    E --> F --> G --> H --> I
    F --> J
    G --> J
    K --> J
```

## Deployment Pipeline

```mermaid
flowchart LR
    D[Developer] --> G[GitHub main]
    G --> S[Audit, Typecheck & Security Tests]
    S --> B[Next.js Production Build]
    B --> VP[Vercel Build & Deploy]
    VP --> QA[Live Route, Mobile & API Verification]
    QA --> P[Production Ready]
```

---

## Security Implementation Matrix

| Security Control | Implemented | Tested | Documentation |
| --- | --- | --- | --- |
| Authentication (scrypt, lockout, anti-enumeration, HMAC cookie) | YES (MFA: PLANNED) | YES | [AUTHENTICATION.md](./docs/security/AUTHENTICATION.md) |
| Authorization (6-role server RBAC, deny-by-default) | YES | YES | [AUTHORIZATION.md](./docs/security/AUTHORIZATION.md) |
| Database RLS | SQL schema ready (`supabase/schema.sql`); local JSON uses server-side checks | PARTIAL | [DATABASE_SECURITY.md](./docs/security/DATABASE_SECURITY.md) |
| API protection (Zod, byte limits, rate limits, CSRF origin, safe paths) | YES | YES | [API_SECURITY.md](./docs/security/API_SECURITY.md) |
| File upload security | N/A (no public file uploads in MVP) | N/A | [FILE_UPLOAD_SECURITY.md](./docs/security/FILE_UPLOAD_SECURITY.md) |
| AI protection (prompt injection block, medical refusal, output redaction) | YES | YES | [AI_SECURITY.md](./docs/security/AI_SECURITY.md) |
| Security headers (CSP, HSTS, XFO, XCTO, COOP, CORP, Referrer, Permissions) | YES | YES | [SECURITY_HEADERS.md](./docs/security/SECURITY_HEADERS.md) |
| Monitoring & redacted audit logging | YES (external SIEM/alerting: PLANNED) | YES | [MONITORING.md](./docs/operations/MONITORING.md) |
| Backup & recovery | DOCUMENTED (Supabase automated backups: PLANNED) | NO | [BACKUP_AND_RECOVERY.md](./docs/security/BACKUP_AND_RECOVERY.md) |

---

## Quick Start

```bash
npm install
cp .env.example .env.local
npm run dev
```

### Verification Commands

```bash
npm run typecheck
npm run build
npm run test:e2e
npx playwright test tests/security/security.spec.ts
```

---

## Documentation Index

- **Root Governance:** [`SECURITY.md`](./SECURITY.md) · [`CONTRIBUTING.md`](./CONTRIBUTING.md) · [`CODE_OF_CONDUCT.md`](./CODE_OF_CONDUCT.md) · [`CHANGELOG.md`](./CHANGELOG.md) · [`LICENSE`](./LICENSE)
- **Architecture:** [`docs/architecture/`](./docs/architecture/SYSTEM_ARCHITECTURE.md)
- **Security:** [`docs/security/`](./docs/security/SECURITY_OVERVIEW.md)
- **Deployment:** [`docs/deployment/`](./docs/deployment/VERCEL_DEPLOYMENT.md)
- **Testing:** [`docs/testing/`](./docs/testing/SECURITY_TESTING.md)
- **Operations:** [`docs/operations/`](./docs/operations/MONITORING.md)
