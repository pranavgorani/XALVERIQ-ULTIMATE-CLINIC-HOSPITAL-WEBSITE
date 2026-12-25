# Logging Standards

All security-relevant logs flow through [`src/lib/logger.ts`](../../src/lib/logger.ts).

## Rules
- Emit structured JSON containing `ts`, `source`, `event`, `level`, `route`, `actorRole`, `ip`, and sanitized `detail`.
- **Automatically redacted keys:** `password`, `passwordHash`, `token`, `cookie`, `set-cookie`, `authorization`, `secret`, `apiKey`, `api_key`, `phone`, `email`, `patientName`, `reasonNonSensitive`, `message`.
- Never log raw request bodies or unredacted query strings on appointment/contact endpoints.
- Ordinary visitors never have access to runtime or audit logs (`/api/admin/overview` requires RBAC `audit` permission).
