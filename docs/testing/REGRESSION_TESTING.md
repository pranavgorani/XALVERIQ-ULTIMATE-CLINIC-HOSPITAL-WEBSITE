# Regression Testing

Every release runs:
1. `npm run typecheck`
2. `npm run build`
3. `tests/e2e.spec.ts` (homepage, EN/HI/MR persistence, departments, doctors, unique portraits, Maharashtra contacts, hidden email, pharmacy search/QR, appointments, Care AI, RBAC)
4. `tests/i18n.spec.ts` (`333` key parity + zero visible `DEMO` / `डेमो`)
5. `tests/visual.spec.ts` (10 viewports `320px`–`1920px` zero horizontal overflow + FPS sample)
6. `tests/security/security.spec.ts` (headers, auth, forged cookies, RBAC, `413` payload cap, prompt injection, lockout)
