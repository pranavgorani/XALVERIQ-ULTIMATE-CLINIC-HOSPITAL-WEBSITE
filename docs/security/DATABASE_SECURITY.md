# Database Security

## Supabase / PostgreSQL Schema (`supabase/schema.sql`)
- Row Level Security (`ENABLE ROW LEVEL SECURITY`) declared on all 12 tables.
- Public `SELECT` policies expose **only** published, non-PII tables (`branches`, `hospital_settings`, `departments`, `doctors`, `facilities`, `pharmacy_medicines`, approved `faqs`, approved `service_rate_versions`).
- Sensitive tables (`admin_users`, `appointments`, `enquiries`, `audit_logs`) have **no public policies** — accessible strictly by server-side `service_role` credentials.
- `SUPABASE_SERVICE_ROLE_KEY` must never carry a `NEXT_PUBLIC_` prefix.

## Local JSON Store Limitation
- Current local runtime uses `data/xalveriq-db.json` (gitignored). Native RLS does not apply to flat files; equivalent server-side authorization is enforced in every API route.
- **Migration & Rollback:** Execute `supabase/schema.sql` inside a staging Supabase project first before pointing production traffic at it.
