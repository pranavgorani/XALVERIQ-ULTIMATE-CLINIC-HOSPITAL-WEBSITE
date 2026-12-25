"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Search } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";

interface LookupResult {
  referenceNumber: string;
  status: string;
  departmentName: string;
  doctorName: string;
  preferredDate: string;
  preferredTime: string;
  branchName: string;
  updatedAt: string;
}

export function AppointmentLookup() {
  const { t } = useApp();
  const [referenceNumber, setReferenceNumber] = useState("");
  const [phoneLast4, setPhoneLast4] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<LookupResult | null>(null);
  const [newDate, setNewDate] = useState("");
  const [newTime, setNewTime] = useState("10:30 AM");

  const runAction = async (action: "lookup" | "cancel" | "reschedule") => {
    setError("");
    setMessage("");
    setLoading(true);
    try {
      const res = await fetch("/api/appointments/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          referenceNumber: referenceNumber.trim(),
          phoneLast4: phoneLast4.trim(),
          action,
          ...(action === "reschedule"
            ? { newPreferredDate: newDate, newPreferredTime: newTime }
            : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not locate appointment request.");
        setResult(null);
        return;
      }
      setResult(data.appointment);
      setMessage(data.message);
    } catch {
      setError("Network error while checking status.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      id="status-lookup"
      className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-lg space-y-5"
    >
      <div>
        <h2 className="text-2xl font-display font-bold text-navy-900">
          Check Status, Reschedule or Cancel
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 mt-1">
          Verify using your reference number and the last 4 digits of the phone number
          used during submission. No personal details are placed in URLs.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          runAction("lookup");
        }}
        className="grid grid-cols-1 sm:grid-cols-12 gap-3"
      >
        <input
          type="text"
          value={referenceNumber}
          onChange={(e) => setReferenceNumber(e.target.value)}
          placeholder="Reference e.g. XVQ-2026-DEMO01"
          aria-label="Appointment reference number"
          required
          className="sm:col-span-6 rounded-xl bg-medical-grey border border-slate-300 px-3.5 py-2.5 text-sm font-mono text-navy-900 focus:bg-white focus:border-cyan-500 outline-none"
        />
        <input
          type="text"
          value={phoneLast4}
          onChange={(e) => setPhoneLast4(e.target.value.replace(/\D/g, "").slice(0, 4))}
          placeholder="Last 4 digits (e.g. 0001)"
          aria-label="Last 4 digits of phone number"
          maxLength={4}
          required
          className="sm:col-span-3 rounded-xl bg-medical-grey border border-slate-300 px-3.5 py-2.5 text-sm text-navy-900 focus:bg-white focus:border-cyan-500 outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="sm:col-span-3 inline-flex items-center justify-center gap-1.5 rounded-xl bg-navy-900 hover:bg-teal-700 text-white px-4 py-2.5 text-xs font-bold transition-colors disabled:opacity-60"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
          Check Status
        </button>
      </form>

      {error && (
        <div role="alert" className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs text-rose-800 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {message && (
        <div role="status" className="rounded-xl bg-teal-50 border border-teal-200 px-4 py-2.5 text-xs text-teal-900 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {result && (
        <div className="rounded-2xl bg-medical-grey border border-slate-200 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono font-bold text-navy-900">{result.referenceNumber}</span>
            <span className="rounded-full bg-amber-100 text-amber-900 px-3 py-1 text-xs font-bold">
              {t.statusLabels[result.status] || result.status}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700">
            <p><strong>Department:</strong> {result.departmentName}</p>
            <p><strong>Doctor:</strong> {result.doctorName}</p>
            <p><strong>Requested Slot:</strong> {result.preferredDate} · {result.preferredTime}</p>
            <p><strong>Branch:</strong> {result.branchName}</p>
          </div>

          {result.status !== "cancelled" && result.status !== "completed" && (
            <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row sm:items-end gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  New Date
                </label>
                <input
                  type="date"
                  min={new Date().toISOString().slice(0, 10)}
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  New Time
                </label>
                <select
                  value={newTime}
                  onChange={(e) => setNewTime(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                >
                  <option>09:30 AM</option>
                  <option>10:30 AM</option>
                  <option>11:30 AM</option>
                  <option>03:00 PM</option>
                  <option>05:00 PM</option>
                </select>
              </div>
              <button
                type="button"
                disabled={!newDate || loading}
                onClick={() => runAction("reschedule")}
                className="rounded-full bg-teal-700 hover:bg-teal-600 text-white px-4 py-2 text-xs font-semibold disabled:opacity-50"
              >
                Request Reschedule
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => runAction("cancel")}
                className="rounded-full border border-rose-300 text-rose-700 hover:bg-rose-50 px-4 py-2 text-xs font-semibold"
              >
                Cancel Request
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
