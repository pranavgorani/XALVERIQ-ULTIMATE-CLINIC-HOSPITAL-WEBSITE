# Security Checklist

## Implemented & Verified
- [x] `scryptSync` + `timingSafeEqual` password hashing
- [x] Anti-enumeration dummy-hash timing equalization + generic `401` login message
- [x] 5-attempt progressive account lockout (`15 min`) + IP rate limiting
- [x] Signed `HttpOnly`, `SameSite=Lax`, HTTPS-`Secure` session cookies
- [x] Server-side 6-role RBAC matrix (deny-by-default)
- [x] Same-origin CSRF verification on mutating routes
- [x] `readJsonWithLimit` body byte caps (`4 KB`–`64 KB`) returning `413`
- [x] Zod array `.max()` caps mitigating `GHSA-mrhx-c7xc-m3w5`
- [x] Safe local asset-path regex validator (`isSafeLocalAssetPath`)
- [x] AI prompt-injection filter, medical refusal, emergency `108/112` escalation, and output secret redaction
- [x] CSP (`object-src 'none'`), HSTS, `XFO: DENY`, `XCTO: nosniff`, `COOP`, `CORP`, `Referrer-Policy`, `Permissions-Policy`
- [x] Centralized redacted JSON security logger (`src/lib/logger.ts`) + `X-Request-Id`
- [x] Zero secrets in `.next/static` client bundles

## Pending External Configuration (Before Real Patient Traffic)
- [ ] Configure strong `SESSION_SECRET`, `ADMIN_BOOTSTRAP_EMAIL`, `ADMIN_BOOTSTRAP_PASSWORD`, `NEXT_PUBLIC_DEMO_MODE=false` in Vercel
- [ ] Connect Supabase/PostgreSQL (`supabase/schema.sql`) and verify live RLS policies
- [ ] Enroll MFA for privileged admin accounts (Supabase Auth / IdP)
- [ ] Configure distributed rate limiting (Upstash Redis / Vercel KV) + optional Turnstile CAPTCHA
- [ ] Supply confirmed Maharashtra street address, active WhatsApp Business number, approved email, and verified doctor/licence records
- [ ] Upgrade `zod` v4, `sharp >= 0.35.5`, and `next` 16 in a planned major dependency release
