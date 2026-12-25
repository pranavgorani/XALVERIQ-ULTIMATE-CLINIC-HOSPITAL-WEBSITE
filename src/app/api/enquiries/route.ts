import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { appendAuditLog, mutateDb } from "@/lib/db";
import {
  checkRateLimit,
  getClientIp,
  isSameOriginRequest,
  makeIdempotencyHash,
  makeReferenceNumber,
  sanitizePlainText,
} from "@/lib/security";
import { enquiryCreateSchema } from "@/lib/validators";

export async function POST(req: NextRequest) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const ip = getClientIp(req);
  if (!checkRateLimit(`enq:${ip}`, 10, 60_000).allowed) {
    return NextResponse.json(
      { error: "Too many enquiries sent. Please wait a minute and try again." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = enquiryCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please check the highlighted fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const data = parsed.data;
  if (data.website && data.website.length > 0) {
    return NextResponse.json({ error: "Submission rejected." }, { status: 400 });
  }

  const idempotencyKey = makeIdempotencyHash([
    data.phone.replace(/\D/g, ""),
    data.subject,
    data.message,
  ]);

  const outcome = await mutateDb((db) => {
    const existing = db.enquiries.find(
      (e) =>
        e.idempotencyKey === idempotencyKey &&
        Date.now() - new Date(e.createdAt).getTime() < 60 * 60 * 1000
    );
    if (existing) return { duplicate: true as const, record: existing };

    const record = {
      id: `enq-${crypto.randomUUID().slice(0, 8)}`,
      referenceNumber: makeReferenceNumber("ENQ"),
      idempotencyKey,
      fullName: sanitizePlainText(data.fullName),
      phone: sanitizePlainText(data.phone),
      email: sanitizePlainText(data.email || ""),
      subject: sanitizePlainText(data.subject),
      message: sanitizePlainText(data.message),
      consentContact: true,
      status: "new" as const,
      createdAt: new Date().toISOString(),
    };
    db.enquiries.unshift(record);
    appendAuditLog(db, {
      actorEmail: "public-contact@xalveriq-hospital",
      actorRole: "receptionist",
      action: "ENQUIRY_CREATED",
      entityType: "enquiry",
      entityId: record.referenceNumber,
      summary: `New general enquiry ${record.referenceNumber}: ${record.subject}`,
    });
    return { duplicate: false as const, record };
  });

  if (outcome.duplicate) {
    return NextResponse.json(
      {
        duplicate: true,
        message: "This enquiry was already submitted recently.",
        referenceNumber: outcome.record.referenceNumber,
      },
      { status: 409 }
    );
  }

  return NextResponse.json(
    {
      duplicate: false,
      message: "Enquiry received. Our team will respond during working hours.",
      referenceNumber: outcome.record.referenceNumber,
    },
    { status: 201 }
  );
}
