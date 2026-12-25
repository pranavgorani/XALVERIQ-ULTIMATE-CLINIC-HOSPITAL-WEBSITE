"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Clock, Search } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { DepartmentIcon } from "@/components/ui/DepartmentIcon";
import { BodyAnatomyExplorer } from "@/components/interactive/BodyAnatomyExplorer";
import type { Department } from "@/lib/types";

const CATEGORIES = [
  "All",
  "Cardiac & Neuro",
  "Surgical & Ortho",
  "Family & Women",
  "Speciality Care",
  "Diagnostics & Emergency",
];

export function DepartmentsClient({ departments }: { departments: Department[] }) {
  const { locale, t } = useApp();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");

  const filtered = useMemo(() => {
    return departments.filter((d) => {
      const catOk = category === "All" || d.category === category;
      const q = query.trim().toLowerCase();
      const qOk =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.shortDescription.toLowerCase().includes(q) ||
        d.services.some((s) => s.toLowerCase().includes(q));
      return catOk && qOk;
    });
  }, [departments, query, category]);

  return (
    <div className="pt-24 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
      <div className="space-y-3 max-w-3xl">
        <span className="inline-flex items-center rounded-full bg-teal-50 border border-teal-200 px-3 py-1 text-xs font-semibold text-teal-800">
          {departments.length} Configurable Specialities
        </span>
        <h1 className="text-4xl sm:text-5xl font-display font-bold text-navy-900">
          {t.sections.specialitiesTitle}
        </h1>
        <p className="text-base text-slate-600">{t.sections.specialitiesSub}</p>
        <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2 inline-block">
          Department offerings below are configurable showcase profiles. Confirm live
          availability with the hospital before scheduling.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative w-full md:max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search department or service..."
            aria-label="Search departments"
            className="w-full rounded-full bg-medical-grey border border-slate-300 pl-10 pr-4 py-2.5 text-sm text-navy-900 focus:bg-white focus:border-cyan-500 outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                category === c
                  ? "bg-navy-900 text-white border-navy-900"
                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((d) => {
          const title =
            locale === "hi" && d.nameHi ? d.nameHi : locale === "mr" && d.nameMr ? d.nameMr : d.name;
          return (
            <Link
              key={d.id}
              href={`/departments/${d.slug}`}
              className="group rounded-3xl bg-white border border-slate-200 p-6 shadow-sm hover:shadow-xl hover:border-cyan-400/60 transition-all flex flex-col gap-3"
            >
              <div className="flex items-center justify-between">
                <span className="w-12 h-12 rounded-2xl bg-cyan-50 text-teal-700 group-hover:bg-navy-900 group-hover:text-cyan-300 flex items-center justify-center transition-colors">
                  <DepartmentIcon name={d.iconName} className="w-6 h-6" />
                </span>
                <span className="text-[11px] font-semibold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-full">
                  {d.category}
                </span>
              </div>
              <h2 className="text-xl font-display font-bold text-navy-900 group-hover:text-teal-700 transition-colors">
                {title}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {d.shortDescription}
              </p>
              <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-1">
                <Clock className="w-3.5 h-3.5 text-cyan-600 shrink-0" />
                <span>{d.visitingHours}</span>
              </p>
              <span className="mt-auto pt-3 inline-flex items-center gap-1 text-xs font-bold text-teal-700">
                View Department Details
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </span>
            </Link>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12 rounded-3xl bg-medical-grey border border-slate-200 text-sm text-slate-600">
          No departments match your filter. Try clearing the search box.
        </div>
      )}

      <BodyAnatomyExplorer departments={departments} />
    </div>
  );
}
