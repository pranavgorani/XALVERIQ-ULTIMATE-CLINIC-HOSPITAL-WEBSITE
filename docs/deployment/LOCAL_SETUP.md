# Local Setup Guide

## Prerequisites
- Node.js `>= 20` (tested on `v26.15.0`)
- `npm` (`11.x`)

## Steps
```bash
git clone https://github.com/pranavgorani/XALVERIQ-ULTIMATE-CLINIC-HOSPITAL-WEBSITE.git
cd XALVERIQ-ULTIMATE-CLINIC-HOSPITAL-WEBSITE
npm install
cp .env.example .env.local
npm run dev
```

Visit `http://localhost:3000`.

## Running Checks
```bash
npm run typecheck
npm run build
npm run test:e2e
npx playwright test tests/security/security.spec.ts
```

Note: Local JSON database (`data/xalveriq-db.json`) is generated automatically on first request and excluded from Git.
