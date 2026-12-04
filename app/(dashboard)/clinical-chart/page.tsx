"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useClinic } from "@/lib/hooks/use-clinic";
import { getSpecialty, type SpecialtyCode } from "@/lib/specialties/registry";
import { PageHeader } from "@/components/ui/card";
import { SpecialtyChartPlaceholder } from "@/components/clinical/specialty-placeholder";

export default function ClinicalChartPage() {
  const { clinic, loading } = useClinic();
  const router = useRouter();
  const specialty = (clinic?.specialty ?? "dental") as SpecialtyCode;
  const spec = getSpecialty(specialty);

  useEffect(() => {
    if (!loading && specialty === "dental") {
      router.replace("/dental-chart");
    }
  }, [loading, specialty, router]);

  if (loading || specialty === "dental") {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div
          className="h-10 w-10 animate-spin rounded-full border-4 border-t-transparent"
          style={{ borderColor: `${spec.theme.accent}33`, borderTopColor: spec.theme.accent }}
        />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={spec.chartLabel}
        description={spec.chartDescription}
        badge={
          <span
            className="rounded-full px-3 py-1 text-xs font-black"
            style={{ background: spec.theme.badgeBg, color: spec.theme.badgeText }}
          >
            {spec.label_ar}
          </span>
        }
      />
      <SpecialtyChartPlaceholder specialty={specialty} />
    </div>
  );
}
