"use client";

import Link from "next/link";
import { SPECIALTY_COVERAGE } from "@/lib/specialties/coverage";
import { getSpecialty, type SpecialtyCode } from "@/lib/specialties/registry";
import { useLocale } from "@/lib/i18n/locale";

const tone = {
  ready: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  partial: "bg-amber-500/15 text-amber-800 dark:text-amber-200",
  planned: "bg-[color:var(--step-idle-bg)] text-muted-brand",
} as const;

const label = {
  ready: { ar: "جاهز", en: "Ready" },
  partial: { ar: "جزئي", en: "Partial" },
  planned: { ar: "قادم", en: "Planned" },
} as const;

export function SpecialtyCoveragePanel({ specialty }: { specialty: SpecialtyCode }) {
  const { locale } = useLocale();
  const ar = locale === "ar";
  const spec = getSpecialty(specialty);
  const items = SPECIALTY_COVERAGE[specialty] ?? [];

  return (
    <div className="premium-card">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="nx-subtitle">
            {ar ? "تغطية العيادة" : "Clinic coverage"} · {ar ? spec.label_ar : spec.label_en}
          </h2>
          <p className="nx-caption mt-1">
            {ar
              ? "ما هو جاهز اليوم، وما يزال جزئياً أو قيد التوسيع — مع كتالوج علاجات بلا حدود."
              : "What’s ready today vs partial/planned — plus an unlimited treatment catalog."}
          </p>
        </div>
        <Link href="/procedures?tab=categories" className="text-xs font-bold text-[#0A7A84] hover:underline dark:text-[#7ef0f6]">
          {ar ? "إدارة الفئات والخطط →" : "Manage categories & plans →"}
        </Link>
      </div>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => {
          const body = (
            <div className="nx-list-row !items-start">
              <div>
                <p className="text-sm font-bold text-heading">{ar ? item.ar : item.en}</p>
              </div>
              <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${tone[item.status]}`}>
                {ar ? label[item.status].ar : label[item.status].en}
              </span>
            </div>
          );
          return item.href ? (
            <Link key={item.id} href={item.href} className="transition hover:-translate-y-0.5">
              {body}
            </Link>
          ) : (
            <div key={item.id}>{body}</div>
          );
        })}
      </div>
    </div>
  );
}
