import { NextRequest, NextResponse } from "next/server";
import { appendAuditLog, mutateDb } from "@/lib/db";
import { checkRateLimit, getClientIp, isSameOriginRequest } from "@/lib/security";
import { appointmentLookupSchema } from "@/lib/validators";

export async function POST(req: NextRequest) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const ip = getClientIp(req);
  if (!checkRateLimit(`lookup:${ip}`, 15, 60_000).allowed) {
    return NextResponse.json(
      { error: "Too many lookup attempts. Please wait a minute." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = appointmentLookupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Enter a valid reference number and the last 4 digits of your phone." },
      { status: 400 }
    );
  }

  const { referenceNumber, phoneLast4, action, newPreferredDate, newPreferredTime } =
    parsed.data;

  const result = await mutateDb((db) => {
    const match = db.appointments.find(
      (a) => a.referenceNumber.toUpperCase() === referenceNumber.toUpperCase()
    );
    if (!match) return { found: false as const };

    const digits = match.phone.replace(/\D/g, "");
    if (!digits.endsWith(phoneLast4)) {
      return { found: false as const };
    }

    if (action === "cancel" && match.status !== "cancelled" && match.status !== "completed") {
      match.status = "cancelled";
      match.updatedAt = new Date().toISOString();
      appendAuditLog(db, {
        actorEmail: "patient-self-service",
        actorRole: "receptionist",
        action: "APPOINTMENT_CANCEL_REQUESTED",
        entityType: "appointment",
        entityId: match.referenceNumber,
        summary: `Patient requested cancellation for ${match.referenceNumber}.`,
      });
    } else if (action === "reschedule" && newPreferredDate && newPreferredTime) {
      match.preferredDate = newPreferredDate;
      match.preferredTime = newPreferredTime;
      match.status = "reschedule_requested";
      match.updatedAt = new Date().toISOString();
      appendAuditLog(db, {
        actorEmail: "patient-self-service",
        actorRole: "receptionist",
        action: "APPOINTMENT_RESCHEDULE_REQUESTED",
        entityType: "appointment",
        entityId: match.referenceNumber,
        summary: `Patient requested reschedule for ${match.referenceNumber} to ${newPreferredDate} ${newPreferredTime}.`,
      });
    }

    return {
      found: true as const,
      appointment: {
        referenceNumber: match.referenceNumber,
        status: match.status,
        departmentName: match.departmentName,
        doctorName: match.doctorName,
        preferredDate: match.preferredDate,
        preferredTime: match.preferredTime,
        branchName: match.branchName,
        updatedAt: match.updatedAt,
      },
    };
  });

  if (!result.found) {
    return NextResponse.json(
      { error: "No matching appointment request found for those details." },
      { status: 404 }
    );
  }

  return NextResponse.json({
    appointment: result.appointment,
    message:
      action === "cancel"
        ? "Cancellation recorded. Reception has been notified."
        : action === "reschedule"
        ? "Reschedule request submitted. Status is pending reception confirmation."
        : "Appointment status retrieved.",
  });
}
