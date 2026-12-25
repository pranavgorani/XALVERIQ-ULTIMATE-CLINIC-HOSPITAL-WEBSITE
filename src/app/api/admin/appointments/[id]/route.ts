import { NextRequest, NextResponse } from "next/server";
import { appendAuditLog, mutateDb } from "@/lib/db";
import {
  getSessionFromRequest,
  hasPermission,
  isSameOriginRequest,
  sanitizePlainText,
} from "@/lib/security";
import { appointmentStatusUpdateSchema } from "@/lib/validators";

export async function PATCH(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> }
) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const session = getSessionFromRequest(req);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasPermission(session.role, "appointments")) {
    return NextResponse.json({ error: "Forbidden for your role." }, { status: 403 });
  }

  const { id } = await ctx.params;
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = appointmentStatusUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid status payload." }, { status: 400 });
  }

  const updated = await mutateDb((db) => {
    const found = db.appointments.find((a) => a.id === id);
    if (!found) return null;
    const prev = found.status;
    found.status = parsed.data.status;
    if (typeof parsed.data.staffNotes === "string") {
      found.staffNotes = sanitizePlainText(parsed.data.staffNotes);
    }
    found.updatedAt = new Date().toISOString();
    appendAuditLog(db, {
      actorEmail: session.email,
      actorRole: session.role,
      action: "APPOINTMENT_STATUS_UPDATED",
      entityType: "appointment",
      entityId: found.referenceNumber,
      summary: `Status changed ${prev} -> ${found.status} for ${found.referenceNumber}.`,
    });
    return found;
  });

  if (!updated) {
    return NextResponse.json({ error: "Appointment not found." }, { status: 404 });
  }
  return NextResponse.json({ appointment: updated });
}

export async function DELETE(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> }
) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const session = getSessionFromRequest(req);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.role !== "super_admin" && session.role !== "hospital_admin") {
    return NextResponse.json({ error: "Only administrators may remove records." }, { status: 403 });
  }

  const { id } = await ctx.params;
  const removed = await mutateDb((db) => {
    const idx = db.appointments.findIndex((a) => a.id === id);
    if (idx === -1) return null;
    const [del] = db.appointments.splice(idx, 1);
    appendAuditLog(db, {
      actorEmail: session.email,
      actorRole: session.role,
      action: "APPOINTMENT_DELETED",
      entityType: "appointment",
      entityId: del.referenceNumber,
      summary: `Deleted appointment record ${del.referenceNumber}.`,
    });
    return del;
  });

  if (!removed) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ deleted: removed.id });
}
