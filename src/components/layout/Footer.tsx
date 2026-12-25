"use client";

import Link from "next/link";
import { MapPin, Phone, ShieldAlert, Sparkles } from "lucide-react";
import { XalveriqLogo } from "@/components/brand/XalveriqLogo";
import { useApp } from "@/components/providers/AppProviders";

export function Footer() {
  const { t, reduceMotion, toggleReduceMotion } = useApp();
  const configuredEmail = process.env.NEXT_PUBLIC_HOSPITAL_EMAIL?.trim() || "";

  return (
    <footer className="bg-navy-900 text-slate-200 border-t border-white/10 no-print">
      {/* Emergency Awareness Strip */}
      <div className="bg-rose-950/60 border-b border-rose-500/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
          <p className="flex items-center gap-2 text-rose-100">
            <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{t.sections.emergencyBanner}</span>
          </p>
          <a
            href="tel:108"
            className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/90 hover:bg-rose-500 px-3.5 py-1.5 text-xs font-bold text-white transition-colors shrink-0"
          >
            <Phone className="w-3.5 h-3.5" />
            Call 108 / 112
          </a>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Brand column */}
        <div className="space-y-4">
          <Link href="/" aria-label="XALVERIQ Home" className="inline-block">
            <XalveriqLogo variant="light" showSubtitle size="lg" />
          </Link>
          <p className="text-sm text-slate-300 leading-relaxed">{t.footer.tagline}</p>
          <p className="text-xs text-amber-300/90 bg-amber-500/10 border border-amber-400/25 rounded-lg px-3 py-2">
            Illustrative Demo Hospital — sample schedules, prices, and doctor profiles
            awaiting verification prior to clinical launch.
          </p>
        </div>

        {/* Explore */}
        <div>
          <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
            {t.footer.quickLinks}
          </h3>
          <ul className="space-y-2.5 text-sm text-slate-300">
            <li><Link href="/about" className="hover:text-cyan-400 transition-colors">{t.nav.about}</Link></li>
            <li><Link href="/departments" className="hover:text-cyan-400 transition-colors">{t.nav.departments}</Link></li>
            <li><Link href="/doctors" className="hover:text-cyan-400 transition-colors">{t.nav.doctors}</Link></li>
            <li><Link href="/facilities" className="hover:text-cyan-400 transition-colors">{t.nav.facilities}</Link></li>
            <li><Link href="/pharmacy" className="hover:text-cyan-400 transition-colors">{t.nav.pharmacy}</Link></li>
          </ul>
        </div>

        {/* Patient Desk */}
        <div>
          <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
            {t.footer.patientDesk}
          </h3>
          <ul className="space-y-2.5 text-sm text-slate-300">
            <li><Link href="/appointments" className="hover:text-cyan-400 transition-colors">{t.nav.appointments}</Link></li>
            <li><Link href="/appointments#status-lookup" className="hover:text-cyan-400 transition-colors">Check Request Status</Link></li>
            <li><Link href="/pharmacy#qr-poster" className="hover:text-cyan-400 transition-colors">Pharmacy QR Poster</Link></li>
            <li><Link href="/contact" className="hover:text-cyan-400 transition-colors">{t.nav.contact}</Link></li>
            <li><Link href="/admin" className="hover:text-cyan-400 transition-colors">Staff / Admin Portal</Link></li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
            {t.sections.contactTitle}
          </h3>
          <ul className="space-y-3 text-sm text-slate-300">
            <li className="flex items-start gap-2.5">
              <a
                href="https://www.google.com/maps/search/?api=1&query=Maharashtra,+India"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open Maharashtra location on Google Maps"
                className="flex items-start gap-2.5 hover:text-cyan-400 transition-colors"
              >
                <MapPin className="w-4 h-4 text-cyan-400 mt-0.5 shrink-0" />
                <span>Maharashtra, India (Exact address pending confirmation)</span>
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-cyan-400 shrink-0" />
              <a href="tel:+919876543210" className="hover:text-cyan-400 transition-colors">
                +91 98765 43210
              </a>
            </li>
            {configuredEmail && (
              <li className="flex items-center gap-2.5">
                <a href={`mailto:${configuredEmail}`} className="hover:text-cyan-400 transition-colors break-all">
                  {configuredEmail}
                </a>
              </li>
            )}
          </ul>
          <div className="mt-4 flex flex-wrap gap-2">
            <a
              href="https://wa.me/919876543210?text=Hi%20Xalveriq%2C%20I%20would%20like%20to%20enquire%20about%20the%20Maharashtra%20Clinic%20%26%20Hospital%20demo."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-teal-500/20 border border-teal-400/40 px-3 py-1.5 text-xs font-semibold text-teal-200 hover:bg-teal-500/30 transition-colors"
            >
              WhatsApp Enquiry
            </a>
            <button
              type="button"
              onClick={toggleReduceMotion}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/5 border border-white/15 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              {t.footer.reduceMotion}: {reduceMotion ? "ON" : "OFF"}
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10 bg-navy-950/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} Xalveriq. {t.footer.rights}</p>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href="https://xalveriq.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-cyan-400 transition-colors"
            >
              Xalveriq Main ↗
            </a>
            <a
              href="https://xalveriq.vercel.app/industries/pharmacy/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-cyan-400 transition-colors"
            >
              Pharmacy Solutions ↗
            </a>
            <Link href="/privacy" className="hover:text-cyan-400 transition-colors">
              {t.footer.privacy}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
