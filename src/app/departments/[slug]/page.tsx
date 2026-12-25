import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Phone,
} from "lucide-react";
import { getPublicData, readDb } from "@/lib/db";
import { DoctorTiltCard } from "@/components/interactive/DoctorTiltCard";

export const dynamic = "force-dynamic";

export default async function DepartmentDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const db = await readDb();
  const { departments, doctors, settings } = getPublicData(db);
  const dept = departments.find((d) => d.slug === slug);
  if (!dept) notFound();

  const relatedDoctors = doctors.filter((d) => d.departmentSlug === dept.slug);

  return (
    <div className="pt-24 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
      <Link
        href="/departments"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-navy-900"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to all departments
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7 space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-cyan-50 border border-cyan-200 px-3 py-1 text-xs font-semibold text-teal-800">
              {dept.category}
            </span>
            {!dept.isVerifiedLive && (
              <span className="rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-semibold text-amber-800">
                Configurable Demo Content — Confirm Availability
              </span>
            )}
          </div>
          <h1 className="text-4xl sm:text-5xl font-display font-bold text-navy-900">
            {dept.name}
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">{dept.description}</p>

          <div className="rounded-3xl bg-medical-grey border border-slate-200 p-6 space-y-4">
            <h2 className="text-lg font-display font-bold text-navy-900">
              Available Services (Configurable)
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-navy-800">
              {dept.services.map((s) => (
                <li key={s} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href={`/appointments?department=${dept.slug}`}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-400 to-teal-500 text-navy-950 px-6 py-3 text-sm font-bold shadow-md hover:brightness-105 transition-all"
            >
              <CalendarCheck className="w-4 h-4" />
              Request {dept.name} Appointment
            </Link>
            <a
              href={`tel:${settings.primaryPhone.replace(/\s/g, "")}`}
              className="inline-flex items-center gap-2 rounded-full border border-slate-300 text-navy-900 px-5 py-3 text-sm font-semibold hover:bg-slate-50 transition-colors"
            >
              <Phone className="w-4 h-4 text-teal-600" />
              {settings.primaryPhone} ({dept.contactExtension})
            </a>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-5">
          <div className="relative rounded-3xl overflow-hidden aspect-[16/11] border border-slate-200 shadow-xl">
            <Image
              src={dept.imageUrl}
              alt={`${dept.name} department`}
              fill
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="object-cover"
            />
          </div>
          <div className="rounded-3xl bg-navy-900 text-white p-6 space-y-3">
            <h3 className="font-display font-bold text-lg flex items-center gap-2">
              <Clock className="w-5 h-5 text-cyan-400" />
              Visiting Hours &amp; Desk
            </h3>
            <p className="text-sm text-slate-200">{dept.visitingHours}</p>
            <p className="text-xs text-cyan-300">Extension: {dept.contactExtension}</p>
          </div>
        </div>
      </div>

      {/* Related Doctors */}
      <section className="pt-6">
        <h2 className="text-2xl font-display font-bold text-navy-900 mb-6">
          Specialists in {dept.name}
        </h2>
        {relatedDoctors.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {relatedDoctors.map((doc) => (
              <DoctorTiltCard key={doc.id} doctor={doc} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl bg-medical-grey border border-slate-200 p-6 text-sm text-slate-600">
            Specialist roster for {dept.name} is awaiting hospital confirmation. You can
            still submit an appointment enquiry selecting &ldquo;Any available
            specialist&rdquo;.
          </div>
        )}
      </section>
    </div>
  );
}
