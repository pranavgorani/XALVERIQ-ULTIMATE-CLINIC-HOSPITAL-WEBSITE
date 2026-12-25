import crypto from "crypto";
import type { NextRequest } from "next/server";
import type { SessionPayload, UserRole } from "./types";

const SESSION_COOKIE_NAME = "xalveriq_session";

function getSessionSecret(): string {
  const configured = process.env.SESSION_SECRET;
  if (configured && configured.length >= 16) {
    return configured;
  }
  // Ephemeral deterministic dev fallback scoped to runtime process so secrets are never hardcoded in client bundles.
  const globalKey = "__xalveriq_dev_secret__";
  const g = globalThis as unknown as Record<string, string | undefined>;
  if (!g[globalKey]) {
    g[globalKey] =
      process.env.NODE_ENV === "production"
        ? crypto.randomBytes(32).toString("hex")
        : crypto
            .createHash("sha256")
            .update(`xalveriq-local-dev-${process.cwd()}`)
            .digest("hex");
  }
  return g[globalKey]!;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

export function signSessionToken(payload: SessionPayload): string {
  const data = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(data)
    .digest("base64url");
  return `${data}.${sig}`;
}

export function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  if (!data || !sig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(data)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(data, "base64url").toString("utf8")
    ) as SessionPayload;
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    if (!parsed.userId || !parsed.role || !parsed.email) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function getSessionCookieName(): string {
  return SESSION_COOKIE_NAME;
}

export function getSessionFromRequest(req: NextRequest): SessionPayload | null {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

// Role permission matrix enforced strictly on the server
export const ROLE_PERMISSIONS: Record<UserRole, Set<string>> = {
  super_admin: new Set([
    "overview",
    "appointments",
    "enquiries",
    "doctors",
    "departments",
    "facilities",
    "pharmacy",
    "rates",
    "faqs",
    "settings",
    "audit",
  ]),
  hospital_admin: new Set([
    "overview",
    "appointments",
    "enquiries",
    "doctors",
    "departments",
    "facilities",
    "pharmacy",
    "rates",
    "faqs",
    "settings",
    "audit",
  ]),
  receptionist: new Set(["overview", "appointments", "enquiries"]),
  content_editor: new Set(["overview", "departments", "facilities", "faqs", "doctors"]),
  department_manager: new Set(["overview", "departments", "doctors", "facilities"]),
  rate_approver: new Set(["overview", "rates", "pharmacy", "audit"]),
};

export function hasPermission(role: UserRole, resource: string): boolean {
  return ROLE_PERMISSIONS[role]?.has(resource) ?? false;
}

// Sliding-window in-memory rate limiter (documented: use Upstash Redis / Vercel KV for multi-region prod)
const rateBuckets = new Map<string, number[]>();

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const existing = rateBuckets.get(key) ?? [];
  const valid = existing.filter((t) => now - t < windowMs);
  if (valid.length >= maxRequests) {
    rateBuckets.set(key, valid);
    return { allowed: false, remaining: 0 };
  }
  valid.push(now);
  rateBuckets.set(key, valid);
  if (rateBuckets.size > 5000) {
    const oldest = rateBuckets.keys().next().value;
    if (oldest) rateBuckets.delete(oldest);
  }
  return { allowed: true, remaining: maxRequests - valid.length };
}

export function getClientIp(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]?.trim() || "unknown";
  return req.headers.get("x-real-ip") || "local";
}

// Strict same-origin check to defend mutating routes from CSRF
export function isSameOriginRequest(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true; // Non-browser curl/server clients without Origin header
  const host = req.headers.get("host");
  if (!host) return false;
  try {
    const originHost = new URL(origin).host;
    return originHost === host;
  } catch {
    return false;
  }
}

export function makeIdempotencyHash(parts: string[]): string {
  return crypto
    .createHash("sha256")
    .update(parts.map((p) => p.trim().toLowerCase()).join("|"))
    .digest("hex")
    .slice(0, 24);
}

export function makeReferenceNumber(prefix: string): string {
  const year = new Date().getFullYear();
  const code = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `${prefix}-${year}-${code}`;
}

export function sanitizePlainText(input: string): string {
  return input.replace(/[<>]/g, "").trim();
}
