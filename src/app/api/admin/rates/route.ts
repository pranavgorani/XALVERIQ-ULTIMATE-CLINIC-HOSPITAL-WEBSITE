import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { appendAuditLog, mutateDb } from "@/lib/db";
import {
  getSessionFromRequest,
  hasPermission,
  isSameOriginRequest,
  sanitizePlainText,
} from "@/lib/security";
import { rateUpsertSchema } from "@/lib/validators";

export async function POST(req: NextRequest) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const session = getSessionFromRequest(req);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasPermission(session.role, "rates")) {
    return NextResponse.json({ error: "Forbidden for your role." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = rateUpsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed." }, { status: 400 });
  }

  const data = parsed.data;
  const created = await mutateDb((db) => {
    const existingSame = db.serviceRates.filter(
      (r) => r.serviceName.toLowerCase() === data.serviceName.toLowerCase()
    );
    const nextVersion = existingSame.reduce((m, r) => Math.max(m, r.versionNumber), 0) + 1;

    if (data.status === "approved") {
      for (const prev of existingSame) {
        if (prev.status === "approved") prev.status = "superseded";
      }
    }

    const record = {
      id: `rate-${crypto.randomUUID().slice(0, 8)}`,
      serviceName: sanitizePlainText(data.serviceName),
      departmentSlug: sanitizePlainText(data.departmentSlug),
      versionNumber: nextVersion,
      amountInr: data.amountInr,
      unitBasis: sanitizePlainText(data.unitBasis),
      status: data.status,
      effectiveFrom: data.effectiveFrom,
      approvedBy: data.status === "approved" ? session.fullName : "Pending Approval",
      updatedAt: new Date().toISOString(),
    };
    db.serviceRates.unshift(record);
    appendAuditLog(db, {
      actorEmail: session.email,
      actorRole: session.role,
      action: "RATE_VERSION_CREATED",
      entityType: "service_rate",
      entityId: record.id,
      summary: `Rate v${record.versionNumber} for ${record.serviceName} (₹${record.amountInr}, ${record.status}).`,
    });
    return record;
  });

  return NextResponse.json({ rate: created }, { status: 201 });
}
