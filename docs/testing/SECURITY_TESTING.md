# Security Testing Guide

Run the automated security regression suite locally or against an authorized staging URL:

```bash
npx playwright test tests/security/security.spec.ts
```

## Coverage in `tests/security/security.spec.ts`
- Security headers (`CSP`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `COOP`, `CORP`, `X-Request-Id`, `Cache-Control: no-store`).
- Unauthenticated access rejection (`401`) on `/api/admin/*`.
- Forged/tampered session cookie rejection (`401`).
- Cross-role RBAC enforcement (`403` for `receptionist` attempting doctor, department, medicine, rate, and settings writes).
- Oversized JSON payload rejection (`413 Payload Too Large` on `> 32 KB` appointment payload).
- AI prompt-injection & secret-extraction resistance (`security_refusal`, no key echoed).
- AI medical diagnosis refusal & emergency escalation (`108`).
- SQLi/XSS input sanitization.
- Progressive login account lockout (`429` after 5 consecutive failures).
- Client bundle static scan confirming zero secrets in `.next/static`.

> **Safety Rule:** Never run destructive, DoS, or lockout tests against production traffic.
