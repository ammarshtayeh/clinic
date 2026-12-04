"use client";

import type { SpecialtyCode } from "@/lib/specialties/registry";
import { CosmeticPlan } from "@/components/clinical/cosmetic-plan";
import { EyeExam } from "@/components/clinical/eye-exam";
import { EntExam } from "@/components/clinical/ent-exam";

export function SpecialtyClinicalPanel({
  specialty, accent, initial, saving, onSave,
}: {
  specialty: SpecialtyCode;
  accent: string;
  initial: Record<string, unknown>;
  saving?: boolean;
  onSave: (data: Record<string, unknown>, notes?: string) => Promise<void>;
}) {
  if (specialty === "cosmetic") {
    return (
      <CosmeticPlan
        initial={initial as any}
        accent={accent}
        saving={saving}
        onSave={async (d) => onSave(d as unknown as Record<string, unknown>, d.plan)}
      />
    );
  }
  if (specialty === "ophthalmology") {
    return (
      <EyeExam
        initial={initial as any}
        accent={accent}
        saving={saving}
        onSave={async (d) => onSave(d as unknown as Record<string, unknown>, d.plan)}
      />
    );
  }
  if (specialty === "ent") {
    return (
      <EntExam
        initial={initial as any}
        accent={accent}
        saving={saving}
        onSave={async (d) => onSave(d as unknown as Record<string, unknown>, d.plan)}
      />
    );
  }
  return (
    <div className="rounded-3xl border border-dashed border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
      الوحدة السريرية لهذا التخصص قيد التفعيل
    </div>
  );
}
