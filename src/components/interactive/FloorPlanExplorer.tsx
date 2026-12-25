"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Building2, Compass } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";

type ZoneId = "reception" | "pharmacy" | "emergency" | "lab" | "opd" | "icu" | "rooms";

interface FloorZone {
  id: ZoneId;
  href: string;
  x: number;
  y: number;
  w: number;
  h: number;
  accent: string;
}

const ZONES: FloorZone[] = [
  { id: "reception", href: "/appointments", x: 240, y: 165, w: 145, h: 82, accent: "#19c7e8" },
  { id: "pharmacy", href: "/pharmacy", x: 400, y: 165, w: 155, h: 82, accent: "#13b8a6" },
  { id: "emergency", href: "/departments/emergency-services", x: 70, y: 165, w: 155, h: 82, accent: "#ff5b57" },
  { id: "lab", href: "/departments/diagnostics", x: 70, y: 68, w: 155, h: 82, accent: "#387bff" },
  { id: "opd", href: "/departments", x: 240, y: 68, w: 145, h: 82, accent: "#19c7e8" },
  { id: "icu", href: "/facilities", x: 400, y: 68, w: 155, h: 82, accent: "#8067ff" },
  { id: "rooms", href: "/facilities", x: 155, y: 262, w: 315, h: 64, accent: "#ffc531" },
];

export function FloorPlanExplorer() {
  const { t } = useApp();
  const [activeId, setActiveId] = useState<ZoneId>("reception");
  const active = ZONES.find((z) => z.id === activeId) ?? ZONES[0];
  const activeCopy = t.floorPlan.zones[activeId];

  return (
    <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xl shadow-slate-200/50">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-teal-700">
            <Compass className="w-4 h-4" />
            {t.floorPlan.eyebrow}
          </p>
          <h3 className="mt-1 text-xl sm:text-2xl font-display font-bold text-navy-900">
            {t.floorPlan.title}
          </h3>
        </div>
        <span className="rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-[11px] font-semibold text-amber-800">
          {t.floorPlan.badge}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-8 rounded-2xl bg-navy-900 p-4 sm:p-6 overflow-hidden border border-navy-800 medical-grid-dark">
          <div className="transition-transform duration-500">
            <svg
              viewBox="0 0 620 355"
              className="w-full h-auto"
              role="img"
              aria-label={t.floorPlan.title}
            >
              <rect
                x="45"
                y="40"
                width="535"
                height="305"
                rx="22"
                fill="#0b1d35"
                stroke="rgba(25,199,232,0.3)"
                strokeWidth="2"
              />
              {ZONES.map((z) => {
                const isSelected = z.id === activeId;
                const copy = t.floorPlan.zones[z.id];
                return (
                  <g
                    key={z.id}
                    role="button"
                    tabIndex={0}
                    aria-label={copy.label}
                    onClick={() => setActiveId(z.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setActiveId(z.id);
                      }
                    }}
                    className="cursor-pointer focus:outline-none"
                  >
                    <rect
                      x={z.x}
                      y={z.y}
                      width={z.w}
                      height={z.h}
                      rx="14"
                      fill={isSelected ? `${z.accent}33` : "rgba(255,255,255,0.04)"}
                      stroke={isSelected ? z.accent : "rgba(255,255,255,0.2)"}
                      strokeWidth={isSelected ? 2.8 : 1.4}
                    />
                    <circle cx={z.x + 18} cy={z.y + 20} r="5" fill={z.accent} />
                    <text
                      x={z.x + 30}
                      y={z.y + 24}
                      fill="#ffffff"
                      fontSize="11.5"
                      fontWeight="700"
                    >
                      {copy.label.length > 18 ? `${copy.label.slice(0, 17)}…` : copy.label}
                    </text>
                    <text
                      x={z.x + 14}
                      y={z.y + z.h - 14}
                      fill="rgba(226,232,240,0.75)"
                      fontSize="10"
                    >
                      {copy.level.split("·")[0].trim()}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        <div className="lg:col-span-4 rounded-2xl bg-medical-grey border border-slate-200 p-6 space-y-4">
          <div className="w-11 h-11 rounded-2xl bg-navy-900 flex items-center justify-center">
            <Building2 className="w-5 h-5" style={{ color: active.accent }} />
          </div>
          <div>
            <p className="text-xs font-semibold text-teal-700 uppercase tracking-wider">
              {activeCopy.level}
            </p>
            <h4 className="mt-1 text-xl font-display font-bold text-navy-900">
              {activeCopy.label}
            </h4>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              {activeCopy.summary}
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {ZONES.map((z) => (
              <button
                key={z.id}
                type="button"
                onClick={() => setActiveId(z.id)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors ${
                  z.id === activeId
                    ? "bg-navy-900 text-white"
                    : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                }`}
              >
                {t.floorPlan.zones[z.id].label.split(" ")[0]}
              </button>
            ))}
          </div>
          <Link
            href={active.href}
            className="inline-flex items-center gap-2 rounded-full bg-navy-900 hover:bg-teal-700 px-5 py-2.5 text-xs font-semibold text-white transition-colors"
          >
            {activeCopy.cta}
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
