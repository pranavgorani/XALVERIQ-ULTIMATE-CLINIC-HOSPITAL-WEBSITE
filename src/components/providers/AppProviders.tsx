"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TRANSLATIONS, type TranslationPack } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

interface AppContextValue {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: TranslationPack;
  reduceMotion: boolean;
  toggleReduceMotion: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProviders");
  return ctx;
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    try {
      const savedLocale = localStorage.getItem("xvq_locale") as Locale | null;
      if (savedLocale === "en" || savedLocale === "hi" || savedLocale === "mr") {
        setLocaleState(savedLocale);
        document.documentElement.lang = savedLocale;
        document.title = TRANSLATIONS[savedLocale].meta.title;
      }
      const savedMotion = localStorage.getItem("xvq_reduce_motion");
      const osReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const shouldReduce = savedMotion === "true" || (savedMotion === null && osReduced);
      setReduceMotion(shouldReduce);
      document.documentElement.classList.toggle("reduce-motion", shouldReduce);
    } catch {
      // Ignore storage errors in private browsing
    }
  }, []);

  // Sync Lenis smooth scroll with GSAP ScrollTrigger (autoRaf: false per guidelines)
  useEffect(() => {
    if (reduceMotion) return;
    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
      autoRaf: false,
      duration: 1.05,
      smoothWheel: true,
    });

    lenis.on("scroll", ScrollTrigger.update);
    const rafFn = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(rafFn);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(rafFn);
      lenis.destroy();
    };
  }, [reduceMotion]);

  const setLocale = (next: Locale) => {
    setLocaleState(next);
    document.documentElement.lang = next;
    document.title = TRANSLATIONS[next].meta.title;
    try {
      localStorage.setItem("xvq_locale", next);
    } catch {
      // noop
    }
  };

  const toggleReduceMotion = () => {
    setReduceMotion((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle("reduce-motion", next);
      try {
        localStorage.setItem("xvq_reduce_motion", String(next));
      } catch {
        // noop
      }
      return next;
    });
  };

  const value = useMemo(
    () => ({
      locale,
      setLocale,
      t: TRANSLATIONS[locale],
      reduceMotion,
      toggleReduceMotion,
    }),
    [locale, reduceMotion]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
