# OWASP Top 10 Mapping

| Category | Control Status | Implementation |
| --- | --- | --- |
| A01 Broken Access Control | **IMPLEMENTED** | Server-side 6-role RBAC (`hasPermission`), deny-by-default on `/api/admin/*`, `401`/`403` regression tests |
| A02 Cryptographic Failures | **IMPLEMENTED** | `scryptSync` password hashing, HMAC-SHA256 cookies, HSTS, zero plaintext secrets |
| A03 Injection | **IMPLEMENTED** | Zod schemas, plain-text angle-bracket stripping, no raw SQL string interpolation, safe asset regex |
| A04 Insecure Design | **IMPLEMENTED** | Pending-review appointments (no fake auto-confirm), no medical records in MVP, AI non-diagnostic guardrail |
| A05 Security Misconfiguration | **IMPLEMENTED** | CSP, `XFO: DENY`, `XCTO: nosniff`, `COOP`, `CORP`, `Permissions-Policy`, `poweredByHeader: false` |
| A06 Vulnerable Components | **MITIGATED / PLANNED** | Upgraded `next` `15.3.2 → 15.5.31`; documented remaining major-version advisories (`zod`, `sharp`, `postcss`) |
| A07 Identification & Auth | **IMPLEMENTED** | Generic error messages, dummy-hash anti-enumeration, 5-attempt lockout, 8h session expiry. MFA **PLANNED** |
| A08 Integrity Failures | **IMPLEMENTED** | Lockfile committed (`package-lock.json`), same-origin CSRF checks, versioned rate approvals |
| A09 Logging & Monitoring | **IMPLEMENTED** | Structured JSON redacted security logger (`src/lib/logger.ts`), `X-Request-Id`, audit trail |
| A10 SSRF | **IMPLEMENTED** | No arbitrary user-URL fetching exists; AI endpoint URL is hardcoded to `generativelanguage.googleapis.com` |
