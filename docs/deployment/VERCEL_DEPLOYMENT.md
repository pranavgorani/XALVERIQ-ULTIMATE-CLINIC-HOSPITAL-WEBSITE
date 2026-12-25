# Vercel Deployment Guide

- **Connected Project:** `xalveriq-ultimate-clinic-hospital-website` (`prj_vom0w9houz6jH4wIp516AWF316cf`)
- **Production URL:** https://xalveriq-ultimate-clinic-hospital-w.vercel.app
- **Production Branch:** `main` (auto-deploys on push)
- **Framework Preset:** Next.js (auto-detected — no `vercel.json` needed)
- **Build Command:** `npm run build`
- **Install Command:** `npm install`

## Post-Deploy Verification
1. Confirm deployment reaches `READY` with `aliasError: null`.
2. Verify HTTP `200` on `/`, `/about`, `/departments`, `/doctors`, `/facilities`, `/pharmacy`, `/appointments`, `/contact`, `/privacy`, `/admin`, `/sitemap.xml`, `/robots.txt`.
3. Verify security headers (`CSP`, `HSTS`, `XFO`, `XCTO`, `COOP`, `CORP`, `X-Request-Id`).
4. Verify live Care AI safety refusals and `401` on unauthenticated `/api/admin/overview`.
