import { NextRequest, NextResponse } from "next/server";
import { appendAuditLog, mutateDb } from "@/lib/db";
import { logSecurityEvent } from "@/lib/logger";
import {
  checkRateLimit,
  clearLoginFailures,
  dummyPasswordCheck,
  getClientIp,
  getLoginLockStatus,
  getSessionCookieName,
  isSameOriginRequest,
  readJsonWithLimit,
  recordLoginFailure,
  signSessionToken,
  verifyPassword,
} from "@/lib/security";
import { loginSchema } from "@/lib/validators";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  if (!isSameOriginRequest(req)) {
    logSecurityEvent({ event: "csrf_origin_blocked", level: "warn", route: "/api/auth/login", ip });
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  if (!checkRateLimit(`login:${ip}`, 10, 60_000).allowed) {
    logSecurityEvent({ event: "login_rate_limited", level: "warn", route: "/api/auth/login", ip });
    return NextResponse.json(
      { error: "Too many sign-in attempts. Please wait and retry." },
      { status: 429 }
    );
  }

  const parsedBody = await readJsonWithLimit(req, 4096);
  if (!parsedBody.ok) return parsedBody.response;

  const parsed = loginSchema.safeParse(parsedBody.data);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 400 });
  }

  const { email, password } = parsed.data;
  const lockKey = `${ip}:${email.toLowerCase()}`;
  const lock = getLoginLockStatus(lockKey);
  if (lock.locked) {
    logSecurityEvent({
      event: "login_locked_out",
      level: "warn",
      route: "/api/auth/login",
      ip,
      detail: { retryAfterSec: lock.retryAfterSec },
    });
    return NextResponse.json(
      { error: "Account temporarily locked due to repeated failed attempts. Try again later." },
      { status: 429, headers: { "Retry-After": String(lock.retryAfterSec) } }
    );
  }

  const user = await mutateDb((db) => {
    const found = db.adminUsers.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.isActive
    );
    if (!found) {
      dummyPasswordCheck(password); // Equalize timing to prevent account enumeration
      return null;
    }
    if (!verifyPassword(password, found.passwordHash)) {
      return null;
    }
    found.lastLoginAt = new Date().toISOString();
    appendAuditLog(db, {
      actorEmail: found.email,
      actorRole: found.role,
      action: "ADMIN_LOGIN",
      entityType: "auth",
      entityId: found.id,
      summary: `Admin signed in (${found.role}).`,
    });
    return {
      id: found.id,
      email: found.email,
      fullName: found.fullName,
      role: found.role,
    };
  });

  if (!user) {
    const fail = recordLoginFailure(lockKey);
    logSecurityEvent({
      event: "login_failed",
      level: "warn",
      route: "/api/auth/login",
      ip,
      detail: { failures: fail.failures, locked: fail.locked },
    });
    return NextResponse.json(
      { error: "Invalid email or password." },
      { status: 401 }
    );
  }

  clearLoginFailures(lockKey);
  logSecurityEvent({
    event: "login_success",
    level: "info",
    route: "/api/auth/login",
    ip,
    actorRole: user.role,
  });

  const token = signSessionToken({
    userId: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    exp: Date.now() + 8 * 60 * 60 * 1000,
  });

  const isHttps =
    req.nextUrl.protocol === "https:" ||
    req.headers.get("x-forwarded-proto") === "https";
  const res = NextResponse.json({ user });
  res.cookies.set(getSessionCookieName(), token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: 8 * 60 * 60,
  });
  return res;
}
