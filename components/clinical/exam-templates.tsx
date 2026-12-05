"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Settings2 } from "lucide-react";
import { useLocale } from "@/lib/i18n/locale";
import { useClinic } from "@/lib/hooks/use-clinic";
import type { SpecialtyCode } from "@/lib/specialties/registry";
import { listTreatmentPlans, type TreatmentPlanTemplate } from "@/lib/clinical/treatment-catalog";

/** Cliniko-style smart templates — loaded from the shared extensible catalog. */
export function ExamTemplates({
  specialty,
  onApply,
}: {
  specialty: SpecialtyCode;
  onApply: (partial: Record<string, string>) => void;
}) {
  const { locale } = useLocale();
  const { clinic } = useClinic();
  const [list, setList] = useState<TreatmentPlanTemplate[]>([]);

  useEffect(() => {
    if (!clinic?.id) return;
    setList(listTreatmentPlans(clinic.id, specialty));
  }, [clinic?.id, specialty]);

  if (!clinic?.id) return null;

  return (
    <div className="mb-4 rounded-2xl border border-dashed border-[color:var(--line-strong)] bg-[color:var(--step-done-bg)]/50 p-3 dark:bg-[color:var(--step-done-bg)]/20">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="nx-section-label !tracking-[0.12em] text-[color:var(--accent-deep)] dark:text-[color:var(--accent-light)]">
          {locale === "ar" ? "قوالب الخطط السريعة" : "Quick plan templates"}
        </p>
        <Link
          href="/procedures?tab=plans"
          className="inline-flex items-center gap-1 text-[10px] font-bold text-[color:var(--accent-deep)] hover:underline dark:text-[color:var(--accent-light)]"
        >
          <Settings2 size={12} />
          {locale === "ar" ? "إدارة" : "Manage"}
        </Link>
      </div>
      {list.length === 0 ? (
        <p className="nx-caption">
          {locale === "ar"
            ? "لا قوالب بعد — أضف خططاً من صفحة الإجراءات."
            : "No templates yet — add plans from Procedures."}
        </p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {list.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onApply(t.data)}
              className="rounded-xl border border-[color:var(--line)] bg-[var(--surface)] px-3 py-1.5 text-xs font-bold text-heading shadow-sm transition hover:-translate-y-0.5 hover:border-[color:var(--accent)] hover:shadow-panel"
            >
              {locale === "ar" ? t.name_ar : t.name_en}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
