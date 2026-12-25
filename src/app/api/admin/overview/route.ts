import { NextRequest, NextResponse } from "next/server";
import { readDb } from "@/lib/db";
import { getSessionFromRequest, hasPermission, ROLE_PERMISSIONS } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const db = await readDb();
  const role = session.role;

  return NextResponse.json(
    {
      user: {
        email: session.email,
        fullName: session.fullName,
        role,
        permissions: Array.from(ROLE_PERMISSIONS[role] ?? []),
      },
      metrics: {
        totalAppointments: hasPermission(role, "appointments")
          ? db.appointments.length
          : null,
        pendingAppointments: hasPermission(role, "appointments")
          ? db.appointments.filter((a) => a.status === "pending_review").length
          : null,
        newEnquiries: hasPermission(role, "enquiries")
          ? db.enquiries.filter((e) => e.status === "new").length
          : null,
        publishedDoctors: db.doctors.filter((d) => d.isPublished).length,
        publishedDepartments: db.departments.filter((d) => d.isPublished).length,
        medicinesCount: db.medicines.length,
        aiMode: process.env.GEMINI_API_KEY ? "live" : "demo",
      },
      appointments: hasPermission(role, "appointments") ? db.appointments : [],
      enquiries: hasPermission(role, "enquiries") ? db.enquiries : [],
      doctors: hasPermission(role, "doctors") ? db.doctors : [],
      departments: hasPermission(role, "departments") ? db.departments : [],
      facilities: hasPermission(role, "facilities") ? db.facilities : [],
      medicines: hasPermission(role, "pharmacy") ? db.medicines : [],
      serviceRates: hasPermission(role, "rates") ? db.serviceRates : [],
      faqs: hasPermission(role, "faqs") ? db.faqs : [],
      settings: hasPermission(role, "settings") ? db.settings : null,
      auditLogs: hasPermission(role, "audit") ? db.auditLogs.slice(0, 100) : [],
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
