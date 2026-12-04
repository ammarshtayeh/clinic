export type ClinicalRecordKind = "cosmetic_plan" | "eye_exam" | "ent_exam" | "derm_map" | "odontogram";

export interface ClinicalRecord {
  id: string;
  clinic_id: string;
  patient_id: string;
  doctor_id: string | null;
  kind: ClinicalRecordKind;
  exam_date: string;
  data: Record<string, unknown>;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export function kindForSpecialty(specialty: string): ClinicalRecordKind | null {
  switch (specialty) {
    case "cosmetic": return "cosmetic_plan";
    case "ophthalmology": return "eye_exam";
    case "ent": return "ent_exam";
    case "dermatology": return "derm_map";
    default: return null;
  }
}
