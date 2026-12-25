import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { appendAuditLog, mutateDb } from "@/lib/db";
import {
  getSessionFromRequest,
  hasPermission,
  isSameOriginRequest,
  sanitizePlainText,
} from "@/lib/security";
import { faqUpsertSchema } from "@/lib/validators";

export async function POST(req: NextRequest) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const session = getSessionFromRequest(req);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasPermission(session.role, "faqs")) {
    return NextResponse.json({ error: "Forbidden for your role." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = faqUpsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed." }, { status: 400 });
  }

  const data = parsed.data;
  const saved = await mutateDb((db) => {
    if (data.id) {
      const idx = db.faqs.findIndex((f) => f.id === data.id);
      if (idx === -1) return null;
      const updated = {
        ...db.faqs[idx],
        category: sanitizePlainText(data.category),
        question: sanitizePlainText(data.question),
        answer: sanitizePlainText(data.answer),
        questionHi: sanitizePlainText(data.questionHi),
        answerHi: sanitizePlainText(data.answerHi),
        questionMr: sanitizePlainText(data.questionMr),
        answerMr: sanitizePlainText(data.answerMr),
        isApproved: data.isApproved,
      };
      db.faqs[idx] = updated;
      appendAuditLog(db, {
        actorEmail: session.email,
        actorRole: session.role,
        action: "FAQ_UPDATED",
        entityType: "faq",
        entityId: updated.id,
        summary: `Updated FAQ: ${updated.question.slice(0, 60)}.`,
      });
      return updated;
    }

    const created = {
      id: `faq-${crypto.randomUUID().slice(0, 8)}`,
      category: sanitizePlainText(data.category),
      question: sanitizePlainText(data.question),
      answer: sanitizePlainText(data.answer),
      questionHi: sanitizePlainText(data.questionHi),
      answerHi: sanitizePlainText(data.answerHi),
      questionMr: sanitizePlainText(data.questionMr),
      answerMr: sanitizePlainText(data.answerMr),
      isApproved: data.isApproved,
      sortOrder: db.faqs.length + 1,
    };
    db.faqs.push(created);
    appendAuditLog(db, {
      actorEmail: session.email,
      actorRole: session.role,
      action: "FAQ_CREATED",
      entityType: "faq",
      entityId: created.id,
      summary: `Created FAQ: ${created.question.slice(0, 60)}.`,
    });
    return created;
  });

  if (!saved) return NextResponse.json({ error: "FAQ not found." }, { status: 404 });
  return NextResponse.json({ faq: saved }, { status: data.id ? 200 : 201 });
}

export async function DELETE(req: NextRequest) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const session = getSessionFromRequest(req);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasPermission(session.role, "faqs")) {
    return NextResponse.json({ error: "Forbidden for your role." }, { status: 403 });
  }
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing FAQ id." }, { status: 400 });

  const removed = await mutateDb((db) => {
    const idx = db.faqs.findIndex((f) => f.id === id);
    if (idx === -1) return null;
    const [del] = db.faqs.splice(idx, 1);
    appendAuditLog(db, {
      actorEmail: session.email,
      actorRole: session.role,
      action: "FAQ_DELETED",
      entityType: "faq",
      entityId: del.id,
      summary: `Deleted FAQ ${del.id}.`,
    });
    return del;
  });
  if (!removed) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ deleted: removed.id });
}
