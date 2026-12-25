"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  CalendarCheck,
  Globe,
  Menu,
  Shield,
  Sparkles,
  X,
} from "lucide-react";
import { XalveriqLogo } from "@/components/brand/XalveriqLogo";
import { useApp } from "@/components/providers/AppProviders";
import type { Locale } from "@/lib/types";

const LOCALES: { code: Locale; label: string }[] = [
  { code: "en", label: "EN" },
  { code: "hi", label: "हिन्दी" },
  { code: "mr", label: "मराठी" },
];

export function Navbar() {
  const pathname = usePathname();
  const { locale, setLocale, t, reduceMotion, toggleReduceMotion } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);

  const isHeroRoute = pathname === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setLangOpen(false);
  }, [pathname]);

  const useDarkChrome = isHeroRoute && !scrolled && !mobileOpen;

  const links = [
    { href: "/", label: t.nav.home },
    { href: "/about", label: t.nav.about },
    { href: "/departments", label: t.nav.departments },
    { href: "/doctors", label: t.nav.doctors },
    { href: "/facilities", label: t.nav.facilities },
    { href: "/pharmacy", label: t.nav.pharmacy },
    { href: "/contact", label: t.nav.contact },
  ];

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        useDarkChrome
          ? "bg-navy-900/35 backdrop-blur-md border-b border-white/10"
          : "bg-white/90 backdrop-blur-xl border-b border-slate-200/80 shadow-sm"
      }`}
    >
      {/* Subtle draft translation notice bar when HI or MR selected */}
      {t.draftNotice && (
        <div className="bg-amber-50 border-b border-amber-200/80 px-4 py-1 text-center text-[11px] font-medium text-amber-900">
          {t.draftNotice}
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 lg:h-[72px] flex items-center justify-between gap-3">
        <Link
          href="/"
          aria-label="XALVERIQ Healthcare Home"
          className="shrink-0 focus-visible:rounded-lg"
        >
          <XalveriqLogo
            variant={useDarkChrome ? "light" : "dark"}
            showSubtitle
            size="md"
          />
        </Link>

        {/* Desktop Navigation */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-1">
          {links.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative px-3 py-2 text-sm font-medium rounded-full transition-colors whitespace-nowrap ${
                  useDarkChrome
                    ? active
                      ? "text-white bg-white/12"
                      : "text-slate-200 hover:text-white hover:bg-white/10"
                    : active
                    ? "text-teal-700 bg-teal-50"
                    : "text-slate-700 hover:text-navy-900 hover:bg-slate-100"
                }`}
              >
                {item.label}
                {active && (
                  <span
                    className={`absolute bottom-0.5 left-1/2 -translate-x-1/2 w-5 h-0.5 rounded-full ${
                      useDarkChrome ? "bg-cyan-400" : "bg-teal-500"
                    }`}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Language Switcher */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setLangOpen((o) => !o)}
              aria-haspopup="listbox"
              aria-expanded={langOpen}
              aria-label="Switch language"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                useDarkChrome
                  ? "border-white/20 text-white hover:bg-white/10"
                  : "border-slate-200 text-navy-800 hover:bg-slate-100"
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{LOCALES.find((l) => l.code === locale)?.label}</span>
            </button>

            {langOpen && (
              <div
                role="listbox"
                aria-label="Select language"
                className="absolute right-0 mt-2 w-32 rounded-xl bg-white border border-slate-200 shadow-xl py-1 z-50"
              >
                {LOCALES.map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    role="option"
                    aria-selected={locale === l.code}
                    onClick={() => {
                      setLocale(l.code);
                      setLangOpen(false);
                    }}
                    className={`w-full text-left px-3.5 py-2 text-xs font-medium transition-colors ${
                      locale === l.code
                        ? "bg-teal-50 text-teal-700 font-semibold"
                        : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <Link
            href="/admin"
            title={t.nav.admin}
            className={`hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
              useDarkChrome
                ? "border-white/20 text-slate-200 hover:text-white hover:bg-white/10"
                : "border-slate-200 text-slate-700 hover:bg-slate-100"
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>{t.nav.admin}</span>
          </Link>

          <Link
            href="/appointments"
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-gradient-to-r from-cyan-400 to-teal-500 text-navy-950 shadow-md shadow-cyan-400/25 hover:brightness-105 active:scale-[0.98] transition-all whitespace-nowrap"
          >
            <CalendarCheck className="w-3.5 h-3.5" />
            <span>{t.nav.bookNow}</span>
          </Link>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className={`lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border transition-colors ${
              useDarkChrome
                ? "border-white/20 text-white hover:bg-white/10"
                : "border-slate-200 text-navy-900 hover:bg-slate-100"
            }`}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden bg-white border-t border-slate-200 px-4 py-4 shadow-xl"
        >
          <div className="flex flex-col gap-1">
            {links.map((item) => {
              const active =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-4 py-2.5 rounded-xl text-sm font-medium ${
                    active
                      ? "bg-teal-50 text-teal-700 font-semibold"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/admin"
              className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2"
            >
              <Shield className="w-4 h-4 text-teal-600" />
              {t.nav.admin}
            </Link>
          </div>
          <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col gap-2">
            <Link
              href="/appointments"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-400 to-teal-500 text-navy-950 text-sm font-bold text-center shadow-sm"
            >
              {t.nav.bookNow}
            </Link>
            <button
              type="button"
              onClick={toggleReduceMotion}
              className="w-full py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 flex items-center justify-center gap-2"
            >
              <Sparkles className="w-3.5 h-3.5 text-teal-600" />
              {t.footer.reduceMotion}: {reduceMotion ? "ON" : "OFF"}
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
