import { getPublicData, readDb } from "@/lib/db";
import { AppointmentForm } from "@/components/forms/AppointmentForm";
import { AppointmentLookup } from "@/components/appointments/AppointmentLookup";

export const dynamic = "force-dynamic";

export default async function AppointmentsPage({
  searchParams,
}: {
  searchParams: Promise<{ department?: string; doctor?: string }>;
}) {
  const sp = await searchParams;
  const db = await readDb();
  const { departments, doctors, branches } = getPublicData(db);

  return (
    <div className="pt-24 pb-20 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
      <div className="space-y-3 max-w-3xl">
        <span className="inline-flex items-center rounded-full bg-teal-50 border border-teal-200 px-3 py-1 text-xs font-semibold text-teal-800">
          Patient Desk
        </span>
        <h1 className="text-4xl sm:text-5xl font-display font-bold text-navy-900">
          Appointment Enquiry Desk
        </h1>
        <p className="text-base text-slate-600">
          Submit your preferred department, specialist, date, and time. Hospital
          reception reviews every request and contacts you before marking it confirmed.
        </p>
      </div>

      <AppointmentForm
        departments={departments}
        doctors={doctors}
        branches={branches}
        initialDepartment={sp.department || ""}
        initialDoctor={sp.doctor || ""}
      />

      <AppointmentLookup />
    </div>
  );
}
