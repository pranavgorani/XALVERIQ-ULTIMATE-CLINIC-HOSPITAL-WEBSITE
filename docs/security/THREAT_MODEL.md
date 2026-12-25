# Threat Model (STRIDE Summary)

| Threat | Target | Likelihood | Mitigation Implemented | Residual Risk |
| --- | --- | --- | --- | --- |
| **Spoofing** | Admin login (`/api/auth/login`) | Medium | `scryptSync` + `timingSafeEqual`, dummy hash timing check, 5-fail lockout, HMAC `HttpOnly` cookie | MFA **PLANNED** |
| **Tampering** | Appointments, doctors, rates | High | Same-origin CSRF check, strict Zod validation, server-side RBAC, audit logging | External DB immutability **PLANNED** |
| **Repudiation** | Admin mutations | Medium | `auditLogs` captures actor email, role, action, entity ID, timestamp | Export to SIEM **PLANNED** |
| **Info Disclosure** | Patient phones / secrets / prompts | High | `POST` lookup (no PII in URL), `logger.ts` redaction, `.next/static` secret scan, AI output sanitizer | Configure Vercel secrets properly |
| **Denial of Service** | Public forms, AI, oversized JSON | High | Rate limits per IP, `readJsonWithLimit` (`4 KB`–`64 KB`), Zod `.max()` caps | Edge WAF / Upstash Redis **PLANNED** |
| **Elevation of Privilege** | Receptionist → Doctor/Settings write | High | Server-side `hasPermission(role, resource)` matrix, deny-by-default | Add cross-branch tenant isolation when multi-branch goes live |
