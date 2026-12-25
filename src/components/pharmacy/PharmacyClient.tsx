"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import {
  AlertTriangle,
  Download,
  ExternalLink,
  Phone,
  Pill,
  Printer,
  QrCode,
  Search,
  Shield,
  ShieldCheck,
} from "lucide-react";
import type { HospitalSettings, PharmacyMedicine } from "@/lib/types";

export function PharmacyClient({
  medicines,
  settings,
}: {
  medicines: PharmacyMedicine[];
  settings: HospitalSettings;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [stockFilter, setStockFilter] = useState("all");
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [catalogueUrl, setCatalogueUrl] = useState("https://xalveriq.vercel.app/industries/pharmacy/");

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(medicines.map((m) => m.category)))],
    [medicines]
  );

  useEffect(() => {
    const url = `${window.location.origin}/pharmacy`;
    setCatalogueUrl(url);
    QRCode.toDataURL(url, {
      width: 280,
      margin: 2,
      color: { dark: "#071426", light: "#FFFFFF" },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(""));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return medicines.filter((m) => {
      const catOk = category === "All" || m.category === category;
      const stockOk = stockFilter === "all" || m.stockStatus === stockFilter;
      const qOk =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.composition.toLowerCase().includes(q) ||
        m.strength.toLowerCase().includes(q) ||
        m.manufacturer.toLowerCase().includes(q);
      return catOk && stockOk && qOk;
    });
  }, [medicines, query, category, stockFilter]);

  const statusBadge = (s: PharmacyMedicine["stockStatus"]) => {
    switch (s) {
      case "available":
        return "bg-emerald-50 text-emerald-800 border-emerald-200";
      case "low_stock":
        return "bg-amber-50 text-amber-800 border-amber-200";
      case "out_of_stock":
        return "bg-rose-50 text-rose-800 border-rose-200";
      default:
        return "bg-sky-50 text-sky-800 border-sky-200";
    }
  };

  return (
    <div className="pt-24 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
      {/* Hero */}
      <div className="rounded-3xl bg-gradient-to-br from-navy-900 via-[#0a2538] to-[#0e5a53] text-white p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-8 space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-400/20 border border-teal-300/40 px-3 py-1 text-xs font-semibold text-teal-200">
            <Pill className="w-3.5 h-3.5" />
            Xalveriq Pharmacy Discovery Integration
          </span>
          <h1 className="text-3xl sm:text-5xl font-display font-bold tracking-tight">
            Check Medicine Availability Before You Visit.
          </h1>
          <p className="text-sm sm:text-base text-slate-200 max-w-2xl leading-relaxed">
            Search the latest published hospital pharmacy list by brand name, active
            composition, strength, or category. Online purchasing, prescription uploads,
            and dosage advice are intentionally excluded.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <a
              href={`tel:${settings.primaryPhone.replace(/\s/g, "")}`}
              className="inline-flex items-center gap-2 rounded-full bg-teal-400 hover:bg-teal-300 text-navy-950 px-5 py-2.5 text-xs font-bold transition-colors"
            >
              <Phone className="w-3.5 h-3.5" />
              Call Counter: {settings.primaryPhone}
            </a>
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 px-5 py-2.5 text-xs font-semibold text-white transition-colors"
            >
              <Shield className="w-3.5 h-3.5" />
              Owner Dashboard
            </Link>
            <a
              href="https://xalveriq.vercel.app/industries/pharmacy/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-200 hover:text-white px-2 py-2"
            >
              Pharmacy Plans <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
        <div className="lg:col-span-4 rounded-2xl bg-navy-950/60 border border-white/15 p-5 space-y-2.5 text-xs">
          <p className="font-semibold text-amber-300 flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            Demonstration Stock Notice
          </p>
          <p className="text-slate-300 leading-relaxed">
            All medicine names, manufacturers, and prices shown below are fictional
            demonstration records. Last reviewed:{" "}
            <strong className="text-white">
              {new Date(settings.stockLastReviewedAt).toLocaleString("en-IN", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </strong>
          </p>
          <p className="text-slate-400">Confirm live stock &amp; approved MRP/PTR/PTC at counter.</p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="rounded-3xl bg-medical-grey border border-slate-200 p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-3 no-print">
        <div className="md:col-span-6 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by medicine name, composition, or strength..."
            aria-label="Search medicines and compositions"
            className="w-full rounded-full bg-white border border-slate-300 pl-10 pr-4 py-2.5 text-sm text-navy-900 focus:border-cyan-500 outline-none"
          />
        </div>
        <div className="md:col-span-3">
          <select
            aria-label="Filter by medicine category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-full bg-white border border-slate-300 px-4 py-2.5 text-sm text-navy-900 focus:border-cyan-500 outline-none"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-3">
          <select
            aria-label="Filter by stock status"
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value)}
            className="w-full rounded-full bg-white border border-slate-300 px-4 py-2.5 text-sm text-navy-900 focus:border-cyan-500 outline-none"
          >
            <option value="all">All Stock Statuses</option>
            <option value="available">Available</option>
            <option value="low_stock">Low Stock</option>
            <option value="confirm_at_counter">Confirm at Counter</option>
            <option value="out_of_stock">Out of Stock</option>
          </select>
        </div>
      </div>

      {/* Responsive Medicine Table */}
      <div className="rounded-3xl bg-white border border-slate-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-medical-grey border-b border-slate-200 text-slate-600 text-xs uppercase tracking-wider">
                <th className="py-3.5 px-4 font-semibold">Medicine &amp; Composition</th>
                <th className="py-3.5 px-4 font-semibold">Category</th>
                <th className="py-3.5 px-4 font-semibold">Pack / Strength</th>
                <th className="py-3.5 px-4 font-semibold">Availability</th>
                <th className="py-3.5 px-4 font-semibold">Sample Prices (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-4 px-4">
                    <p className="font-display font-bold text-navy-900">
                      {m.name}{" "}
                      <span className="font-normal text-xs text-slate-500">
                        ({m.dosageForm})
                      </span>
                    </p>
                    <p className="text-xs text-teal-700 mt-0.5">
                      Active: {m.composition}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">{m.manufacturer}</p>
                    {m.requiresPrescriptionNote && (
                      <span className="inline-block mt-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                        Valid prescription required at counter
                      </span>
                    )}
                  </td>
                  <td className="py-4 px-4 text-xs text-slate-700 whitespace-nowrap">
                    {m.category}
                  </td>
                  <td className="py-4 px-4 text-xs text-slate-700 whitespace-nowrap">
                    <span className="font-semibold text-navy-900">{m.strength}</span>
                    <br />
                    {m.packSize}
                  </td>
                  <td className="py-4 px-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-bold ${statusBadge(
                        m.stockStatus
                      )}`}
                    >
                      {m.stockStatus.replace(/_/g, " ")}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-xs text-slate-700 whitespace-nowrap">
                    {m.priceApproved ? (
                      <div>
                        <p>MRP: <strong>₹{m.mrpInr?.toFixed(2)}</strong></p>
                        {m.ptrInr !== null && <p>PTR: ₹{m.ptrInr.toFixed(2)}</p>}
                        {m.ptcInr !== null && <p>PTC: ₹{m.ptcInr.toFixed(2)}</p>}
                      </div>
                    ) : (
                      <span className="text-amber-700 font-medium">
                        Demo · Pending approval
                        {m.mrpInr !== null && (
                          <span className="block text-[11px] text-slate-400">
                            (Sample MRP ₹{m.mrpInr.toFixed(2)})
                          </span>
                        )}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-sm text-slate-500">
                    No medicines match &ldquo;{query}&rdquo;. Try searching a generic salt
                    like <em>Paracetamol</em> or <em>Amoxicillin</em>.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Disclosures & Counter QR Poster */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Maharashtra State FDA Disclosures Framework */}
        <div className="lg:col-span-7 rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2 text-teal-700 text-xs font-semibold uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4" />
            Pharmacy Disclosure Readiness
          </div>
          <h2 className="text-2xl font-display font-bold text-navy-900">
            Licence, Pharmacist &amp; PTR/PTC Disclosures
          </h2>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-medical-grey rounded-2xl p-5 border border-slate-200">
            <div>
              <dt className="text-slate-500">Drug Licence Number</dt>
              <dd className="font-mono font-bold text-navy-900 mt-0.5">
                {settings.pharmacyLicenceNumber}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Licence Type</dt>
              <dd className="font-semibold text-navy-900 mt-0.5">
                {settings.pharmacyLicenceType}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Licence Holder</dt>
              <dd className="font-semibold text-navy-900 mt-0.5">
                {settings.pharmacyLicenceHolder}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Registered Pharmacist</dt>
              <dd className="font-semibold text-navy-900 mt-0.5">
                {settings.pharmacistName}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">State Council Registration</dt>
              <dd className="font-mono font-bold text-navy-900 mt-0.5">
                {settings.pharmacistRegistration}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Qualification</dt>
              <dd className="font-semibold text-navy-900 mt-0.5">
                {settings.pharmacistQualification}
              </dd>
            </div>
          </dl>
          <p className="text-xs text-slate-500">
            Hospital pharmacy pricing fields (PTR / PTC) are displayed publicly only once
            approved by the designated Rate Approver in the Admin Dashboard. Independent
            software provider — not government-affiliated.
          </p>
        </div>

        {/* Printable Counter QR Code Poster */}
        <div
          id="qr-poster"
          className="lg:col-span-5 rounded-3xl bg-white border-2 border-navy-900/15 p-6 sm:p-8 text-center space-y-4 shadow-lg print-only-poster"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 border border-teal-200 px-3 py-1 text-xs font-semibold text-teal-800">
            <QrCode className="w-3.5 h-3.5" />
            Printable Counter QR Poster
          </span>
          <h3 className="text-xl font-display font-bold text-navy-900">
            Scan to Check Medicine Availability
          </h3>
          <div className="mx-auto w-52 h-52 rounded-2xl bg-medical-grey border border-slate-200 flex items-center justify-center p-2">
            {qrDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={qrDataUrl}
                alt="QR code opening the pharmacy medicine catalogue"
                className="w-full h-full object-contain"
              />
            ) : (
              <QrCode className="w-16 h-16 text-slate-400" />
            )}
          </div>
          <p className="text-[11px] font-mono text-slate-500 break-all">{catalogueUrl}</p>
          <div className="flex flex-wrap justify-center gap-2 no-print">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-full bg-navy-900 hover:bg-teal-700 text-white px-4 py-2 text-xs font-semibold transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              Print Poster
            </button>
            {qrDataUrl && (
              <a
                href={qrDataUrl}
                download="xalveriq-pharmacy-qr.png"
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 hover:bg-slate-50 text-navy-900 px-4 py-2 text-xs font-semibold transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                Download PNG
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
