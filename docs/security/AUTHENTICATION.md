# Authentication Security

- **Password hashing:** `crypto.scryptSync(password, randomSalt16B, 64)` verified with `crypto.timingSafeEqual`.
- **Anti-enumeration:** Unknown emails run `dummyPasswordCheck(password)` and return the identical generic message `"Invalid email or password."` (`HTTP 401`).
- **Brute-force protection:** IP sliding-window rate limit (`10/min`) + per-`ip:email` lockout after `5` consecutive failures for `15` minutes (`HTTP 429` + `Retry-After`).
- **Session tokens:** Base64url JSON payload signed with HMAC-SHA256 (`SESSION_SECRET`), verified via `timingSafeEqual`. Expiration: `8` hours.
- **Cookie flags:** `HttpOnly`, `SameSite=Lax`, `Path=/`, `Secure` on HTTPS (`x-forwarded-proto === "https"` or `https:`).
- **Logout:** Explicitly expires the cookie (`maxAge: 0`) with same-origin CSRF verification.
- **Server-side initial check:** `/admin/page.tsx` inspects cookies server-side so unauthenticated visitors never trigger a spurious `401` fetch on load.
- **MFA (TOTP/Passkeys):** **PLANNED** (recommended when migrating auth to Supabase Auth before production).
- **Password reset flow:** **NOT IMPLEMENTED** in MVP (bootstrap/rotation via env vars or Supabase Auth in production).
