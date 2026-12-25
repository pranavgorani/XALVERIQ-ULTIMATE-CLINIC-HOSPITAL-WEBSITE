import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { getPublicData, readDb } from "@/lib/db";
import { FloorPlanExplorer } from "@/components/interactive/FloorPlanExplorer";

export const dynamic = "force-dynamic";

export default async function FacilitiesPage() {
  const db = await readDb();
  const { facilities } = getPublicData(db);

  return (
    <div className="pt-24 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
      <div className="space-y-3 max-w-3xl">
        <span className="inline-flex items-center rounded-full bg-teal-50 border border-teal-200 px-3 py-1 text-xs font-semibold text-teal-800">
          Hospital Infrastructure
        </span>
        <h1 className="text-4xl sm:text-5xl font-display font-bold text-navy-900">
          Facilities &amp; Infrastructure
        </h1>
        <p className="text-base text-slate-600">
          Explore critical care, imaging, diagnostic laboratory, inpatient suites,
          emergency bay, pharmacy counter, and accessibility spaces. Confirm specific
          equipment availability directly with the hospital before launch.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {facilities.map((fac) => (
          <article
            key={fac.id}
            className="rounded-3xl bg-white border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl transition-all flex flex-col"
          >
            <div className="relative aspect-[16/9] bg-navy-900">
              <Image
                src={fac.imageUrl}
                alt={fac.title}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute top-3 left-3 flex gap-2">
                <span className="rounded-full bg-navy-900/80 backdrop-blur-md px-3 py-1 text-[11px] font-semibold text-cyan-300">
                  {fac.category}
                </span>
                <span className="rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold text-navy-900">
                  {fac.floorZone}
                </span>
              </div>
            </div>
            <div className="p-6 flex-1 flex flex-col space-y-3">
              <h2 className="text-xl font-display font-bold text-navy-900">{fac.title}</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{fac.summary}</p>
              <ul className="space-y-1.5 text-xs text-navy-800 pt-1">
                {fac.highlights.map((h) => (
                  <li key={h} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-4 flex items-center justify-between text-xs">
                <span className="font-semibold text-amber-700">{fac.availabilityLabel}</span>
                <Link
                  href="/appointments"
                  className="inline-flex items-center gap-1 font-bold text-teal-700 hover:underline"
                >
                  Enquire <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>

      <FloorPlanExplorer />
    </div>
  );
}
