"use client";

import { useMemo, useState } from "react";
import { Search, ShieldAlert } from "lucide-react";
import { DoctorTiltCard } from "@/components/interactive/DoctorTiltCard";
import type { Department, Doctor } from "@/lib/types";

const PAGE_SIZE = 6;

export function DoctorsClient({
  doctors,
  departments,
}: {
  doctors: Doctor[];
  departments: Department[];
}) {
  const [query, setQuery] = useState("");
  const [deptFilter, setDeptFilter] = useState("all");
  const [sortBy, setSortBy] = useState<"name" | "department">("name");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const arr = doctors.filter((d) => {
      const deptOk = deptFilter === "all" || d.departmentSlug === deptFilter;
      const qOk =
        !q ||
        d.fullName.toLowerCase().includes(q) ||
        d.speciality.toLowerCase().includes(q) ||
        d.departmentName.toLowerCase().includes(q);
      return deptOk && qOk;
    });
    return [...arr].sort((a, b) =>
      sortBy === "name"
        ? a.fullName.localeCompare(b.fullName)
        : a.departmentName.localeCompare(b.departmentName)
    );
  }, [doctors, query, deptFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div className="pt-24 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
      <div className="space-y-3 max-w-3xl">
        <span className="inline-flex items-center rounded-full bg-teal-50 border border-teal-200 px-3 py-1 text-xs font-semibold text-teal-800">
          Specialist Directory
        </span>
        <h1 className="text-4xl sm:text-5xl font-display font-bold text-navy-900">
          Doctors &amp; Specialists
        </h1>
        <p className="text-base text-slate-600">
          Search specialists by name or filter by department.
        </p>
        <div className="inline-flex items-start gap-2 rounded-2xl bg-amber-50 border border-amber-200 px-4 py-2.5 text-xs text-amber-900">
          <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <span>
            Illustrative Demo Profiles: credentials, registration numbers, experience, and
            fees are intentionally left unverified until approved by the hospital in the
            Admin Dashboard.
          </span>
        </div>
      </div>

      {/* Controls */}
      <div className="rounded-3xl bg-medical-grey border border-slate-200 p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-6 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search doctor name or speciality..."
            aria-label="Search doctors"
            className="w-full rounded-full bg-white border border-slate-300 pl-10 pr-4 py-2.5 text-sm text-navy-900 focus:border-cyan-500 outline-none"
          />
        </div>
        <div className="md:col-span-3">
          <select
            aria-label="Filter by speciality"
            value={deptFilter}
            onChange={(e) => {
              setDeptFilter(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-full bg-white border border-slate-300 px-4 py-2.5 text-sm text-navy-900 focus:border-cyan-500 outline-none"
          >
            <option value="all">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.slug}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-3">
          <select
            aria-label="Sort doctors"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "name" | "department")}
            className="w-full rounded-full bg-white border border-slate-300 px-4 py-2.5 text-sm text-navy-900 focus:border-cyan-500 outline-none"
          >
            <option value="name">Sort: Name (A–Z)</option>
            <option value="department">Sort: Department</option>
          </select>
        </div>
      </div>

      {/* Results */}
      {pageItems.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {pageItems.map((d) => (
            <DoctorTiltCard key={d.id} doctor={d} />
          ))}
        </div>
      ) : (
        <div className="rounded-3xl bg-medical-grey border border-slate-200 p-10 text-center text-sm text-slate-600">
          No doctors match your search. Try another name or select &ldquo;All
          Departments&rdquo;.
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          {Array.from({ length: totalPages }).map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setPage(i + 1)}
              className={`w-9 h-9 rounded-full text-xs font-bold border transition-colors ${
                safePage === i + 1
                  ? "bg-navy-900 text-white border-navy-900"
                  : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
