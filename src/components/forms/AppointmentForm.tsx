"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Loader2,
  ShieldAlert,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import type { Branch, Department, Doctor } from "@/lib/types";

const TIME_SLOTS = [
  "09:00 AM",
  "09:30 AM",
  "10:00 AM",
  "10:30 AM",
  "11:00 AM",
  "11:30 AM",
  "12:00 PM",
  "02:30 PM",
  "03:00 PM",
  "04:00 PM",
  "05:00 PM",
  "06:00 PM",
];

interface AppointmentReceipt {
  referenceNumber: string;
  status: string;
  departmentName: string;
  doctorName: string;
  preferredDate: string;
  preferredTime: string;
  branchName: string;
}

export function AppointmentForm({
  departments,
  doctors,
  branches,
  initialDepartment = "",
  initialDoctor = "",
  compact = false,
}: {
  departments: Department[];
  doctors: Doctor[];
  branches: Branch[];
  initialDepartment?: string;
  initialDoctor?: string;
  compact?: boolean;
}) {
  const { t } = useApp();

  const tomorrow = useMemo(() => {
    const d = new Date(Date.now() + 86400000);
    return d.toISOString().slice(0, 10);
  }, []);

  const [patientName, setPatientName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [departmentSlug, setDepartmentSlug] = useState(
    initialDepartment || departments[0]?.slug || ""
  );
  const [doctorSlug, setDoctorSlug] = useState(initialDoctor || "");
  const [preferredDate, setPreferredDate] = useState(tomorrow);
  const [preferredTime, setPreferredTime] = useState(TIME_SLOTS[2]);
  const [branchName, setBranchName] = useState(branches[0]?.name || "");
  const [reasonNonSensitive, setReasonNonSensitive] = useState("");
  const [consentContact, setConsentContact] = useState(false);
  const [consentMarketing, setConsentMarketing] = useState(false);
  const [honeypot, setHoneypot] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [receipt, setReceipt] = useState<AppointmentReceipt | null>(null);
  const [isDuplicate, setIsDuplicate] = useState(false);

  useEffect(() => {
    if (initialDepartment) setDepartmentSlug(initialDepartment);
  }, [initialDepartment]);

  useEffect(() => {
    if (initialDoctor) setDoctorSlug(initialDoctor);
  }, [initialDoctor]);

  const filteredDoctors = useMemo(
    () => doctors.filter((d) => !departmentSlug || d.departmentSlug === departmentSlug),
    [doctors, departmentSlug]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setFieldErrors({});
    setIsDuplicate(false);

    if (!patientName.trim() || patientName.trim().length < 2) {
      setFieldErrors({ patientName: ["Please enter the patient's full name."] });
      setErrorMsg("Please complete all required fields.");
      return;
    }
    if (!/^[+]?[0-9\s\-()]{10,16}$/.test(phone.trim())) {
      setFieldErrors({ phone: ["Please enter a valid 10-digit phone number."] });
      setErrorMsg("Please enter a valid contact number.");
      return;
    }
    if (!consentContact) {
      setFieldErrors({
        consentContact: ["Please confirm consent so reception can contact you."],
      });
      setErrorMsg("Consent to contact is required.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientName,
          phone,
          email,
          departmentSlug,
          doctorSlug,
          preferredDate,
          preferredTime,
          branchName,
          reasonNonSensitive,
          consentContact,
          consentMarketing,
          website: honeypot,
        }),
      });
      const data = await res.json();

      if (res.status === 409 && data.appointment) {
        setIsDuplicate(true);
        setReceipt(data.appointment);
        return;
      }

      if (!res.ok) {
        setErrorMsg(data.error || "Could not submit request. Please review your details.");
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        return;
      }

      setReceipt(data.appointment);
    } catch {
      setErrorMsg("Network error. Please retry or call reception directly.");
    } finally {
      setSubmitting(false);
    }
  };

  if (receipt) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-3xl bg-white border border-teal-200 p-6 sm:p-8 shadow-lg space-y-5"
      >
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
            {isDuplicate ? (
              <Clock className="w-6 h-6 text-amber-600" />
            ) : (
              <CheckCircle2 className="w-6 h-6" />
            )}
          </div>
          <div>
            <h3 className="text-xl font-display font-bold text-navy-900">
              {isDuplicate
                ? "Duplicate Request Prevented"
                : "Appointment Request Received"}
            </h3>
            <p className="mt-1 text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 font-medium">
              {t.appointmentForm.pendingNote}
            </p>
          </div>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm bg-medical-grey rounded-2xl p-4 border border-slate-200">
          <div>
            <dt className="text-xs text-slate-500">{t.appointmentForm.refLabel}</dt>
            <dd
              data-testid="appointment-ref"
              className="font-mono font-bold text-navy-900 text-base"
            >
              {receipt.referenceNumber}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">{t.appointmentForm.statusLabel}</dt>
            <dd className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 text-amber-900 px-2.5 py-0.5 text-xs font-bold mt-0.5">
              {t.statusLabels[receipt.status] || receipt.status}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Department</dt>
            <dd className="font-semibold text-navy-900">{receipt.departmentName}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Preferred Doctor</dt>
            <dd className="font-semibold text-navy-900">{receipt.doctorName}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Preferred Date &amp; Time</dt>
            <dd className="font-semibold text-navy-900">
              {receipt.preferredDate} · {receipt.preferredTime}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Branch</dt>
            <dd className="font-semibold text-navy-900">{receipt.branchName}</dd>
          </div>
        </dl>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => {
              setReceipt(null);
              setPatientName("");
              setReasonNonSensitive("");
              setConsentContact(false);
            }}
            className="rounded-full bg-navy-900 hover:bg-teal-700 text-white px-5 py-2.5 text-xs font-semibold transition-colors"
          >
            Submit Another Request
          </button>
          <a
            href={`https://wa.me/919876543210?text=${encodeURIComponent(
              `Hello, I submitted appointment request ${receipt.referenceNumber} for ${receipt.departmentName} on ${receipt.preferredDate} at ${receipt.preferredTime}. Please advise on confirmation.`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-teal-600 text-teal-800 hover:bg-teal-50 px-5 py-2.5 text-xs font-semibold transition-colors"
          >
            Follow up on WhatsApp
          </a>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xl shadow-slate-200/50 space-y-5"
    >
      {/* Privacy Reminder */}
      <div className="rounded-2xl bg-sky-50 border border-sky-200/80 px-4 py-3 text-xs text-sky-900 flex items-start gap-2.5">
        <ShieldAlert className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
        <span>
          Online slot requests are reviewed by reception before confirmation.{" "}
          <strong>Do not enter diagnoses, test results, or prescriptions.</strong>
        </span>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs sm:text-sm text-rose-800 flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Honeypot trap */}
      <div className="hidden" aria-hidden="true">
        <label>
          Website
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
          />
        </label>
      </div>

      <div className={`grid grid-cols-1 ${compact ? "sm:grid-cols-2" : "md:grid-cols-2"} gap-4`}>
        <div>
          <label htmlFor="apt-name" className="block text-xs font-semibold text-navy-900 mb-1.5">
            {t.appointmentForm.patientName} *
          </label>
          <input
            id="apt-name"
            name="patientName"
            type="text"
            required
            value={patientName}
            onChange={(e) => setPatientName(e.target.value)}
            placeholder="e.g. Rohan Sharma"
            className="w-full rounded-xl bg-medical-grey border border-slate-300 px-3.5 py-2.5 text-sm text-navy-900 focus:bg-white focus:border-cyan-500 outline-none"
          />
          {fieldErrors.patientName && (
            <p className="mt-1 text-xs text-rose-600">{fieldErrors.patientName[0]}</p>
          )}
        </div>

        <div>
          <label htmlFor="apt-phone" className="block text-xs font-semibold text-navy-900 mb-1.5">
            {t.appointmentForm.phone} *
          </label>
          <input
            id="apt-phone"
            name="phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="e.g. 9876543210"
            className="w-full rounded-xl bg-medical-grey border border-slate-300 px-3.5 py-2.5 text-sm text-navy-900 focus:bg-white focus:border-cyan-500 outline-none"
          />
          {fieldErrors.phone && (
            <p className="mt-1 text-xs text-rose-600">{fieldErrors.phone[0]}</p>
          )}
        </div>

        <div>
          <label htmlFor="apt-email" className="block text-xs font-semibold text-navy-900 mb-1.5">
            {t.appointmentForm.email}
          </label>
          <input
            id="apt-email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            className="w-full rounded-xl bg-medical-grey border border-slate-300 px-3.5 py-2.5 text-sm text-navy-900 focus:bg-white focus:border-cyan-500 outline-none"
          />
        </div>

        <div>
          <label htmlFor="apt-branch" className="block text-xs font-semibold text-navy-900 mb-1.5">
            {t.appointmentForm.branch}
          </label>
          <select
            id="apt-branch"
            value={branchName}
            onChange={(e) => setBranchName(e.target.value)}
            className="w-full rounded-xl bg-medical-grey border border-slate-300 px-3.5 py-2.5 text-sm text-navy-900 focus:bg-white focus:border-cyan-500 outline-none"
          >
            {branches.map((b) => (
              <option key={b.id} value={b.name}>
                {b.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="apt-dept" className="block text-xs font-semibold text-navy-900 mb-1.5">
            {t.appointmentForm.department} *
          </label>
          <select
            id="apt-dept"
            required
            value={departmentSlug}
            onChange={(e) => {
              setDepartmentSlug(e.target.value);
              setDoctorSlug("");
            }}
            className="w-full rounded-xl bg-medical-grey border border-slate-300 px-3.5 py-2.5 text-sm text-navy-900 focus:bg-white focus:border-cyan-500 outline-none"
          >
            {departments.map((d) => (
              <option key={d.id} value={d.slug}>
                {d.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="apt-doctor" className="block text-xs font-semibold text-navy-900 mb-1.5">
            {t.appointmentForm.doctor}
          </label>
          <select
            id="apt-doctor"
            value={doctorSlug}
            onChange={(e) => setDoctorSlug(e.target.value)}
            className="w-full rounded-xl bg-medical-grey border border-slate-300 px-3.5 py-2.5 text-sm text-navy-900 focus:bg-white focus:border-cyan-500 outline-none"
          >
            <option value="">Any available specialist</option>
            {filteredDoctors.map((d) => (
              <option key={d.id} value={d.slug}>
                {d.fullName}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="apt-date" className="block text-xs font-semibold text-navy-900 mb-1.5">
            {t.appointmentForm.date} *
          </label>
          <input
            id="apt-date"
            type="date"
            required
            min={new Date().toISOString().slice(0, 10)}
            value={preferredDate}
            onChange={(e) => setPreferredDate(e.target.value)}
            className="w-full rounded-xl bg-medical-grey border border-slate-300 px-3.5 py-2.5 text-sm text-navy-900 focus:bg-white focus:border-cyan-500 outline-none"
          />
          {fieldErrors.preferredDate && (
            <p className="mt-1 text-xs text-rose-600">{fieldErrors.preferredDate[0]}</p>
          )}
        </div>

        <div>
          <label htmlFor="apt-time" className="block text-xs font-semibold text-navy-900 mb-1.5">
            {t.appointmentForm.time} *
          </label>
          <select
            id="apt-time"
            required
            value={preferredTime}
            onChange={(e) => setPreferredTime(e.target.value)}
            className="w-full rounded-xl bg-medical-grey border border-slate-300 px-3.5 py-2.5 text-sm text-navy-900 focus:bg-white focus:border-cyan-500 outline-none"
          >
            {TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="apt-reason" className="block text-xs font-semibold text-navy-900 mb-1.5">
          {t.appointmentForm.reason}
        </label>
        <textarea
          id="apt-reason"
          rows={2}
          maxLength={300}
          value={reasonNonSensitive}
          onChange={(e) => setReasonNonSensitive(e.target.value)}
          placeholder="e.g. First-time consultation or routine checkup enquiry"
          className="w-full rounded-xl bg-medical-grey border border-slate-300 px-3.5 py-2.5 text-sm text-navy-900 focus:bg-white focus:border-cyan-500 outline-none"
        />
        <p className="mt-1 text-[11px] text-slate-500">{t.appointmentForm.reasonHint}</p>
      </div>

      {/* Separated Consents */}
      <div className="space-y-2.5 pt-1">
        <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-700">
          <input
            type="checkbox"
            checked={consentContact}
            onChange={(e) => setConsentContact(e.target.checked)}
            className="mt-0.5 rounded border-slate-300 text-teal-600 focus:ring-cyan-400"
          />
          <span>{t.appointmentForm.consentContact} *</span>
        </label>
        {fieldErrors.consentContact && (
          <p className="text-xs text-rose-600">{fieldErrors.consentContact[0]}</p>
        )}

        <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-600">
          <input
            type="checkbox"
            checked={consentMarketing}
            onChange={(e) => setConsentMarketing(e.target.checked)}
            className="mt-0.5 rounded border-slate-300 text-teal-600 focus:ring-cyan-400"
          />
          <span>{t.appointmentForm.consentMarketing}</span>
        </label>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-navy-900 via-navy-800 to-teal-700 hover:brightness-110 text-white px-7 py-3.5 text-sm font-bold shadow-lg shadow-navy-900/20 disabled:opacity-60 transition-all"
      >
        {submitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            {t.appointmentForm.submitting}
          </>
        ) : (
          <>
            <CalendarCheck className="w-4 h-4 text-cyan-300" />
            {t.appointmentForm.submit}
          </>
        )}
      </button>
    </form>
  );
}
