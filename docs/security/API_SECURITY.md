# API Security

- **Request size caps:** `readJsonWithLimit(req, maxBytes)` rejects oversized payloads with `HTTP 413` (`4 KB` login, `16 KB` enquiries/AI, `32 KB` appointments, `64 KB` admin doctor writes).
- **Schema validation:** Zod schemas validate every field type, regex, length, and array max size.
- **CSRF defense:** `isSameOriginRequest(req)` rejects cross-origin browser mutations with `HTTP 403`.
- **Method allowlist:** `src/middleware.ts` blocks unexpected HTTP verbs with `HTTP 405`.
- **Idempotency & anti-spam:** SHA-256 deduplication prevents duplicate appointment/enquiry floods; hidden honeypot field rejects naive bots.
- **Safe asset & redirect paths:** `isSafeLocalAssetPath()` prevents path traversal (`..`, `\`, null bytes) and external protocol injection.
- **Safe error handling:** Never returns stack traces, raw env values, or internal file paths.
- **CORS:** Same-origin by default (no wildcard `Access-Control-Allow-Origin: *`).
