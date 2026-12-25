import { NextRequest, NextResponse } from "next/server";
import { appendAuditLog, mutateDb } from "@/lib/db";
import {
  getSessionFromRequest,
  hasPermission,
  isSameOriginRequest,
  sanitizePlainText,
} from "@/lib/security";
import { settingsUpdateSchema } from "@/lib/validators";

export async function PATCH(req: NextRequest) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const session = getSessionFromRequest(req);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasPermission(session.role, "settings")) {
    return NextResponse.json({ error: "Forbidden for your role." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = settingsUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const updated = await mutateDb((db) => {
    db.settings = {
      ...db.settings,
      hospitalName: sanitizePlainText(data.hospitalName),
      tagline: sanitizePlainText(data.tagline),
      primaryPhone: sanitizePlainText(data.primaryPhone),
      emergencyPhone: sanitizePlainText(data.emergencyPhone),
      whatsappNumber: sanitizePlainText(data.whatsappNumber.replace(/\D/g, "")),
      email: sanitizePlainText(data.email || ""),
      address: sanitizePlainText(data.address),
      cityState: sanitizePlainText(data.cityState),
      openingHours: sanitizePlainText(data.openingHours),
      pharmacyLicenceNumber: sanitizePlainText(data.pharmacyLicenceNumber),
      pharmacyLicenceType: sanitizePlainText(data.pharmacyLicenceType),
      pharmacyLicenceHolder: sanitizePlainText(data.pharmacyLicenceHolder),
      pharmacistName: sanitizePlainText(data.pharmacistName),
      pharmacistRegistration: sanitizePlainText(data.pharmacistRegistration),
      pharmacistQualification: sanitizePlainText(data.pharmacistQualification),
      updatedAt: new Date().toISOString(),
    };
    appendAuditLog(db, {
      actorEmail: session.email,
      actorRole: session.role,
      action: "SETTINGS_UPDATED",
      entityType: "settings",
      entityId: "hospital_settings",
      summary: `Updated hospital details & pharmacy disclosures.`,
    });
    return db.settings;
  });

  return NextResponse.json({ settings: updated });
}
