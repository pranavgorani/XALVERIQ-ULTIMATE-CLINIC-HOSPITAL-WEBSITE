import { NextRequest, NextResponse } from "next/server";
import { appendAuditLog, mutateDb } from "@/lib/db";
import { logSecurityEvent } from "@/lib/logger";
import {
  getClientIp,
  getSessionFromRequest,
  hasPermission,
  isSameOriginRequest,
  readJsonWithLimit,
  sanitizePlainText,
} from "@/lib/security";
import { doctorVerificationSchema } from "@/lib/validators";

/**
 * Dedicated server-side endpoint for hospital-authorized doctor verification.
 * Only roles holding "doctors:verify" (super_admin, hospital_admin) may invoke.
 * Every status transition is persisted with actor, timestamp, approved credentials,
 * and an immutable audit log entry.
 */
export async function PATCH(req: NextRequest) {
  const ip = getClientIp(req);
  if (!isSameOriginRequest(req)) {
    logSecurityEvent({
      level: "warn",
      event: "csrf_blocked",
      route: "/api/admin/doctors/verify",
      method: "PATCH",
      status: 403,
      ip,
    });
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  if (!hasPermission(session.role, "doctors:verify")) {
    logSecurityEvent({
      level: "warn",
      event: "doctor_verify_forbidden",
      route: "/api/admin/doctors/verify",
      method: "PATCH",
      status: 403,
      actorRole: session.role,
      ip,
    });
    return NextResponse.json(
      { error: "Only authorized hospital administrators may update doctor verification status." },
      { status: 403 }
    );
  }

  const parsedBody = await readJsonWithLimit(req, 16_384);
  if (!parsedBody.ok) return parsedBody.response;

  const parsed = doctorVerificationSchema.safeParse(parsedBody.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const now = new Date().toISOString();

  const updated = await mutateDb((db) => {
    const idx = db.doctors.findIndex((d) => d.id === data.doctorId);
    if (idx === -1) return null;

    const current = db.doctors[idx];
    const isNowVerified = data.verificationStatus === "verified";
    const approvedCreds = isNowVerified
      ? sanitizePlainText(data.approvedCredentials || "")
      : null;
    const regNo = isNowVerified
      ? sanitizePlainText(data.registrationNumber || "")
      : data.verificationStatus === "rejected"
        ? "Verification Rejected"
        : "Pending Approval";

    const next = {
      ...current,
      verificationStatus: data.verificationStatus,
      registrationVerified: isNowVerified,
      registrationNumber: regNo,
      approvedCredentials: approvedCreds,
      qualifications:
        isNowVerified && approvedCreds
          ? approvedCreds
          : data.verificationStatus === "rejected"
            ? "Credentials require re-verification"
            : current.isDemoProfile
              ? "Qualifications pending hospital verification"
              : current.qualifications,
      verifiedBy: session.email,
      verifiedAt: now,
      isDemoProfile: isNowVerified ? false : current.isDemoProfile,
    };

    db.doctors[idx] = next;

    const notePart = data.notes ? ` Notes: ${sanitizePlainText(data.notes)}` : "";
    appendAuditLog(db, {
      actorEmail: session.email,
      actorRole: session.role,
      action:
        data.verificationStatus === "verified"
          ? "DOCTOR_VERIFIED"
          : data.verificationStatus === "rejected"
            ? "DOCTOR_VERIFICATION_REJECTED"
            : "DOCTOR_VERIFICATION_RESET",
      entityType: "doctor",
      entityId: next.id,
      summary: `Set ${next.fullName} verificationStatus=${data.verificationStatus} (reg: ${regNo}).${notePart}`,
    });

    return next;
  });

  if (!updated) {
    return NextResponse.json({ error: "Doctor profile not found." }, { status: 404 });
  }

  logSecurityEvent({
    level: "info",
    event: "doctor_verification_updated",
    route: "/api/admin/doctors/verify",
    method: "PATCH",
    status: 200,
    actorRole: session.role,
    ip,
    detail: {
      doctorId: updated.id,
      verificationStatus: updated.verificationStatus,
    },
  });

  return NextResponse.json(
    { doctor: updated },
    { headers: { "Cache-Control": "no-store" } }
  );
}
