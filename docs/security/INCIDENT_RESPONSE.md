# Incident Response Plan

## Severity Levels
- **SEV-1 (P0):** Exposed credentials, unauthorized admin access, suspected data exposure, or production outage.
- **SEV-2 (P1):** Broken RBAC check, repeated brute-force lockout spikes, or Care AI guardrail bypass.
- **SEV-3 (P2):** Elevated `429`/`413` traffic or non-critical vulnerability advisory.

## Response Steps
1. **Contain:** Rotate compromised secrets in Vercel (`SESSION_SECRET`, `GEMINI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, admin passwords) and roll back Vercel deployment if caused by a release.
2. **Preserve Evidence:** Export relevant `audit_logs` and Vercel runtime logs (keep redacted — do not post PII publicly).
3. **Investigate:** Identify root cause via `X-Request-Id`, commit SHA, and affected routes.
4. **Remediate:** Patch, add regression test under `tests/security/`, rebuild, verify on preview, deploy.
5. **Communicate & Review:** Notify stakeholders/affected parties per applicable Indian DPDP requirements and update `CHANGELOG.md`.
