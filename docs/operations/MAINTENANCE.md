# Maintenance Guide

- **Weekly:** Review pharmacy medicine availability list and update `stockLastReviewedAt` via Admin.
- **Monthly:** Run `npm audit --omit=dev`, apply safe patch updates, re-run `npm run typecheck`, `npm run build`, and Playwright suites.
- **Quarterly:** Review `audit_logs`, verify SSL/TLS & security headers, review privacy retention schedule, and purge resolved old enquiries per hospital policy.
- **Planned Dependency Upgrades:** Schedule controlled major upgrades for `zod` v4, `sharp >= 0.35.5`, and `next` 16.
