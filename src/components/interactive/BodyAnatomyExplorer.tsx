"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Info } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import type { Department } from "@/lib/types";

interface RegionDef {
  id: NonNullable<Department["bodyRegion"]>;
  cx: number;
  cy: number;
}

const REGIONS: RegionDef[] = [
  { id: "head", cx: 150, cy: 52 },
  { id: "eyes", cx: 136, cy: 68 },
  { id: "ent", cx: 167, cy: 76 },
  { id: "dental", cx: 150, cy: 90 },
  { id: "chest", cx: 150, cy: 162 },
  { id: "abdomen", cx: 150, cy: 232 },
  { id: "joints", cx: 112, cy: 315 },
  { id: "skin", cx: 204, cy: 198 },
  { id: "general", cx: 186, cy: 365 },
];

export function BodyAnatomyExplorer({ departments }: { departments: Department[] }) {
  const { locale, t } = useApp();
  const [activeId, setActiveId] = useState<RegionDef["id"]>("chest");
  const activeRegion = REGIONS.find((r) => r.id === activeId) ?? REGIONS[4];
  const activeCopy = t.anatomy.regions[activeId];
  const matchedDepts = departments.filter(
    (d) => d.bodyRegion === activeId || (activeId === "general" && !d.bodyRegion)
  );
  const deptName = (d: Department) =>
    locale === "hi" && d.nameHi ? d.nameHi : locale === "mr" && d.nameMr ? d.nameMr : d.name;

  return (
    <div className="rounded-3xl bg-navy-900 text-white border border-white/10 p-6 sm:p-8 lg:p-10 shadow-2xl">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Interactive SVG Figure */}
        <div className="lg:col-span-5 flex flex-col items-center">
          <div className="relative w-full max-w-[300px] aspect-[3/4.6] rounded-2xl bg-navy-950/70 border border-cyan-400/20 medical-grid-dark flex items-center justify-center overflow-hidden">
            <svg
              viewBox="0 0 300 460"
              className="w-full h-full"
              role="img"
              aria-label="Interactive educational human body region selector"
            >
              {/* Stylized silhouette */}
              <g fill="rgba(25,199,232,0.08)" stroke="rgba(25,199,232,0.45)" strokeWidth="2">
                <ellipse cx="150" cy="64" rx="34" ry="42" />
                <rect x="134" y="102" width="32" height="24" rx="10" />
                <path d="M96 138 C96 122 204 122 204 138 L216 250 C216 266 196 268 190 250 L182 182 L176 268 L184 415 C184 432 158 432 156 415 L150 295 L144 415 C142 432 116 432 116 415 L124 268 L118 182 L110 250 C104 268 84 266 84 250 Z" />
              </g>

              {/* Soft pulse ring on active node */}
              <circle
                cx={activeRegion.cx}
                cy={activeRegion.cy}
                r="22"
                fill="rgba(25,199,232,0.18)"
                stroke="#19c7e8"
                strokeWidth="1.5"
              />

              {/* Interactive Hotspot Nodes */}
              {REGIONS.map((region) => {
                const isActive = region.id === activeId;
                return (
                  <g
                    key={region.id}
                    role="button"
                    tabIndex={0}
                    aria-label={t.anatomy.regions[region.id].label}
                    onClick={() => setActiveId(region.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setActiveId(region.id);
                      }
                    }}
                    className="cursor-pointer focus:outline-none"
                  >
                    <circle
                      cx={region.cx}
                      cy={region.cy}
                      r={isActive ? 11 : 8}
                      fill={isActive ? "#19c7e8" : "#0b1d35"}
                      stroke={isActive ? "#ffffff" : "#13b8a6"}
                      strokeWidth={isActive ? 3 : 2}
                    />
                    <circle
                      cx={region.cx}
                      cy={region.cy}
                      r="18"
                      fill="transparent"
                    />
                  </g>
                );
              })}
            </svg>
          </div>
          <p className="mt-3 text-[11px] text-slate-400 flex items-center gap-1.5 text-center">
            <Info className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            {t.anatomy.disclaimer}
          </p>
        </div>

        {/* Region Details & Related Departments */}
        <div className="lg:col-span-7 space-y-6">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-400/15 border border-cyan-400/30 px-3 py-1 text-xs font-semibold text-cyan-300">
              {t.anatomy.badge}
            </span>
            <h3 className="mt-3 text-2xl sm:text-3xl font-display font-bold text-white">
              {activeCopy.label}
            </h3>
            <p className="mt-2 text-sm text-slate-300">{activeCopy.note}</p>
          </div>

          {/* Quick Region Pills for Touch/Keyboard Accessibility */}
          <div className="flex flex-wrap gap-2">
            {REGIONS.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setActiveId(r.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all border ${
                  r.id === activeId
                    ? "bg-cyan-400 text-navy-950 border-cyan-300 shadow-sm"
                    : "bg-white/5 text-slate-200 border-white/15 hover:bg-white/10"
                }`}
              >
                {t.anatomy.regions[r.id].label}
              </button>
            ))}
          </div>

          {/* Linked Departments */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
            {matchedDepts.map((dept) => (
              <Link
                key={dept.id}
                href={`/departments/${dept.slug}`}
                className="group rounded-2xl bg-white/5 hover:bg-white/10 border border-white/12 p-4 transition-all flex flex-col justify-between gap-3"
              >
                <div>
                  <p className="text-xs font-semibold text-cyan-400 uppercase tracking-wider">
                    {dept.category}
                  </p>
                  <h4 className="mt-1 text-base font-display font-bold text-white group-hover:text-cyan-300 transition-colors">
                    {deptName(dept)}
                  </h4>
                  <p className="mt-1 text-xs text-slate-300 line-clamp-2">
                    {dept.shortDescription}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal-300">
                  {t.sections.exploreDept}
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
