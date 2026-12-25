# Changelog

All notable changes to this repository are documented here.

## [Unreleased] — Security Hardening & Complete Documentation
- Added Next.js Edge middleware (`src/middleware.ts`) with `X-Request-Id`, method allowlist, and `no-store` cache headers on `/admin`, `/api/admin/*`, and `/api/auth/*`.
- Added progressive account lockout (5 failures → 15 min lock) and dummy-hash timing equalization on `/api/auth/login` (anti-enumeration).
- Added strict request payload byte limits (`readJsonWithLimit`), array length caps in Zod validators (`GHSA-mrhx-c7xc-m3w5` mitigation), and safe local asset-path validation.
- Added prompt-injection blocking and secret-output redaction in `XALVERIQ Care AI`.
- Added centralized PII/secret-redacting logger (`src/lib/logger.ts`).
- Eliminated spurious initial `401` check on `/admin` via server-side cookie check.
- Hardened CSP (`object-src 'none'`), `COOP`, and `CORP` headers.
- Added `tests/security/security.spec.ts` and complete `docs/` Markdown suite + Mermaid README.

## [1.3.0] — `a590181`
- Generated and assigned 6 unique optimized WebP Indian doctor portraits under `public/images/doctors/`.
- Added automated duplicate-image verification test.

## [1.2.0] — `1fa406c`
- Completed full `EN` / `HI` / `MR` localization (`333` keys with parity test) using `Noto Sans Devanagari` + `Mukta`.
- Removed all public-facing `DEMO` / `डेमो` labels.

## [1.1.0] — `31037a0`
- Customized site for Maharashtra, India; updated phone/WhatsApp (`+91 98765 43210`), removed Lucknow/UP data, and hid unconfigured email row.

## [1.0.0] — `95b1ab2`
- Initial complete XALVERIQ Clinic & Hospital build deployed to Vercel.
