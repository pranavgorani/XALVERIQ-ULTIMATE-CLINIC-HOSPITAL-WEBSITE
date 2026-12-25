import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarCheck,
  Clock,
  Languages,
  ShieldCheck,
} from "lucide-react";
import { DoctorVerifiedBadge } from "@/components/doctors/DoctorVerifiedBadge";
import { getPublicData, readDb } from "@/lib/db";
import {
  getDoctorDisplayCredentials,
  getDoctorVerificationLabel,
  isDoctorVerified,
} from "@/lib/doctor-verification";

export const dynamic = "force-dynamic";

export default async function DoctorDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const db = await readDb();
  const { doctors } = getPublicData(db);
  const doctor = doctors.find((d) => d.slug === slug);
  if (!doctor) notFound();
  const verified = isDoctorVerified(doctor);
  const statusLabel = getDoctorVerificationLabel(doctor);
  const displayCredentials = getDoctorDisplayCredentials(doctor);

  return (
    <div className="pt-24 pb-20 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      <Link
        href="/doctors"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-navy-900"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Doctors Directory
      </Link>

      <div className="rounded-3xl bg-white border border-slate-200 overflow-hidden shadow-xl grid grid-cols-1 md:grid-cols-12">
        <div className="md:col-span-5 relative min-h-[320px] bg-navy-900">
          <Image
            src={doctor.photoUrl}
            alt={doctor.fullName}
            fill
            sizes="(max-width: 768px) 100vw, 40vw"
            className="object-cover object-top"
          />
        </div>
        <div className="md:col-span-7 p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/departments/${doctor.departmentSlug}`}
              className="rounded-full bg-cyan-50 border border-cyan-200 px-3 py-1 text-xs font-semibold text-teal-800 hover:bg-cyan-100"
            >
              {doctor.departmentName}
            </Link>
            <span
              data-testid="doctor-detail-status-pill"
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                verified
                  ? "bg-blue-600 text-white"
                  : doctor.verificationStatus === "rejected"
                    ? "bg-rose-100 text-rose-800"
                    : doctor.isDemoProfile
                      ? "bg-slate-100 border border-slate-300 text-slate-800"
                      : "bg-amber-100 text-amber-900"
              }`}
            >
              {statusLabel}
            </span>
          </div>

          <div>
            <h1 className="text-3xl font-display font-bold text-navy-900 flex items-center gap-2 flex-wrap">
              <span>{doctor.fullName}</span>
              {verified && <DoctorVerifiedBadge size="md" tooltip="Hospital Verified" />}
            </h1>
            <p className="text-sm font-semibold text-teal-700 mt-1">
              {doctor.speciality}
            </p>
          </div>

          <p className="text-sm text-slate-600 leading-relaxed">{doctor.bio}</p>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-medical-grey rounded-2xl p-4 border border-slate-200">
            <div>
              <dt className="text-slate-500">Qualifications</dt>
              <dd className="font-semibold text-navy-900 mt-0.5">{displayCredentials}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Registration No.</dt>
              <dd className="font-semibold text-navy-900 mt-0.5 flex items-center gap-1">
                {verified ? (
                  <>
                    <ShieldCheck className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    {doctor.registrationNumber}
                  </>
                ) : doctor.verificationStatus === "rejected" ? (
                  "Verification rejected — pending review"
                ) : (
                  "Pending hospital verification"
                )}
              </dd>
            </div>
            {verified && doctor.verifiedAt && (
              <div className="sm:col-span-2 pt-1 border-t border-slate-200/80">
                <dt className="text-slate-500">Verification Record</dt>
                <dd className="font-semibold text-blue-700 mt-0.5">
                  Hospital Verified on{" "}
                  {new Date(doctor.verifiedAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </dd>
              </div>
            )}
            <div>
              <dt className="text-slate-500">Experience</dt>
              <dd className="font-semibold text-navy-900 mt-0.5">
                {doctor.experienceVerified && doctor.experienceYears !== null
                  ? `${doctor.experienceYears} years`
                  : "Awaiting verification"}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Consultation Fee</dt>
              <dd className="font-semibold text-navy-900 mt-0.5">
                {doctor.feeApproved && doctor.consultationFeeInr !== null
                  ? `₹${doctor.consultationFeeInr}`
                  : "Confirm at reception"}
              </dd>
            </div>
          </dl>

          <div className="space-y-1.5 text-xs text-slate-600">
            <p className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-cyan-600" />
              <span>
                <strong>Hours:</strong> {doctor.consultationHours} ({doctor.availableDays.join(", ")})
              </span>
            </p>
            <p className="flex items-center gap-2">
              <Languages className="w-4 h-4 text-teal-600" />
              <span>
                <strong>Languages:</strong> {doctor.languages.join(", ")}
              </span>
            </p>
          </div>

          <Link
            href={`/appointments?department=${doctor.departmentSlug}&doctor=${doctor.slug}`}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-400 to-teal-500 text-navy-950 px-6 py-3 text-sm font-bold shadow-md hover:brightness-105 transition-all"
          >
            <CalendarCheck className="w-4 h-4" />
            Request Appointment with {doctor.fullName.split(" (")[0]}
          </Link>
        </div>
      </div>
    </div>
  );
}
