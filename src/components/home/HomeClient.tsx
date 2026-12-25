"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  Bot,
  CalendarCheck,
  CheckCircle2,
  ChevronDown,
  Clock,
  HeartHandshake,
  MapPin,
  Phone,
  Pill,
  QrCode,
  Search,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { DepartmentIcon } from "@/components/ui/DepartmentIcon";
import { DoctorTiltCard } from "@/components/interactive/DoctorTiltCard";
import { BodyAnatomyExplorer } from "@/components/interactive/BodyAnatomyExplorer";
import { FloorPlanExplorer } from "@/components/interactive/FloorPlanExplorer";
import { ScrollStoryChapter } from "@/components/interactive/ScrollStoryChapter";
import { AppointmentForm } from "@/components/forms/AppointmentForm";
import type {
  Branch,
  Department,
  Doctor,
  Facility,
  FaqItem,
  HospitalSettings,
  PharmacyMedicine,
} from "@/lib/types";

// Dynamically load WebGL 3D hero so primary headline & CTAs render instantaneously
const HeroCanvas = dynamic(
  () => import("@/components/three/HeroCanvas").then((m) => m.HeroCanvas),
  {
    ssr: false,
    loading: () => (
      <div
        className="absolute inset-0 bg-cover bg-center opacity-50"
        style={{ backgroundImage: "url('/images/hero-fallback.jpg')" }}
        aria-hidden="true"
      />
    ),
  }
);

interface HomeData {
  settings: HospitalSettings;
  branches: Branch[];
  departments: Department[];
  doctors: Doctor[];
  facilities: Facility[];
  medicines: PharmacyMedicine[];
  faqs: FaqItem[];
}

