# Security Overview

The XALVERIQ Clinic & Hospital platform implements defense-in-depth tailored to a public healthcare discovery and appointment-enquiry application:
- **Zero medical records stored** in MVP (strict data minimization).
- **Server-side enforcement** for authentication, RBAC, input validation, rate limits, and audit trails.
- **No client-side secrets** verified via automated `.next/static` scans.
- **AI safety guardrails** enforced before any external LLM invocation.

## Current Risk Posture (`npm audit --omit=dev`)
| Package | Severity | Advisory | Status / Mitigation |
| --- | --- | --- | --- |
| `zod` (`3.24.x`) | High | `GHSA-mrhx-c7xc-m3w5` (oversized collection DoS) | Mitigated by strict `readJsonWithLimit` byte caps + Zod array `.max()` caps; major bump to Zod v4 **PLANNED** |
| `sharp` (`0.34.5`) | High | libvips/libheif/librsvg advisories | No untrusted user image uploads in MVP; bump to `>=0.35.5` **PLANNED** |
| `postcss` (via `next@15.5.31`) | High / Moderate | CSS stringify/sourceMappingURL | Build-time tooling only; resolved in Next.js 16 major bump **PLANNED** |
