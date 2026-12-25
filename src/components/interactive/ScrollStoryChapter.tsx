"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  Building2,
  CalendarCheck,
  Microscope,
  Stethoscope,
  Users,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";

const CHAPTERS = [
  {
    id: "hospital",
    step: "01",
    label: "Hospital",
    title: "Calm Architecture Built Around Patient Trust",
    text: "Step into a modern healthcare digital front door that reflects clean facilities, clear directions, and multilingual accessibility from the very first tap.",
    image: "/images/hospital-exterior.jpg",
    href: "/about",
    cta: "About the Hospital",
    Icon: Building2,
  },
  {
    id: "departments",
    step: "02",
    label: "Departments",
    title: "Structured Specialities & Educational Guidance",
    text: "13 configurable medical departments paired with an interactive body guide so patients find the right specialist without confusion.",
    image: "/images/facility-radiology.jpg",
    href: "/departments",
    cta: "Browse Departments",
    Icon: Stethoscope,
  },
  {
    id: "doctors",
    step: "03",
    label: "Doctors",
    title: "Transparent Profiles & Verified Schedules",
    text: "Real credentials, consultation days, languages spoken, and direct department booking—only published once approved by hospital administration.",
    image: "/images/doctor-neurology.jpg",
    href: "/doctors",
    cta: "Find a Doctor",
    Icon: Users,
  },
  {
    id: "facilities",
    step: "04",
    label: "Facilities",
    title: "Diagnostics, Imaging & Integrated Pharmacy",
    text: "Showcase lab collection windows, imaging suites, and connect directly to Xalveriq Pharmacy Discovery for stock checks and counter QR access.",
    image: "/images/facility-lab.jpg",
    href: "/facilities",
    cta: "Explore Facilities",
    Icon: Microscope,
  },
  {
    id: "appointment",
    step: "05",
    label: "Appointment",
    title: "Enquiry-to-Confirmation Without Missed Calls",
    text: "Every online request receives a reference number and enters the Reception Desk workflow—status stays Pending Review until confirmed by staff.",
    image: "/images/hero-fallback.jpg",
    href: "/appointments",
    cta: "Book an Appointment",
    Icon: CalendarCheck,
  },
];

export function ScrollStoryChapter() {
  const { reduceMotion } = useApp();
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (reduceMotion) return;
    gsap.registerPlugin(ScrollTrigger);
    const triggers: ScrollTrigger[] = [];

    refs.current.forEach((el, idx) => {
      if (!el) return;
      const st = ScrollTrigger.create({
        trigger: el,
        start: "top center",
        end: "bottom center",
        onEnter: () => setActive(idx),
        onEnterBack: () => setActive(idx),
      });
      triggers.push(st);
    });

    return () => {
      triggers.forEach((t) => t.kill());
    };
  }, [reduceMotion]);

  const current = CHAPTERS[active];

  return (
    <section
      aria-label="Patient journey scroll chapter"
      className="bg-navy-900 text-white py-20 lg:py-28 border-y border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-400">
            End-to-End Digital Journey
          </span>
          <h2 className="mt-2 text-3xl sm:text-4xl font-display font-bold tracking-tight">
            Hospital → Departments → Doctors → Facilities → Appointment
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Step List (scrolls natively, never hijacks scroll!) */}
          <div className="lg:col-span-5 space-y-4">
            {CHAPTERS.map((ch, idx) => {
              const Icon = ch.Icon;
              const isAct = idx === active;
              return (
                <div
                  key={ch.id}
                  ref={(el) => {
                    refs.current[idx] = el;
                  }}
                  onClick={() => setActive(idx)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setActive(idx);
                    }
                  }}
                  className={`cursor-pointer rounded-2xl p-5 border transition-all duration-300 ${
                    isAct
                      ? "bg-white/10 border-cyan-400/60 shadow-lg shadow-cyan-500/10"
                      : "bg-white/[0.03] border-white/10 hover:bg-white/[0.06]"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold ${
                        isAct
                          ? "bg-cyan-400 text-navy-950"
                          : "bg-white/10 text-slate-300"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-widest text-cyan-300">
                        Step {ch.step} · {ch.label}
                      </p>
                      <h3 className="text-base font-display font-bold text-white">
                        {ch.title}
                      </h3>
                    </div>
                  </div>
                  <p className="mt-3 text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {ch.text}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Sticky Stage Panel */}
          <div className="lg:col-span-7 lg:sticky lg:top-24">
            <div className="relative rounded-3xl overflow-hidden border border-white/15 bg-navy-950 aspect-[16/10] shadow-2xl">
              <Image
                key={current.image}
                src={current.image}
                alt={current.title}
                fill
                sizes="(max-width: 1024px) 100vw, 60vw"
                className="object-cover transition-opacity duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/35 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <span className="inline-block rounded-full bg-cyan-400/20 border border-cyan-300/40 px-3 py-1 text-[11px] font-semibold text-cyan-200">
                    Chapter {current.step} · {current.label}
                  </span>
                  <h4 className="mt-2 text-2xl font-display font-bold text-white">
                    {current.title}
                  </h4>
                </div>
                <Link
                  href={current.href}
                  className="shrink-0 inline-flex items-center gap-2 rounded-full bg-white text-navy-950 hover:bg-cyan-300 px-5 py-2.5 text-xs font-bold transition-colors"
                >
                  {current.cta}
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
            {/* Progress pills */}
            <div className="mt-4 flex gap-2">
              {CHAPTERS.map((ch, idx) => (
                <button
                  key={ch.id}
                  type="button"
                  aria-label={`Jump to chapter ${ch.label}`}
                  onClick={() => setActive(idx)}
                  className={`h-1.5 flex-1 rounded-full transition-all ${
                    idx <= active ? "bg-cyan-400" : "bg-white/15"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