export function HomeClient({ data }: { data: HomeData }) {
  const { locale, t, reduceMotion } = useApp();
  const [openFaq, setOpenFaq] = useState<string>(data.faqs[0]?.id || "");
  const [pharmacyQuery, setPharmacyQuery] = useState("");

  const previewMedicines = data.medicines
    .filter((m) => {
      if (!pharmacyQuery.trim()) return true;
      const q = pharmacyQuery.toLowerCase();
      return (
        m.name.toLowerCase().includes(q) ||
        m.composition.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q)
      );
    })
    .slice(0, 4);

  const deptLabel = (d: Department) =>
    locale === "hi" && d.nameHi ? d.nameHi : locale === "mr" && d.nameMr ? d.nameMr : d.name;

  return (
    <div className="w-full overflow-x-clip">
      {/* =====================================================
          1. FUTURISTIC 3D HERO — XALVERIQ HEALTHCARE INTELLIGENCE
          Headline & CTAs render immediately; 3D canvas streams in.
      ====================================================== */}
      <section className="relative min-h-[92vh] lg:min-h-[820px] flex items-center bg-gradient-to-br from-navy-950 via-navy-900 to-[#0d2a4a] text-white overflow-hidden pt-20">
        {/* Ambient glow orbs */}
        <div
          className="pointer-events-none absolute -top-32 -left-24 w-[460px] h-[460px] rounded-full bg-cyan-400/15 blur-[110px]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute bottom-0 right-1/4 w-[500px] h-[500px] rounded-full bg-violet-500/15 blur-[130px]"
          aria-hidden="true"
        />
        <div className="pointer-events-none absolute inset-0 medical-grid-dark opacity-70" aria-hidden="true" />

        {/* Interactive 3D Heart + DNA + Particles */}
        <HeroCanvas reduceMotion={reduceMotion} />

        {/* Contrast gradient scrim on left for guaranteed WCAG readability */}
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-navy-950/90 via-navy-900/65 to-transparent"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 w-full">
          <div className="max-w-2xl space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-md border border-cyan-400/35 px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.14em] uppercase text-cyan-200">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>{t.hero.badge}</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-bold tracking-tight leading-[1.08] text-gradient-med">
              {t.hero.title}
            </h1>

            <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-xl">
              {t.hero.subtitle}
            </p>

            {/* Primary, Secondary, Tertiary CTAs — visible immediately */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/appointments"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-400 to-teal-500 text-navy-950 px-6 py-3.5 text-sm font-bold shadow-lg shadow-cyan-400/25 hover:brightness-105 active:scale-[0.98] transition-all"
              >
                <CalendarCheck className="w-4 h-4" />
                {t.hero.ctaPrimary}
              </Link>
              <Link
                href="/facilities"
                className="inline-flex items-center gap-2 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/25 text-white px-6 py-3.5 text-sm font-semibold transition-all"
              >
                {t.hero.ctaSecondary}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/doctors"
                className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-semibold text-cyan-300 hover:text-white transition-colors"
              >
                <Search className="w-4 h-4" />
                {t.hero.ctaTertiary}
              </Link>
            </div>

            {/* Subtle Floating Hero Key Metrics */}
            <div className="pt-8 grid grid-cols-3 gap-3 sm:gap-5 max-w-xl">
              <div className="glass-dark rounded-2xl p-3.5">
                <p className="text-xl sm:text-2xl font-display font-bold text-white">
                  {data.departments.length}
                </p>
                <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                  {t.hero.stat1Label}
                </p>
              </div>
              <div className="glass-dark rounded-2xl p-3.5">
                <p className="text-xl sm:text-2xl font-display font-bold text-cyan-300">
                  EN/HI/MR
                </p>
                <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                  {t.hero.stat2Label}
                </p>
              </div>
              <div className="glass-dark rounded-2xl p-3.5">
                <p className="text-xl sm:text-2xl font-display font-bold text-teal-300">
                  24/7
                </p>
                <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                  {t.hero.stat3Label}
                </p>
              </div>
            </div>

            <p className="text-[11px] text-slate-400 pt-1">
              {t.hero.fallbackNote} · Connected with{" "}
              <a
                href="https://xalveriq.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-300 underline hover:text-white"
              >
                Xalveriq
              </a>
            </p>
          </div>
        </div>
      </section>

      {/* =====================================================
          2 & 3. HOSPITAL INTRODUCTION & ABOUT XALVERIQ HEALTHCARE
      ====================================================== */}
      <section className="py-20 bg-white medical-grid-light">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 relative">
            <div className="relative rounded-3xl overflow-hidden aspect-[16/11] shadow-2xl shadow-navy-900/15 border border-slate-200">
              <Image
                src="/images/hospital-exterior.jpg"
                alt="Modern glass architecture of Xalveriq Smart Hospital showcase"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <div className="mt-4 sm:mt-0 sm:absolute sm:-bottom-6 sm:-right-4 glass-light rounded-2xl p-4 shadow-xl max-w-[260px]">
              <p className="text-xs font-semibold text-teal-700 uppercase tracking-wider">
                XALVERIQ Brand Ecosystem
              </p>
              <p className="mt-1 text-xs text-navy-900 leading-relaxed">
                Consistent design DNA linking Xalveriq Main, Pharmacy Discovery, and
                Clinic &amp; Hospital patient platforms.
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">
              Welcome to Smarter Care
            </span>
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-navy-900 tracking-tight">
              A Calm, Modern Digital Front Door for Patients &amp; Families.
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Designed under the <strong>XALVERIQ</strong> brand, this platform unites
              modern hospital presentation, structured department discovery, verified
              doctor scheduling, reception-backed appointment enquiries, integrated
              Pharmacy Discovery, and privacy-first Care AI.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {[
                { label: "Zero fake accreditations or invented credentials", icon: ShieldCheck },
                { label: "Reception-verified appointment confirmations", icon: CheckCircle2 },
                { label: "Privacy-first — no patient records in enquiry forms", icon: HeartHandshake },
                { label: "Built for speed, 60+ FPS & WebGL fallback", icon: Zap },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="flex items-start gap-2.5 rounded-2xl bg-medical-grey border border-slate-200/80 p-3.5 text-xs font-medium text-navy-800"
                  >
                    <Icon className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                    <span>{item.label}</span>
                  </div>
                );
              })}
            </div>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-full bg-navy-900 hover:bg-teal-700 text-white px-5 py-2.5 text-xs font-semibold transition-colors"
              >
                Explore Our Philosophy
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <a
                href="https://xalveriq.vercel.app/industries/pharmacy/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 hover:border-teal-600 px-5 py-2.5 text-xs font-semibold text-navy-800 transition-colors"
              >
                Xalveriq Pharmacy Solutions ↗
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          4. MEDICAL SPECIALITIES + INTERACTIVE BODY GUIDE
      ====================================================== */}
      <section className="py-20 bg-medical-grey border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">
                13 Configurable Departments
              </span>
              <h2 className="mt-2 text-3xl sm:text-4xl font-display font-bold text-navy-900">
                {t.sections.specialitiesTitle}
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-600">
                {t.sections.specialitiesSub}
              </p>
            </div>
            <Link
              href="/departments"
              className="shrink-0 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-navy-900"
            >
              {t.sections.viewAll} ({data.departments.length})
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {data.departments.slice(0, 8).map((dept) => (
              <Link
                key={dept.id}
                href={`/departments/${dept.slug}`}
                className="group rounded-3xl bg-white border border-slate-200 p-5 shadow-sm hover:shadow-lg hover:border-cyan-400/60 transition-all flex flex-col gap-3"
              >
                <div className="flex items-center justify-between">
                  <span className="w-11 h-11 rounded-2xl bg-cyan-50 text-teal-700 group-hover:bg-navy-900 group-hover:text-cyan-300 flex items-center justify-center transition-colors">
                    <DepartmentIcon name={dept.iconName} className="w-5 h-5" />
                  </span>
                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                    {dept.contactExtension}
                  </span>
                </div>
                <div>
                  <h3 className="text-base font-display font-bold text-navy-900 group-hover:text-teal-700 transition-colors">
                    {deptLabel(dept)}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed line-clamp-2">
                    {dept.shortDescription}
                  </p>
                </div>
                <span className="mt-auto pt-2 inline-flex items-center gap-1 text-xs font-semibold text-teal-700">
                  {t.sections.learnMore}
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
              </Link>
            ))}
          </div>

          {/* Interactive Human Body Anatomy Navigation */}
          <BodyAnatomyExplorer departments={data.departments} />
        </div>
      </section>

      {/* =====================================================
          5. OUR DOCTORS & SPECIALISTS (3D TILT CARDS)
      ====================================================== */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">
                Specialist Directory
              </span>
              <h2 className="mt-2 text-3xl sm:text-4xl font-display font-bold text-navy-900">
                {t.sections.doctorsTitle}
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-600">
                {t.sections.doctorsSub}
              </p>
            </div>
            <Link
              href="/doctors"
              className="shrink-0 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-navy-900"
            >
              Browse Full Directory
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {data.doctors.slice(0, 3).map((doc) => (
              <DoctorTiltCard key={doc.id} doctor={doc} />
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================
          6. SCROLL STORYTELLING CHAPTER (GSAP + Native Scroll)
      ====================================================== */}
      <ScrollStoryChapter />

      {/* =====================================================
          7 & 8. FACILITIES & INTERACTIVE FLOOR PLAN
      ====================================================== */}
      <section className="py-20 bg-medical-grey">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">
                Infrastructure
              </span>
              <h2 className="mt-2 text-3xl sm:text-4xl font-display font-bold text-navy-900">
                {t.sections.facilitiesTitle}
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-600">
                {t.sections.facilitiesSub}
              </p>
            </div>
            <Link
              href="/facilities"
              className="shrink-0 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-navy-900"
            >
              Explore All Facilities
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {data.facilities.slice(0, 4).map((fac) => (
              <div
                key={fac.id}
                className="group rounded-3xl bg-white border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl transition-all flex flex-col"
              >
                <div className="relative aspect-[16/10] bg-navy-900 overflow-hidden">
                  <Image
                    src={fac.imageUrl}
                    alt={fac.title}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-3 left-3 rounded-full bg-navy-900/80 backdrop-blur-md px-2.5 py-1 text-[10px] font-semibold text-cyan-300">
                    {fac.floorZone}
                  </span>
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <h3 className="text-base font-display font-bold text-navy-900">
                    {fac.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-600 leading-relaxed flex-1">
                    {fac.summary}
                  </p>
                  <p className="mt-3 text-[11px] font-semibold text-teal-700">
                    {fac.availabilityLabel}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <FloorPlanExplorer />
        </div>
      </section>

      {/* =====================================================
          9. WHY CHOOSE US + PATIENT EXPERIENCE JOURNEY
      ====================================================== */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">
              Built for Trust &amp; Clarity
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-display font-bold text-navy-900">
              Patient Experience Journey
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                step: "01",
                title: "Discover & Verify",
                desc: "Browse configurable departments, consultation days, and facilities in English, Hindi, or Marathi.",
              },
              {
                step: "02",
                title: "Request a Slot",
                desc: "Submit a quick non-sensitive appointment request and get an instant unique reference number.",
              },
              {
                step: "03",
                title: "Reception Confirms",
                desc: "Front desk reviews live doctor availability and confirms your slot via phone or WhatsApp.",
              },
              {
                step: "04",
                title: "Pharmacy & Follow-up",
                desc: "Check published medicine availability before visiting the counter via search or QR poster.",
              },
            ].map((j) => (
              <div
                key={j.step}
                className="rounded-3xl bg-medical-grey border border-slate-200 p-6 hover:border-cyan-400/60 transition-colors"
              >
                <span className="font-mono text-xs font-bold text-teal-700 bg-teal-50 border border-teal-200 px-2.5 py-1 rounded-full">
                  Step {j.step}
                </span>
                <h3 className="mt-4 text-lg font-display font-bold text-navy-900">
                  {j.title}
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {j.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================
          10. PHARMACY DISCOVERY INTEGRATION
      ====================================================== */}
      <section className="py-20 bg-gradient-to-br from-navy-900 via-[#0a2538] to-[#0b3d3b] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-400/20 border border-teal-300/40 px-3 py-1 text-xs font-semibold text-teal-200">
              <Pill className="w-3.5 h-3.5" />
              Powered by Xalveriq Pharmacy Discovery
            </span>
            <h2 className="text-3xl sm:text-4xl font-display font-bold tracking-tight">
              {t.sections.pharmacyTitle}
            </h2>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              {t.sections.pharmacySub}
            </p>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-200">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal-300 shrink-0" />
                Drug licence &amp; registered pharmacist disclosure fields
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal-300 shrink-0" />
                Hospital PTR / PTC price readiness with approval versioning
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal-300 shrink-0" />
                No online medicine sales, Rx uploads, or dosage advice
              </li>
            </ul>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/pharmacy"
                className="inline-flex items-center gap-2 rounded-full bg-teal-400 hover:bg-teal-300 text-navy-950 px-5 py-3 text-xs font-bold transition-colors"
              >
                Open Full Catalogue
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/pharmacy#qr-poster"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 hover:bg-white/10 text-white px-5 py-3 text-xs font-semibold transition-colors"
              >
                <QrCode className="w-4 h-4" />
                Counter QR Poster
              </Link>
            </div>
          </div>

          {/* Live Medicine Search Preview */}
          <div className="lg:col-span-7 glass-dark rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="relative">
              <Search className="w-4 h-4 text-cyan-300 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={pharmacyQuery}
                onChange={(e) => setPharmacyQuery(e.target.value)}
                placeholder="Search sample medicine or active composition..."
                aria-label="Preview pharmacy search"
                className="w-full rounded-full bg-navy-950/70 border border-white/20 pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-cyan-400 outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {previewMedicines.map((med) => (
                <div
                  key={med.id}
                  className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-1.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-white">{med.name}</h3>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        med.stockStatus === "available"
                          ? "bg-emerald-400/20 text-emerald-300"
                          : med.stockStatus === "low_stock"
                          ? "bg-amber-400/20 text-amber-300"
                          : med.stockStatus === "out_of_stock"
                          ? "bg-rose-400/20 text-rose-300"
                          : "bg-sky-400/20 text-sky-300"
                      }`}
                    >
                      {med.stockStatus.replace(/_/g, " ")}
                    </span>
                  </div>
                  <p className="text-[11px] text-cyan-200">{med.composition} · {med.strength}</p>
                  <p className="text-[11px] text-slate-400">
                    {med.category} · {med.packSize}
                  </p>
                </div>
              ))}
              {previewMedicines.length === 0 && (
                <p className="text-xs text-slate-300 col-span-2 py-4 text-center">
                  No sample medicine matched &ldquo;{pharmacyQuery}&rdquo;.
                </p>
              )}
            </div>
            <p className="text-[11px] text-amber-200/80">
              Fictional demonstration stock list. Confirm availability with the pharmacy
              counter before visiting.
            </p>
          </div>
        </div>
      </section>

      {/* =====================================================
          11. APPOINTMENT BOOKING DESK
      ====================================================== */}
      <section id="book-appointment" className="py-20 bg-medical-grey">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-24">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">
              Patient Desk
            </span>
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-navy-900">
              {t.sections.appointmentTitle}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {t.sections.appointmentSub}
            </p>
            <div className="rounded-2xl bg-navy-900 text-white p-5 space-y-3">
              <div className="flex items-center gap-2.5 text-cyan-300">
                <Bot className="w-5 h-5" />
                <span className="text-sm font-display font-bold">
                  Need guidance picking a department?
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Tap the floating <strong>Care AI</strong> orb in the bottom-right corner
                for safe, approved-knowledge navigation or call our reception desk.
              </p>
              <a
                href={`tel:${data.settings.primaryPhone.replace(/\s/g, "")}`}
                className="inline-flex items-center gap-2 text-xs font-semibold text-white hover:text-cyan-300"
              >
                <Phone className="w-3.5 h-3.5" />
                {data.settings.primaryPhone}
              </a>
            </div>
            <Link
              href="/appointments#status-lookup"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:underline"
            >
              Already requested? Check status by reference number →
            </Link>
          </div>

          <div className="lg:col-span-7">
            <AppointmentForm
              departments={data.departments}
              doctors={data.doctors}
              branches={data.branches}
              compact
            />
          </div>
        </div>
      </section>

      {/* =====================================================
          12. VERIFIED TESTIMONIALS POLICY (HONEST SHOWCASE)
      ====================================================== */}
      <section className="py-14 bg-white border-y border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-[11px] font-semibold text-slate-700">
            <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
            Trust &amp; Honesty Standard
          </span>
          <h2 className="text-2xl font-display font-bold text-navy-900">
            Verified Patient Feedback Only
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            In keeping with Xalveriq’s healthcare authenticity guidelines, fabricated
            patient testimonials, star ratings, and unverified accreditation badges are
            intentionally omitted. Genuine patient reviews appear here once approved and
            supplied by the onboarded hospital.
          </p>
        </div>
      </section>

      {/* =====================================================
          13. FREQUENTLY ASKED QUESTIONS
      ====================================================== */}
      <section id="faq" className="py-20 bg-medical-grey">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">
              Helpful Answers
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-display font-bold text-navy-900">
              {t.sections.faqTitle}
            </h2>
          </div>

          <div className="space-y-3">
            {data.faqs.map((faq) => {
              const isOpen = openFaq === faq.id;
              const q =
                locale === "hi" && faq.questionHi
                  ? faq.questionHi
                  : locale === "mr" && faq.questionMr
                  ? faq.questionMr
                  : faq.question;
              const a =
                locale === "hi" && faq.answerHi
                  ? faq.answerHi
                  : locale === "mr" && faq.answerMr
                  ? faq.answerMr
                  : faq.answer;

              return (
                <div
                  key={faq.id}
                  className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-sm"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? "" : faq.id)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors"
                  >
                    <span className="text-sm sm:text-base font-display font-semibold text-navy-900">
                      {q}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-teal-600 shrink-0 transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                      {a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================
          14. CONTACT & LOCATION STRIP
      ====================================================== */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="rounded-3xl bg-medical-grey border border-slate-200 p-6 flex items-start gap-4">
            <MapPin className="w-6 h-6 text-teal-700 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-display font-bold text-navy-900">Location</h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                {data.settings.address}, {data.settings.cityState}
              </p>
              <a
                href={data.settings.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-block text-xs font-semibold text-teal-700 hover:underline"
              >
                Open Directions ↗
              </a>
            </div>
          </div>
          <div className="rounded-3xl bg-medical-grey border border-slate-200 p-6 flex items-start gap-4">
            <Clock className="w-6 h-6 text-cyan-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-display font-bold text-navy-900">Opening Hours</h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                {data.settings.openingHours}
              </p>
              <p className="mt-2 text-xs text-slate-500">
                Verify live emergency status before visiting.
              </p>
            </div>
          </div>
          <div className="rounded-3xl bg-medical-grey border border-slate-200 p-6 flex items-start gap-4">
            <Phone className="w-6 h-6 text-electric-500 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-display font-bold text-navy-900">Direct Desk</h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                <a href={`tel:${data.settings.primaryPhone.replace(/\s/g, "")}`} className="hover:text-teal-700 font-medium">
                  {data.settings.primaryPhone}
                </a>
                {data.settings.email && (
                  <>
                    <br />
                    <a href={`mailto:${data.settings.email}`} className="hover:text-teal-700 break-all">
                      {data.settings.email}
                    </a>
                  </>
                )}
              </p>
              <Link href="/contact" className="mt-2 inline-block text-xs font-semibold text-teal-700 hover:underline">
                Send Enquiry →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
