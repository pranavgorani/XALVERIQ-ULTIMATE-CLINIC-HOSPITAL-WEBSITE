import { NextRequest, NextResponse } from "next/server";
import { appendAuditLog, mutateDb } from "@/lib/db";
import {
  checkRateLimit,
  getClientIp,
  getSessionCookieName,
  isSameOriginRequest,
  signSessionToken,
  verifyPassword,
} from "@/lib/security";
import { loginSchema } from "@/lib/validators";

export async function POST(req: NextRequest) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const ip = getClientIp(req);
  if (!checkRateLimit(`login:${ip}`, 8, 60_000).allowed) {
    return NextResponse.json(
      { error: "Too many sign-in attempts. Please wait a minute and retry." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter valid email and password." }, { status: 400 });
  }

  const { email, password } = parsed.data;

  const user = await mutateDb((db) => {
    const found = db.adminUsers.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.isActive
    );
    if (!found || !verifyPassword(password, found.passwordHash)) {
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
    return NextResponse.json(
      { error: "Invalid credentials. Check your email and password." },
      { status: 401 }
    );
  }

  const token = signSessionToken({
    userId: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    exp: Date.now() + 8 * 60 * 60 * 1000, // 8 hours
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
