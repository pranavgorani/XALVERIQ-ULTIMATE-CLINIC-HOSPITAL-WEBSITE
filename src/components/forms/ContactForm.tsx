"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Send } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";

export function ContactForm() {
  const { t } = useApp();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("General Hospital Enquiry");
  const [message, setMessage] = useState("");
  const [consentContact, setConsentContact] = useState(false);
  const [website, setWebsite] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [refNo, setRefNo] = useState("");

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!consentContact) {
      setError(t.contactPage.errConsent);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          phone,
          email,
          subject,
          message,
          consentContact,
          website,
        }),
      });
      const data = await res.json();
      if (!res.ok && res.status !== 409) {
        setError(data.error || t.contactPage.errNetwork);
        return;
      }
      setRefNo(data.referenceNumber || "ENQ-RECEIVED");
    } catch {
      setError(t.contactPage.errNetwork);
    } finally {
      setLoading(false);
    }
  };

  if (refNo) {
    return (
      <div
        role="status"
        className="rounded-3xl bg-white border border-teal-200 p-8 shadow-lg space-y-3"
      >
        <CheckCircle2 className="w-8 h-8 text-teal-600" />
        <h3 className="text-xl font-display font-bold text-navy-900">
          {t.contactPage.receivedTitle}
        </h3>
        <p className="text-sm text-slate-600">
          {t.contactPage.receivedRef}: <strong className="font-mono text-navy-900">{refNo}</strong>. {t.contactPage.receivedTail}
        </p>
        <button
          type="button"
          onClick={() => {
            setRefNo("");
            setFullName("");
            setMessage("");
            setConsentContact(false);
          }}
          className="rounded-full bg-navy-900 text-white px-5 py-2 text-xs font-semibold"
        >
          {t.contactPage.sendAnother}
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xl shadow-slate-200/50 space-y-4"
    >
      <h2 className="text-2xl font-display font-bold text-navy-900">
        {t.contactPage.formTitle}
      </h2>
      {error && (
        <div role="alert" className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs text-rose-800 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}
      <div className="hidden" aria-hidden="true">
        <input type="text" tabIndex={-1} value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="c-name" className="block text-xs font-semibold text-navy-900 mb-1">
            {t.contactPage.fullName}
          </label>
          <input
            id="c-name"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full rounded-xl bg-medical-grey border border-slate-300 px-3.5 py-2.5 text-sm focus:bg-white focus:border-cyan-500 outline-none"
          />
        </div>
        <div>
          <label htmlFor="c-phone" className="block text-xs font-semibold text-navy-900 mb-1">
            {t.contactPage.phoneLabel}
          </label>
          <input
            id="c-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full rounded-xl bg-medical-grey border border-slate-300 px-3.5 py-2.5 text-sm focus:bg-white focus:border-cyan-500 outline-none"
          />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="c-email" className="block text-xs font-semibold text-navy-900 mb-1">
            {t.contactPage.emailLabel}
          </label>
          <input
            id="c-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl bg-medical-grey border border-slate-300 px-3.5 py-2.5 text-sm focus:bg-white focus:border-cyan-500 outline-none"
          />
        </div>
        <div>
          <label htmlFor="c-subject" className="block text-xs font-semibold text-navy-900 mb-1">
            {t.contactPage.subject}
          </label>
          <select
            id="c-subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full rounded-xl bg-medical-grey border border-slate-300 px-3.5 py-2.5 text-sm focus:bg-white focus:border-cyan-500 outline-none"
          >
            <option value="General Hospital Enquiry">{t.contactPage.subjectGeneral}</option>
            <option value="Pharmacy Discovery Enquiry">{t.contactPage.subjectPharmacy}</option>
            <option value="Hospital Website Quote">{t.contactPage.subjectQuote}</option>
            <option value="Feedback / Accessibility">{t.contactPage.subjectFeedback}</option>
          </select>
        </div>
      </div>
      <div>
        <label htmlFor="c-message" className="block text-xs font-semibold text-navy-900 mb-1">
          {t.contactPage.message}
        </label>
        <textarea
          id="c-message"
          required
          minLength={10}
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full rounded-xl bg-medical-grey border border-slate-300 px-3.5 py-2.5 text-sm focus:bg-white focus:border-cyan-500 outline-none"
        />
      </div>
      <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
        <input
          type="checkbox"
          checked={consentContact}
          onChange={(e) => setConsentContact(e.target.checked)}
          className="mt-0.5 rounded border-slate-300"
        />
        <span>{t.contactPage.consent}</span>
      </label>
      <button
        type="submit"
        disabled={loading}
        className="inline-flex items-center gap-2 rounded-full bg-navy-900 hover:bg-teal-700 text-white px-6 py-3 text-sm font-bold transition-colors disabled:opacity-60"
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        {t.contactPage.sendBtn}
      </button>
    </form>
  );
}
