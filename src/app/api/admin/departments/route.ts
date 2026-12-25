import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { appendAuditLog, mutateDb } from "@/lib/db";
import {
  getSessionFromRequest,
  hasPermission,
  isSameOriginRequest,
  sanitizePlainText,
} from "@/lib/security";
import { departmentUpsertSchema } from "@/lib/validators";

export async function POST(req: NextRequest) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const session = getSessionFromRequest(req);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasPermission(session.role, "departments")) {
    return NextResponse.json({ error: "Forbidden for your role." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = departmentUpsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const saved = await mutateDb((db) => {
    if (data.id) {
      const idx = db.departments.findIndex((d) => d.id === data.id);
      if (idx === -1) return null;
      const updated = {
        ...db.departments[idx],
        name: sanitizePlainText(data.name),
        nameHi: sanitizePlainText(data.nameHi),
        nameMr: sanitizePlainText(data.nameMr),
        category: data.category,
        shortDescription: sanitizePlainText(data.shortDescription),
        description: sanitizePlainText(data.description),
        services: data.services.map(sanitizePlainText),
        visitingHours: sanitizePlainText(data.visitingHours),
        contactExtension: sanitizePlainText(data.contactExtension),
        imageUrl: data.imageUrl.startsWith("/") ? data.imageUrl : "/images/hospital-exterior.jpg",
        iconName: sanitizePlainText(data.iconName),
        isVerifiedLive: data.isVerifiedLive,
        isPublished: data.isPublished,
      };
      db.departments[idx] = updated;
      appendAuditLog(db, {
        actorEmail: session.email,
        actorRole: session.role,
        action: "DEPARTMENT_UPDATED",
        entityType: "department",
        entityId: updated.slug,
        summary: `Updated department: ${updated.name}.`,
      });
      return updated;
    }

    if (db.departments.some((d) => d.slug === data.slug)) {
      return "duplicate" as const;
    }

    const created = {
      id: `dept-${crypto.randomUUID().slice(0, 8)}`,
      slug: data.slug,
      name: sanitizePlainText(data.name),
      nameHi: sanitizePlainText(data.nameHi),
      nameMr: sanitizePlainText(data.nameMr),
      category: data.category,
      shortDescription: sanitizePlainText(data.shortDescription),
      description: sanitizePlainText(data.description),
      services: data.services.map(sanitizePlainText),
      visitingHours: sanitizePlainText(data.visitingHours),
      contactExtension: sanitizePlainText(data.contactExtension),
      imageUrl: data.imageUrl.startsWith("/") ? data.imageUrl : "/images/hospital-exterior.jpg",
      iconName: sanitizePlainText(data.iconName),
      bodyRegion: "general" as const,
      isVerifiedLive: data.isVerifiedLive,
      isPublished: data.isPublished,
      sortOrder: db.departments.length + 1,
    };
    db.departments.push(created);
    appendAuditLog(db, {
      actorEmail: session.email,
      actorRole: session.role,
      action: "DEPARTMENT_CREATED",
      entityType: "department",
      entityId: created.slug,
      summary: `Created department: ${created.name}.`,
    });
    return created;
  });

  if (saved === "duplicate") {
    return NextResponse.json({ error: "Department slug already exists." }, { status: 409 });
  }
  if (!saved) {
    return NextResponse.json({ error: "Department not found." }, { status: 404 });
  }
  return NextResponse.json({ department: saved }, { status: data.id ? 200 : 201 });
}
