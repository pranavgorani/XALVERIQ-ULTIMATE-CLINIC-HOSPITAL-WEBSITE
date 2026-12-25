"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, CalendarCheck, Clock, Languages } from "lucide-react";
import { DoctorVerifiedBadge } from "@/components/doctors/DoctorVerifiedBadge";
import { useApp } from "@/components/providers/AppProviders";
import { getDoctorDisplayCredentials, isDoctorVerified } from "@/lib/doctor-verification";
import type { Doctor } from "@/lib/types";

export function DoctorTiltCard({ doctor }: { doctor: Doctor }) {
  const { reduceMotion, t } = useApp();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const verified = isDoctorVerified(doctor);
  const displayCredentials = getDoctorDisplayCredentials(doctor);
  const statusPill = verified
    ? {
        label: t.doctorCard.verifiedDoctorBadge,
        className: "bg-blue-600/95 text-white border border-blue-400/40",
      }
    : doctor.verificationStatus === "rejected"
      ? {
          label: t.doctorCard.verificationRejectedBadge,
          className: "bg-rose-600/90 text-white border border-rose-400/40",
        }
      : doctor.isDemoProfile
        ? {
            label: t.doctorCard.sampleProfileBadge,
            className: "bg-slate-900/80 backdrop-blur-md text-amber-200 border border-amber-300/40",
          }
        : {
            label: t.doctorCard.illustrativeBadge,
            className: "bg-amber-400/90 text-navy-950",
          };

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduceMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 7, ry: x * 7 });
  };

  const reset = () => setTilt({ rx: 0, ry: 0 });

  return (
    <div
      onMouseMove={handleMove}
      onMouseLeave={reset}
      style={{
        transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transition: tilt.rx === 0 && tilt.ry === 0 ? "transform 350ms ease" : "transform 80ms linear",
      }}
      className="group rounded-3xl bg-white border border-slate-200/90 shadow-sm hover:shadow-xl hover:border-cyan-400/50 overflow-hidden flex flex-col will-change-transform"
    >
      <div className="relative aspect-[4/3] bg-navy-900 overflow-hidden">
        <Image
          src={doctor.photoUrl || "/images/doctors/doctor-arjun.webp"}
          alt={doctor.fullName}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover object-top group-hover:scale-[1.03] transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/75 via-transparent to-transparent" />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-navy-900/80 backdrop-blur-md border border-white/15 px-2.5 py-1 text-[10px] font-semibold text-cyan-300">
            {doctor.departmentName}
          </span>
          <span
            data-testid="doctor-status-pill"
            className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${statusPill.className}`}
          >
            {statusPill.label}
          </span>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <h3 className="text-lg font-display font-bold text-navy-900 leading-snug flex items-center gap-1.5">
          <span>{doctor.fullName}</span>
          {verified && (
            <DoctorVerifiedBadge size="sm" tooltip={t.doctorCard.hospitalVerifiedTooltip} />
          )}
        </h3>
        <p className="text-xs font-semibold text-teal-700 mt-0.5">{doctor.speciality}</p>
        <p className="text-xs text-slate-500 mt-2">{displayCredentials}</p>

        <div className="mt-4 space-y-1.5 text-xs text-slate-600">
          <p className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-cyan-600 shrink-0" />
            <span>{doctor.consultationHours}</span>
          </p>
          <p className="flex items-center gap-1.5">
            <Languages className="w-3.5 h-3.5 text-teal-600 shrink-0" />
            <span>{doctor.languages.join(", ")}</span>
          </p>
        </div>

        <div className="mt-auto pt-5 flex items-center gap-2">
          <Link
            href={`/appointments?department=${doctor.departmentSlug}&doctor=${doctor.slug}`}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-navy-900 hover:bg-teal-700 px-3.5 py-2.5 text-xs font-semibold text-white transition-colors"
          >
            <CalendarCheck className="w-3.5 h-3.5" />
            {t.doctorCard.bookSlot}
          </Link>
          <Link
            href={`/doctors/${doctor.slug}`}
            aria-label={`View profile for ${doctor.fullName}`}
            className="inline-flex items-center justify-center gap-1 rounded-full border border-slate-200 hover:border-cyan-400 hover:text-teal-700 px-3.5 py-2.5 text-xs font-semibold text-navy-800 transition-colors"
          >
            {t.doctorCard.profile}
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
