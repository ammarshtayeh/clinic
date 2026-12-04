"use client";

import type { SpecialtyCode } from "@/lib/specialties/registry";
import { CosmeticPlan } from "@/components/clinical/cosmetic-plan";
import { EyeExam } from "@/components/clinical/eye-exam";
import { EntExam } from "@/components/clinical/ent-exam";
import { DermMap } from "@/components/clinical/derm-map";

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
  if (specialty === "dermatology") {
    return (
      <DermMap
        initial={initial as any}
        accent={accent}
        saving={saving}
        onSave={async (d) => onSave(d as unknown as Record<string, unknown>, d.plan)}
      />
    );
  }
  return null;
}
