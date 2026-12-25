# Environment Variables Reference

Configure these in `.env.local` (development) or **Vercel → Project Settings → Environment Variables** (production). Never commit real values.

| Variable | Scope | Required in Prod | Description |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public (browser) | YES | Canonical HTTPS URL for metadata, sitemap & robots |
| `NEXT_PUBLIC_DEMO_MODE` | Public (browser) | YES (`false`) | Hides local preview account hints on `/admin` |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Public (browser) | Optional | Active WhatsApp digits without `+` |
| `NEXT_PUBLIC_HOSPITAL_PHONE` | Public (browser) | Optional | Verified hospital display phone |
| `NEXT_PUBLIC_HOSPITAL_EMAIL` | Public (browser) | Optional | Verified contact email (hidden when empty) |
| `SESSION_SECRET` | Private (server) | **YES** | 32+ random bytes for HMAC session signing |
| `ADMIN_BOOTSTRAP_EMAIL` | Private (server) | **YES** | Initial Super Admin email |
| `ADMIN_BOOTSTRAP_PASSWORD` | Private (server) | **YES** | Strong unique initial Super Admin password |
| `GEMINI_API_KEY` | Private (server) | Optional | Enables live Care AI; unset uses Guided Mode |
| `NEXT_PUBLIC_SUPABASE_URL` | Public (browser) | When using Supabase | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public (browser) | When using Supabase | Supabase publishable anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Private (server) | When using Supabase | Server-only service role key (bypasses RLS) |
