"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";

export function CookieBanner() {
  const { t } = useApp();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("xvq_privacy_consent");
      if (!saved) setVisible(true);
    } catch {
      // noop
    }
  }, []);

  const save = (mode: "essential" | "preferences") => {
    try {
      localStorage.setItem("xvq_privacy_consent", mode);
    } catch {
      // noop
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label={t.cookie.title}
      className="fixed bottom-20 sm:bottom-5 left-4 right-4 sm:right-auto sm:max-w-sm z-50 rounded-2xl bg-navy-900/95 backdrop-blur-xl border border-white/15 px-4 py-3 text-slate-200 shadow-2xl no-print"
    >
      <div className="flex items-start gap-2.5">
        <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
        <div className="space-y-2 text-[11px] leading-relaxed">
          <p className="font-semibold text-white text-xs">{t.cookie.title}</p>
          <p className="text-slate-300">
            {t.cookie.body}{" "}
            <Link href="/privacy" className="text-cyan-400 underline hover:text-cyan-300">
              {t.cookie.learnMore}
            </Link>
          </p>
          <div className="flex flex-wrap gap-2 pt-0.5">
            <button
              type="button"
              onClick={() => save("essential")}
              className="rounded-full bg-white/10 hover:bg-white/20 px-3 py-1.5 text-[11px] font-semibold text-white transition-colors"
            >
              {t.cookie.essential}
            </button>
            <button
              type="button"
              onClick={() => save("preferences")}
              className="rounded-full bg-cyan-400 hover:bg-cyan-300 px-3 py-1.5 text-[11px] font-semibold text-navy-950 transition-colors"
            >
              {t.cookie.accept}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
