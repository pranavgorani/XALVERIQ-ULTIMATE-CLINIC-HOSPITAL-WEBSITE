import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { appendAuditLog, mutateDb } from "@/lib/db";
import {
  getSessionFromRequest,
  hasPermission,
  isSameOriginRequest,
  sanitizePlainText,
} from "@/lib/security";
import { medicineUpsertSchema } from "@/lib/validators";

export async function POST(req: NextRequest) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const session = getSessionFromRequest(req);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasPermission(session.role, "pharmacy")) {
    return NextResponse.json({ error: "Forbidden for your role." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = medicineUpsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const now = new Date().toISOString();

  const saved = await mutateDb((db) => {
    if (data.id) {
      const idx = db.medicines.findIndex((m) => m.id === data.id);
      if (idx === -1) return null;
      const updated = {
        ...db.medicines[idx],
        ...data,
        id: data.id,
        name: sanitizePlainText(data.name),
        composition: sanitizePlainText(data.composition),
        manufacturer: sanitizePlainText(data.manufacturer),
        category: sanitizePlainText(data.category),
        rackLabel: sanitizePlainText(data.rackLabel),
        updatedAt: now,
      };
      db.medicines[idx] = updated;
      db.settings.stockLastReviewedAt = now;
      appendAuditLog(db, {
        actorEmail: session.email,
        actorRole: session.role,
        action: "MEDICINE_UPDATED",
        entityType: "medicine",
        entityId: updated.id,
        summary: `Updated pharmacy item ${updated.name} (${updated.stockStatus}).`,
      });
      return updated;
    }

    const created = {
      ...data,
      id: `med-${crypto.randomUUID().slice(0, 8)}`,
      name: sanitizePlainText(data.name),
      composition: sanitizePlainText(data.composition),
      manufacturer: sanitizePlainText(data.manufacturer),
      category: sanitizePlainText(data.category),
      rackLabel: sanitizePlainText(data.rackLabel),
      updatedAt: now,
    };
    db.medicines.unshift(created);
    db.settings.stockLastReviewedAt = now;
    appendAuditLog(db, {
      actorEmail: session.email,
      actorRole: session.role,
      action: "MEDICINE_CREATED",
      entityType: "medicine",
      entityId: created.id,
      summary: `Added pharmacy catalogue item: ${created.name}.`,
    });
    return created;
  });

  if (!saved) return NextResponse.json({ error: "Medicine not found." }, { status: 404 });
  return NextResponse.json({ medicine: saved }, { status: data.id ? 200 : 201 });
}

export async function DELETE(req: NextRequest) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const session = getSessionFromRequest(req);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasPermission(session.role, "pharmacy")) {
    return NextResponse.json({ error: "Forbidden for your role." }, { status: 403 });
  }

  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing medicine id." }, { status: 400 });

  const removed = await mutateDb((db) => {
    const idx = db.medicines.findIndex((m) => m.id === id);
    if (idx === -1) return null;
    const [del] = db.medicines.splice(idx, 1);
    appendAuditLog(db, {
      actorEmail: session.email,
      actorRole: session.role,
      action: "MEDICINE_DELETED",
      entityType: "medicine",
      entityId: del.id,
      summary: `Deleted pharmacy item: ${del.name}.`,
    });
    return del;
  });

  if (!removed) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ deleted: removed.id });
}
