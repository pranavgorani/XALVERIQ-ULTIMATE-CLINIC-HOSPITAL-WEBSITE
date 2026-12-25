import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export default function PrivacyPage() {
  return (
    <div className="pt-24 pb-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      <div className="space-y-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 border border-teal-200 px-3 py-1 text-xs font-semibold text-teal-800">
          <ShieldCheck className="w-3.5 h-3.5" />
          Privacy &amp; Data Standards
        </span>
        <h1 className="text-4xl font-display font-bold text-navy-900">
          Privacy Policy, Consent &amp; Retention Notes
        </h1>
        <p className="text-sm text-slate-600">
          This document describes the privacy controls implemented in this XALVERIQ
          Clinic &amp; Hospital showcase. Legal and clinical privacy review by qualified
          counsel is required before production launch with real patients.
        </p>
      </div>

      <div className="space-y-6 text-sm text-slate-700 leading-relaxed">
        <section className="rounded-2xl bg-medical-grey border border-slate-200 p-6 space-y-2">
          <h2 className="text-lg font-display font-bold text-navy-900">
            1. Data Minimization &amp; No Medical Record Storage
          </h2>
          <p>
            Public appointment and contact forms collect only essential scheduling
            details (name, phone number, optional email, preferred department/doctor/slot,
            and optional non-sensitive visit note). Diagnoses, lab reports, prescriptions,
            and electronic medical records are explicitly excluded from this website MVP.
          </p>
        </section>

        <section className="rounded-2xl bg-medical-grey border border-slate-200 p-6 space-y-2">
          <h2 className="text-lg font-display font-bold text-navy-900">
            2. Separated Consents
          </h2>
          <p>
            Contact consent (required so reception can confirm or reschedule your slot) is
            collected separately from optional marketing/health-camp update consent.
          </p>
        </section>

        <section className="rounded-2xl bg-medical-grey border border-slate-200 p-6 space-y-2">
          <h2 className="text-lg font-display font-bold text-navy-900">
            3. Zero Patient Details in URLs or Analytics
          </h2>
          <p>
            Appointment status lookups use authenticated <code>POST</code> requests with
            reference number + last 4 digits of phone number rather than query strings.
            No patient identifiers are sent to third-party analytics.
          </p>
        </section>

        <section className="rounded-2xl bg-medical-grey border border-slate-200 p-6 space-y-2">
          <h2 className="text-lg font-display font-bold text-navy-900">
            4. Suggested Retention &amp; Deletion Schedule
          </h2>
          <p>
            Enquiry records and pending requests should be reviewed and purged periodically
            (for example, 90–180 days after resolution or upon patient deletion request),
            in accordance with applicable Indian DPDP Act requirements once legally
            configured by the hospital.
          </p>
        </section>

        <section className="rounded-2xl bg-medical-grey border border-slate-200 p-6 space-y-2">
          <h2 className="text-lg font-display font-bold text-navy-900">
            5. AI Assistant Safety Boundary
          </h2>
          <p>
            XALVERIQ Care AI provides hospital navigation using approved content only. It
            never diagnoses, prescribes medicines, recommends dosages/substitutions, or
            interprets reports. Emergencies are directed immediately to{" "}
            <strong>108 / 112</strong>.
          </p>
        </section>
      </div>

      <Link
        href="/"
        className="inline-flex rounded-full bg-navy-900 text-white px-5 py-2.5 text-xs font-semibold"
      >
        ← Return to Homepage
      </Link>
    </div>
  );
}
