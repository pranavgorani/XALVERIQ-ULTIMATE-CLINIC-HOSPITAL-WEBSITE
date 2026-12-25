# Production Checklist

- [ ] Strong `SESSION_SECRET`, `ADMIN_BOOTSTRAP_EMAIL`, `ADMIN_BOOTSTRAP_PASSWORD`, and `NEXT_PUBLIC_DEMO_MODE=false` configured in Vercel
- [ ] Supabase PostgreSQL provisioned via `supabase/schema.sql` with RLS verified
- [ ] Distributed rate limiter (Upstash Redis / Vercel KV) enabled for multi-region traffic
- [ ] Confirmed Maharashtra street address, active WhatsApp Business number, and approved email configured in Admin Settings
- [ ] Verified doctor qualifications, MSPC registrations, Form 20/21 drug licences, and approved PTR/PTC prices populated
- [ ] Privacy policy & DPDP Act compliance reviewed by legal counsel
- [ ] All tests pass (`typecheck`, `build`, `e2e.spec.ts`, `i18n.spec.ts`, `tests/security/security.spec.ts`)
- [ ] Rollback candidate deployment verified in Vercel dashboard
