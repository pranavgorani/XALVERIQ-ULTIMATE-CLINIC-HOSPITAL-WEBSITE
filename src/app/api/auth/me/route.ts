import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest, ROLE_PERMISSIONS } from "@/lib/security";

export async function GET(req: NextRequest) {
  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ authenticated: false, user: null }, { status: 401 });
  }
  return NextResponse.json({
    authenticated: true,
    user: {
      id: session.userId,
      email: session.email,
      fullName: session.fullName,
      role: session.role,
      permissions: Array.from(ROLE_PERMISSIONS[session.role] ?? []),
    },
  });
}
