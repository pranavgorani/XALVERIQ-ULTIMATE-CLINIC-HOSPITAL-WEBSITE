import { NextResponse, type NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const requestId = crypto.randomUUID();
  const response = NextResponse.next();

  // Correlation header for audit/security troubleshooting
  response.headers.set("X-Request-Id", requestId);

  const path = req.nextUrl.pathname;

  // Never cache sensitive auth, admin, or private API responses
  if (path.startsWith("/api/admin") || path.startsWith("/api/auth") || path.startsWith("/admin")) {
    response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
    response.headers.set("Pragma", "no-cache");
  }

  // Restrict unexpected HTTP methods on API routes
  if (path.startsWith("/api/")) {
    const allowed = new Set(["GET", "POST", "PATCH", "DELETE", "OPTIONS", "HEAD"]);
    if (!allowed.has(req.method)) {
      return NextResponse.json(
        { error: "Method not allowed." },
        { status: 405, headers: { "X-Request-Id": requestId } }
      );
    }
  }

  return response;
}

export const config = {
  matcher: ["/api/:path*", "/admin/:path*"],
};
