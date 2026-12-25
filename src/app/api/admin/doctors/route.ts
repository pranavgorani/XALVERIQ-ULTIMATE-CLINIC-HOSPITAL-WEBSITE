import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { appendAuditLog, mutateDb } from "@/lib/db";
import {
  getSessionFromRequest,
  hasPermission,
  isSameOriginRequest,
  isSafeLocalAssetPath,
  readJsonWithLimit,
  sanitizePlainText,
} from "@/lib/security";
import { doctorUpsertSchema } from "@/lib/validators";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 60);
}

export async function POST(req: NextRequest) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const session = getSessionFromRequest(req);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasPermission(session.role, "doctors")) {
    return NextResponse.json({ error: "Forbidden for your role." }, { status: 403 });
  }

  const parsedBody = await readJsonWithLimit(req, 65_536);
  if (!parsedBody.ok) return parsedBody.response;

  const parsed = doctorUpsertSchema.safeParse(parsedBody.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const saved = await mutateDb((db) => {
    const dept = db.departments.find((d) => d.slug === data.departmentSlug);
    if (!dept) return null;

    if (data.id) {
      const idx = db.doctors.findIndex((d) => d.id === data.id);
      if (idx === -1) return null;
      const current = db.doctors[idx];
      const updated = {
        ...current,
        fullName: sanitizePlainText(data.fullName),
        departmentSlug: dept.slug,
        departmentName: dept.name,
        speciality: sanitizePlainText(data.speciality),
        qualifications:
          current.verificationStatus === "verified" && current.approvedCredentials
            ? current.approvedCredentials
            : sanitizePlainText(data.qualifications),
        registrationNumber:
          current.verificationStatus === "verified"
            ? current.registrationNumber
            : sanitizePlainText(data.registrationNumber),
        // Verification status and flags are managed exclusively via PATCH /api/admin/doctors/verify
        registrationVerified: current.registrationVerified,
        verificationStatus: current.verificationStatus,
        verifiedBy: current.verifiedBy,
        verifiedAt: current.verifiedAt,
        approvedCredentials: current.approvedCredentials,
        experienceYears: data.experienceYears,
        experienceVerified: data.experienceVerified,
        bio: sanitizePlainText(data.bio),
        languages: data.languages.map(sanitizePlainText),
        consultationHours: sanitizePlainText(data.consultationHours),
        availableDays: data.availableDays,
        consultationFeeInr: data.consultationFeeInr,
        feeApproved: data.feeApproved,
        photoUrl: isSafeLocalAssetPath(data.photoUrl) ? data.photoUrl : "/images/doctors/doctor-arjun.webp",
        isDemoProfile: current.verificationStatus === "verified" ? false : data.isDemoProfile,
        isPublished: data.isPublished,
      };
      db.doctors[idx] = updated;
      appendAuditLog(db, {
        actorEmail: session.email,
        actorRole: session.role,
        action: "DOCTOR_UPDATED",
        entityType: "doctor",
        entityId: updated.id,
        summary: `Updated doctor profile: ${updated.fullName}.`,
      });
      return updated;
    }

    const id = `doc-${crypto.randomUUID().slice(0, 8)}`;
    const slug = `${slugify(data.fullName)}-${id.slice(-4)}`;
    const created = {
      id,
      slug,
      fullName: sanitizePlainText(data.fullName),
      departmentSlug: dept.slug,
      departmentName: dept.name,
      speciality: sanitizePlainText(data.speciality),
      qualifications: sanitizePlainText(data.qualifications),
      registrationNumber: sanitizePlainText(data.registrationNumber),
      // New doctor profiles ALWAYS start unverified until an authorized admin verifies them
      registrationVerified: false,
      verificationStatus: "pending" as const,
      verifiedBy: null,
      verifiedAt: null,
      approvedCredentials: null,
      experienceYears: data.experienceYears,
      experienceVerified: data.experienceVerified,
      bio: sanitizePlainText(data.bio),
      languages: data.languages.map(sanitizePlainText),
      consultationHours: sanitizePlainText(data.consultationHours),
      availableDays: data.availableDays,
      consultationFeeInr: data.consultationFeeInr,
      feeApproved: data.feeApproved,
      photoUrl: isSafeLocalAssetPath(data.photoUrl) ? data.photoUrl : "/images/doctors/doctor-arjun.webp",
      isDemoProfile: data.isDemoProfile,
      isPublished: data.isPublished,
    };
    db.doctors.push(created);
    appendAuditLog(db, {
      actorEmail: session.email,
      actorRole: session.role,
      action: "DOCTOR_CREATED",
      entityType: "doctor",
      entityId: created.id,
      summary: `Added doctor profile: ${created.fullName} (${created.departmentName}).`,
    });
    return created;
  });

  if (!saved) {
    return NextResponse.json({ error: "Department or doctor not found." }, { status: 400 });
  }
  return NextResponse.json({ doctor: saved }, { status: data.id ? 200 : 201 });
}

export async function DELETE(req: NextRequest) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const session = getSessionFromRequest(req);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasPermission(session.role, "doctors")) {
    return NextResponse.json({ error: "Forbidden for your role." }, { status: 403 });
  }

  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing doctor id." }, { status: 400 });

  const removed = await mutateDb((db) => {
    const idx = db.doctors.findIndex((d) => d.id === id);
    if (idx === -1) return null;
    const [del] = db.doctors.splice(idx, 1);
    appendAuditLog(db, {
      actorEmail: session.email,
      actorRole: session.role,
      action: "DOCTOR_DELETED",
      entityType: "doctor",
      entityId: del.id,
      summary: `Removed doctor profile: ${del.fullName}.`,
    });
    return del;
  });

  if (!removed) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ deleted: removed.id });
}
