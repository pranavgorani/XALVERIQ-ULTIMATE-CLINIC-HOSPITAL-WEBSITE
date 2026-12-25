# Data Flow

```mermaid
sequenceDiagram
    participant P as Patient Browser
    participant M as Edge Middleware
    participant A as API Route Handler
    participant S as Security & Zod
    participant D as Data Store
    participant R as Reception Admin

    P->>M: POST /api/appointments
    M->>A: Attach X-Request-Id
    A->>S: Origin + Rate Limit + 32KB Limit + Zod + Honeypot
    S->>D: Check 24h Idempotency Hash
    D-->>P: 201 Reference XVQ-YYYY-XXXXXX (pending_review)
    R->>A: POST /api/auth/login (scrypt + lockout)
    A-->>R: HttpOnly HMAC Session Cookie
    R->>A: PATCH /api/admin/appointments/[id]
    A->>D: Update Status + Append Audit Log
```

- **Patient PII protection:** Status lookups use `POST` body verification (`referenceNumber` + `phoneLast4`) instead of query parameters so patient details never appear in URLs, browser history, or analytics logs.
