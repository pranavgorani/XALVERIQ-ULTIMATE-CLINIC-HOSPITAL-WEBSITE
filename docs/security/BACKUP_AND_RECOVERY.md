# Backup and Recovery

## Current Status
- **Code & Assets:** Backed by GitHub repository (`main` branch, immutable commit history — never force pushed).
- **Local Data Store (`data/xalveriq-db.json`):** Development only; excluded from Git.
- **Production Database Backups:** **PLANNED** — Enable automated daily backups and Point-in-Time Recovery (PITR) once Supabase/PostgreSQL is attached in production.

## Recovery Targets (Recommended for Production)
- **RPO:** <= 24 hours (daily automated snapshots) or <= 5 minutes with PITR
- **RTO:** <= 30 minutes (Vercel instant rollback + Supabase snapshot restore)

## Restore Drill Checklist
1. Restore latest snapshot into a **staging** Supabase project.
2. Verify row counts and RLS policies on `appointments`, `doctors`, `departments`, and `audit_logs`.
3. Re-test login, RBAC, and public catalogue read flows before promoting.
