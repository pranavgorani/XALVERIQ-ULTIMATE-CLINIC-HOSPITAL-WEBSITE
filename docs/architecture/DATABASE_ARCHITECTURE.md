# Database Architecture

## Production Target Schema (`supabase/schema.sql`)
PostgreSQL schema with UUID primary keys, enums, GIN full-text medicine search index, and Row Level Security enabled across all 12 tables:
- `branches`, `hospital_settings`, `departments`, `doctors`, `facilities`, `pharmacy_medicines`, `service_rate_versions`, `faqs` (public read-only for published/approved rows)
- `admin_users`, `appointments`, `enquiries`, `audit_logs` (locked down to server `service_role` only)

## Current Runtime Store (`src/lib/db.ts`)
- Local development uses atomic temp-file-then-rename writes to `data/xalveriq-db.json` (gitignored).
- Serialized write queue (`writeQueue`) prevents concurrent write corruption.
- Read-only serverless fallback keeps in-memory state when no database env var is attached.
- **Data Minimization:** No patient electronic medical records, lab reports, or prescriptions are modeled or stored.
