# Secrets Management

- Never commit `.env`, `.env.local`, `.env.production`, private keys, or certificates (blocked by `.gitignore`).
- Only variable names and safe placeholders belong in `.env.example`.
- All sensitive keys (`SESSION_SECRET`, `GEMINI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_BOOTSTRAP_PASSWORD`) must never carry the `NEXT_PUBLIC_` prefix.
- Generate production `SESSION_SECRET` with:
  ```bash
  node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
  ```
- Rotate `SESSION_SECRET` and `ADMIN_BOOTSTRAP_PASSWORD` immediately if exposure is suspected.
- Automated verification scans `.next/static/chunks/*.js` during release QA for accidental secret inclusion.
