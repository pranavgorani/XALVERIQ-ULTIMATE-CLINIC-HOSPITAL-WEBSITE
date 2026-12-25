import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { appendAuditLog, mutateDb, readDb } from "@/lib/db";
import {
  checkRateLimit,
  getClientIp,
  isSameOriginRequest,
  makeIdempotencyHash,
  makeReferenceNumber,
  sanitizePlainText,
} from "@/lib/security";
import { appointmentCreateSchema } from "@/lib/validators";

export async function POST(req: NextRequest) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const ip = getClientIp(req);
  const limit = checkRateLimit(`apt:${ip}`, 10, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many appointment requests. Please wait a minute and try again." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = appointmentCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please check the highlighted form fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const data = parsed.data;
  if (data.website && data.website.length > 0) {
    return NextResponse.json({ error: "Submission rejected." }, { status: 400 });
  }

  // Validate date is not in the distant past
  const todayStr = new Date().toISOString().slice(0, 10);
  if (data.preferredDate < todayStr) {
    return NextResponse.json(
      {
        error: "Preferred date cannot be in the past.",
        fieldErrors: { preferredDate: ["Please select today or a future date."] },
      },
      { status: 400 }
    );
  }

  const dbCheck = await readDb();
  const department = dbCheck.departments.find((d) => d.slug === data.departmentSlug);
  if (!department) {
    return NextResponse.json(
      { error: "Selected department was not found." },
      { status: 400 }
    );
  }
  const doctor = data.doctorSlug
    ? dbCheck.doctors.find((d) => d.slug === data.doctorSlug)
    : undefined;

  const idempotencyKey = makeIdempotencyHash([
    data.phone.replace(/\D/g, ""),
    data.departmentSlug,
    data.doctorSlug || "any",
    data.preferredDate,
    data.preferredTime,
  ]);

  const outcome = await mutateDb((db) => {
    const existing = db.appointments.find(
      (a) =>
        a.idempotencyKey === idempotencyKey &&
        a.status !== "cancelled" &&
        Date.now() - new Date(a.createdAt).getTime() < 24 * 60 * 60 * 1000
    );

    if (existing) {
      return { duplicate: true as const, record: existing };
    }

    const now = new Date().toISOString();
    const record = {
      id: `apt-${crypto.randomUUID().slice(0, 8)}`,
      referenceNumber: makeReferenceNumber("XVQ"),
      idempotencyKey,
      patientName: sanitizePlainText(data.patientName),
      phone: sanitizePlainText(data.phone),
      email: sanitizePlainText(data.email || ""),
      departmentSlug: department.slug,
      departmentName: department.name,
      doctorSlug: doctor?.slug || "",
      doctorName: doctor?.fullName || "Any available specialist",
      preferredDate: data.preferredDate,
      preferredTime: sanitizePlainText(data.preferredTime),
      branchName: sanitizePlainText(
        data.branchName || db.branches[0]?.name || "Main Campus"
      ),
      reasonNonSensitive: sanitizePlainText(data.reasonNonSensitive || ""),
      consentContact: true,
      consentMarketing: Boolean(data.consentMarketing),
      status: "pending_review" as const,
      staffNotes: "",
      createdAt: now,
      updatedAt: now,
    };

    db.appointments.unshift(record);
    appendAuditLog(db, {
      actorEmail: "public-form@xalveriq-hospital",
      actorRole: "receptionist",
      action: "APPOINTMENT_REQUEST_CREATED",
      entityType: "appointment",
      entityId: record.referenceNumber,
      summary: `New appointment request ${record.referenceNumber} for ${record.departmentName} (pending reception review).`,
    });

    return { duplicate: false as const, record };
  });

  if (outcome.duplicate) {
    return NextResponse.json(
      {
        duplicate: true,
        message:
          "A matching appointment request is already pending reception review. Please keep your existing reference number.",
        appointment: {
          referenceNumber: outcome.record.referenceNumber,
          status: outcome.record.status,
          departmentName: outcome.record.departmentName,
          doctorName: outcome.record.doctorName,
          preferredDate: outcome.record.preferredDate,
          preferredTime: outcome.record.preferredTime,
          branchName: outcome.record.branchName,
        },
      },
      { status: 409 }
    );
  }

  return NextResponse.json(
    {
      duplicate: false,
      message:
        "Appointment request received. It is NOT yet confirmed until hospital reception reviews availability and contacts you.",
      appointment: {
        referenceNumber: outcome.record.referenceNumber,
        status: outcome.record.status,
        departmentName: outcome.record.departmentName,
        doctorName: outcome.record.doctorName,
        preferredDate: outcome.record.preferredDate,
        preferredTime: outcome.record.preferredTime,
        branchName: outcome.record.branchName,
      },
    },
    { status: 201 }
  );
}
