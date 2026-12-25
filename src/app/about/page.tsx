import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, HeartHandshake, Lock, ShieldCheck } from "lucide-react";
import { getPublicData, readDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const db = await readDb();
  const { settings, facilities } = getPublicData(db);

  return (
    <div className="pt-24 pb-20">
      {/* Hero Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 border border-teal-200 px-3 py-1 text-xs font-semibold text-teal-800">
            About Us · XALVERIQ Healthcare
          </span>
          <h1 className="text-4xl sm:text-5xl font-display font-bold text-navy-900 tracking-tight leading-tight">
            Modern Healthcare Built on Clarity, Empathy &amp; Integrity.
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            {settings.hospitalName} demonstrates how clinics and multispeciality
            hospitals can deliver an Apple-clean patient journey under the{" "}
            <strong>Xalveriq</strong> ecosystem—connecting departments, specialists,
            reception-verified appointments, and transparent Pharmacy Discovery.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/departments"
              className="inline-flex items-center gap-2 rounded-full bg-navy-900 hover:bg-teal-700 text-white px-5 py-3 text-xs font-semibold transition-colors"
            >
              Browse Departments
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/appointments"
              className="inline-flex items-center gap-2 rounded-full border border-slate-300 hover:border-teal-600 text-navy-900 px-5 py-3 text-xs font-semibold transition-colors"
            >
              Request Appointment
            </Link>
          </div>
        </div>
        <div className="lg:col-span-6">
          <div className="relative rounded-3xl overflow-hidden aspect-[16/11] shadow-2xl border border-slate-200">
            <Image
              src="/images/hospital-exterior.jpg"
              alt="Hospital campus architectural showcase"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* Mission, Vision, Philosophy */}
      <section className="mt-20 bg-medical-grey border-y border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: HeartHandshake,
              title: "Our Mission",
              body: "Remove friction between patients and trustworthy care by keeping department info, schedules, and counter stock availability clear and accessible.",
            },
            {
              icon: ShieldCheck,
              title: "Quality & Safety First",
              body: "Publish only hospital-approved credentials, fees, drug licences, and clinical offerings. No fake accreditations, no unverified claims.",
            },
            {
              icon: Lock,
              title: "Privacy by Design",
              body: "Collect minimal non-sensitive contact details for scheduling only. Patient medical records, diagnoses, and prescriptions are never stored in web enquiries.",
            },
          ].map((c) => {
            const Icon = c.icon;
            return (
              <div key={c.title} className="rounded-3xl bg-white border border-slate-200 p-7 space-y-3 shadow-sm">
                <span className="w-11 h-11 rounded-2xl bg-cyan-50 text-teal-700 flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </span>
                <h2 className="text-xl font-display font-bold text-navy-900">{c.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{c.body}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Infrastructure Highlights */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20">
        <h2 className="text-3xl font-display font-bold text-navy-900 mb-6">
          Infrastructure &amp; Environment
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {facilities.slice(0, 4).map((f) => (
            <div key={f.id} className="rounded-2xl bg-white border border-slate-200 p-5 space-y-2">
              <p className="text-xs font-semibold text-teal-700">{f.floorZone}</p>
              <h3 className="font-display font-bold text-navy-900">{f.title}</h3>
              <ul className="space-y-1 text-xs text-slate-600 pt-1">
                {f.highlights.map((h) => (
                  <li key={h} className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                    {h}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Management Placeholder Note */}
        <div className="mt-12 rounded-3xl bg-navy-900 text-white p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <span className="text-xs font-semibold uppercase tracking-widest text-amber-300">
              Governance &amp; Leadership
            </span>
            <h3 className="text-2xl font-display font-bold">
              Hospital Leadership Information (Supplied on Onboarding)
            </h3>
            <p className="text-sm text-slate-300">
              Names, designations, and registration details of Medical Directors and
              Hospital Trustees are intentionally left unpopulated until supplied and
              approved in writing by the hospital.
            </p>
          </div>
          <Link
            href="/contact"
            className="shrink-0 rounded-full bg-cyan-400 hover:bg-cyan-300 text-navy-950 px-5 py-3 text-xs font-bold transition-colors"
          >
            Contact Xalveriq Team
          </Link>
        </div>
      </section>
    </div>
  );
}
