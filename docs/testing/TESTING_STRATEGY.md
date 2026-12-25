# Testing Strategy

Quality is verified across five layers using synthetic data only:
1. **Static Typing:** `npm run typecheck` (`tsc --noEmit`).
2. **Production Build:** `npm run build` (Next.js App Router + webpack optimization).
3. **E2E & Visual Regression (`tests/e2e.spec.ts`, `tests/visual.spec.ts`):** Core routes, 10 responsive breakpoints (`320px`–`1920px`), unique doctor portraits (`6/6`), appointment & pharmacy workflows, FPS measurement.
4. **Localization Parity (`tests/i18n.spec.ts`):** Exact key parity across `en.json`, `hi.json`, `mr.json` (`333` keys) and zero visible `DEMO` / `डेमो` labels.
5. **Security Regression (`tests/security/security.spec.ts`):** Auth, RBAC, forged cookies, oversized payloads (`413`), AI prompt injection, XSS/SQLi safety, account lockout, and security headers.
