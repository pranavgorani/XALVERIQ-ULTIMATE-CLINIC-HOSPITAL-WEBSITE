# API Testing

Covered automatically by `tests/e2e.spec.ts` and `tests/security/security.spec.ts`:
- `POST /api/appointments` — rejects invalid fields (`400`), oversized bodies (`413`), creates `pending_review` record (`201`), blocks duplicates (`409`).
- `POST /api/appointments/lookup` — returns status for matching `referenceNumber` + `phoneLast4` (`200`), rejects invalid/SQLi strings (`404`/`400`).
- `POST /api/ai-chat` — handles approved dept query (`200`), medical refusal (`200` `medical_refusal`), emergency (`200` `emergency` with `108`), and prompt injection (`200` `security_refusal`).
- `POST /api/auth/login` — invalid creds (`401` generic message), repeated failures (`429` lockout), valid creds (`200` `HttpOnly` cookie).
- `GET /api/admin/overview` — unauth (`401`), valid role (`200` scoped data).
- `POST/PATCH /api/admin/*` — unauthorized role (`403`).
