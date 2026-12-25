export type SecurityEventLevel = "info" | "warn" | "error";

export interface SecurityEvent {
  event: string;
  level: SecurityEventLevel;
  requestId?: string;
  route?: string;
  method?: string;
  status?: number;
  actorRole?: string;
  ip?: string;
  detail?: Record<string, unknown>;
}

const REDACTED_KEYS = new Set([
  "password",
  "passwordhash",
  "token",
  "cookie",
  "set-cookie",
  "authorization",
  "secret",
  "apikey",
  "api_key",
  "phone",
  "email",
  "patientname",
  "reasonnonsensitive",
  "message",
]);

function redactObject(obj: Record<string, unknown> | undefined): Record<string, unknown> | undefined {
  if (!obj) return undefined;
  const clean: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (REDACTED_KEYS.has(k.toLowerCase())) {
      clean[k] = "[REDACTED]";
    } else if (v && typeof v === "object" && !Array.isArray(v)) {
      clean[k] = redactObject(v as Record<string, unknown>);
    } else if (typeof v === "string" && v.length > 200) {
      clean[k] = `${v.slice(0, 200)}…`;
    } else {
      clean[k] = v;
    }
  }
  return clean;
}

/**
 * Structured JSON security logger that redacts credentials, tokens, and PII.
 * Never logs raw passwords, API keys, session cookies, or patient notes.
 */
export function logSecurityEvent(evt: SecurityEvent): void {
  const payload = {
    ts: new Date().toISOString(),
    source: "xalveriq-security",
    ...evt,
    detail: redactObject(evt.detail),
  };
  const line = JSON.stringify(payload);
  if (evt.level === "error") {
    console.error(line);
  } else if (evt.level === "warn") {
    console.warn(line);
  } else {
    console.info(line);
  }
}
