# Security Headers

Configured globally in [`next.config.ts`](../../next.config.ts) and augmented by [`src/middleware.ts`](../../src/middleware.ts):

| Header | Configured Value | Purpose |
| --- | --- | --- |
| `Content-Security-Policy` | `default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob: https:; connect-src 'self' https:; frame-src 'self' https://www.google.com https://maps.google.com https://www.openstreetmap.org; object-src 'none'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'` | XSS, clickjacking, object-embed, and form hijacking mitigation |
| `X-Content-Type-Options` | `nosniff` | Prevents MIME sniffing |
| `X-Frame-Options` | `DENY` | Legacy clickjacking protection |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Limits referrer leakage |
| `Cross-Origin-Opener-Policy` | `same-origin` | Browsing context isolation |
| `Cross-Origin-Resource-Policy` | `same-origin` | Prevents cross-origin resource embedding |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=(self), payment=()` | Restricts sensitive browser APIs |
| `Strict-Transport-Security` | `max-age=63072000; includeSubDomains; preload` | Forces HTTPS on supported browsers |
| `X-Request-Id` | Per-request UUID (middleware) | Correlates API/security logs |
| `Cache-Control` (admin/auth) | `no-store, no-cache, must-revalidate, private` | Prevents caching private responses |
