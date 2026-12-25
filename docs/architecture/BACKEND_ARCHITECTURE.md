# Backend Architecture

- **Runtime:** Next.js Route Handlers (`src/app/api/**`) executing on Node.js serverless functions on Vercel.
- **Middleware:** `src/middleware.ts` enforces `X-Request-Id`, allowed HTTP methods, and `Cache-Control: no-store` on `/admin`, `/api/admin/*`, and `/api/auth/*`.
- **Security Library (`src/lib/security.ts`):** Password hashing (`scryptSync`), timing-safe comparison, dummy hash equalization, HMAC-SHA256 session cookies, 6-role RBAC matrix, sliding-window rate limits, account lockout tracker, CSRF origin check, `readJsonWithLimit`, and safe asset/href validators.
- **Validation (`src/lib/validators.ts`):** Strict Zod schemas with array `.max()` caps.
- **Logging (`src/lib/logger.ts`):** Structured JSON security logger with automatic PII and secret redaction.
- **Limitation (Serverless Persistence):** In-memory rate limits, lockouts, and local JSON store are single-instance. Production multi-region deployments must attach Supabase/PostgreSQL and Upstash Redis / Vercel KV (status: **PLANNED**).
