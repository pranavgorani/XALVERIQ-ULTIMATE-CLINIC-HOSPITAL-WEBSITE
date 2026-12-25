# Rollback Guide

## Vercel Instant Rollback (Zero Rebuild)
1. Open Vercel Project → **Deployments**.
2. Locate the last known healthy `READY` deployment marked as a rollback candidate.
3. Click **⋮ → Instant Rollback** to point the production alias back immediately.

## Git Revert Rollback
```bash
git revert <bad-commit-sha>
git push origin main
```
Never use `git push --force` on `main`.

## Database Rollback
If a schema migration fails in staging/production Supabase, restore the pre-migration snapshot via Supabase Dashboard → Backups before redeploying application code.
