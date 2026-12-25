# Monitoring

## Currently Implemented
- Per-request correlation IDs (`X-Request-Id`) attached by `src/middleware.ts`.
- Structured JSON security events (`src/lib/logger.ts`) emitted to stdout/stderr (captured by Vercel Runtime Logs).
- Admin audit trail (`auditLogs`) persisted per mutation.

## Tracked Security Events
- `csrf_origin_blocked`
- `login_rate_limited`
- `login_locked_out`
- `login_failed` / `login_success`
- `ai_rate_limited`
- `ai_prompt_injection_blocked`

## Planned Production Integrations
- External error monitoring (e.g., Sentry) — **PLANNED**
- Automated alerting on lockout spikes & 5xx errors — **PLANNED**
- Uptime health check probe — **PLANNED**
