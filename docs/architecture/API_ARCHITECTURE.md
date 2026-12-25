# API Architecture

| Endpoint | Methods | Auth | Rate Limit | Body Limit | Purpose |
| --- | --- | --- | --- | --- | --- |
| `/api/public/data` | `GET` | Public | Default | N/A | Non-PII published site data |
| `/api/appointments` | `POST` | Public | 10 / min / IP | `32 KB` | Create `pending_review` appointment + idempotency guard |
| `/api/appointments/lookup` | `POST` | Public (`ref` + phone last 4) | 15 / min / IP | Default | Status check, reschedule, or cancel without PII in URL |
| `/api/enquiries` | `POST` | Public | 10 / min / IP | `16 KB` | Contact enquiry with honeypot & duplicate guard |
| `/api/ai-chat` | `POST` | Public | 20 / min / IP | `16 KB` | Care AI with prompt-injection & medical guardrails |
| `/api/auth/login` | `POST` | Public | 10 / min / IP + 5-fail lockout | `4 KB` | Signed `HttpOnly` session cookie |
| `/api/auth/logout` | `POST` | Session/Same-Origin | Default | N/A | Clear session cookie |
| `/api/auth/me` | `GET` | Session | Default | N/A | Return active session user & permission list |
| `/api/admin/overview` | `GET` | RBAC | Default | N/A | Role-scoped dashboard datasets |
| `/api/admin/appointments/[id]` | `PATCH`, `DELETE` | RBAC (`appointments` / admin) | Default | Default | Update status/notes or delete |
| `/api/admin/doctors` | `POST`, `DELETE` | RBAC (`doctors`) | Default | `64 KB` | Upsert/delete doctor with safe asset path validation |
| `/api/admin/departments` | `POST` | RBAC (`departments`) | Default | Default | Upsert department |
| `/api/admin/medicines` | `POST`, `DELETE` | RBAC (`pharmacy`) | Default | Default | Upsert/delete medicine & update review timestamp |
| `/api/admin/rates` | `POST` | RBAC (`rates`) | Default | Default | Create versioned service rate (auto-supersede) |
| `/api/admin/faqs` | `POST`, `DELETE` | RBAC (`faqs`) | Default | Default | Upsert/delete approved FAQ |
| `/api/admin/settings` | `PATCH` | RBAC (`settings`) | Default | Default | Update hospital details & pharmacy disclosures |
