/** Consent form templates per specialty — bilingual section blueprints */

export type SpecialtyFormKind = "aesthetic" | "dental" | "ophthalmology" | "ent" | "general";

export function consentKindForSpecialty(specialty: string): SpecialtyFormKind {
  if (specialty === "cosmetic" || specialty === "dermatology") return "aesthetic";
  if (specialty === "dental") return "dental";
  if (specialty === "ophthalmology") return "ophthalmology";
  if (specialty === "ent") return "ent";
  return "general";
}

export interface SimpleConsentData {
  clinic_name: string;
  form_date: string;
  full_name: string;
  date_of_birth: string;
  phone: string;
  id_number: string;
  emergency_contact: string;
  procedure_name: string;
  procedure_notes: string;
  risks_acknowledged: boolean;
  alternatives_discussed: boolean;
  questions_answered: boolean;
  patient_signature: string;
  practitioner_name: string;
  practitioner_signature: string;
  consent_acknowledged: boolean;
  // specialty extras
  extras: Record<string, string | boolean | null>;
}

export function emptySimpleConsent(clinicName = "", practitioner = ""): SimpleConsentData {
  return {
    clinic_name: clinicName,
    form_date: new Date().toISOString().slice(0, 10),
    full_name: "",
    date_of_birth: "",
    phone: "",
    id_number: "",
    emergency_contact: "",
    procedure_name: "",
    procedure_notes: "",
    risks_acknowledged: false,
    alternatives_discussed: false,
    questions_answered: false,
    patient_signature: "",
    practitioner_name: practitioner,
    practitioner_signature: "",
    consent_acknowledged: false,
    extras: {},
  };
}

export const DENTAL_CONSENT_EXTRAS = [
  { key: "local_anesthesia", en: "Local anesthesia discussed", ar: "تم شرح التخدير الموضعي" },
  { key: "extraction_risk", en: "Extraction / surgical risks explained", ar: "تم شرح مخاطر الخلع/الجراحة" },
  { key: "prosthetic", en: "Prosthetic / implant plan explained", ar: "تم شرح خطة التعويض/الزراعة" },
];

export const EYE_CONSENT_EXTRAS = [
  { key: "dilation", en: "Pupil dilation explained", ar: "تم شرح توسيع الحدقة" },
  { key: "pressure_check", en: "Eye pressure measurement consent", ar: "الموافقة على قياس ضغط العين" },
  { key: "contact_lens", en: "Contact lens fitting risks explained", ar: "تم شرح مخاطر العدسات" },
];

export const ENT_CONSENT_EXTRAS = [
  { key: "endoscopy", en: "Nasal/laryngeal endoscopy explained", ar: "تم شرح التنظير" },
  { key: "ear_irrigation", en: "Ear irrigation risks explained", ar: "تم شرح مخاطر غسيل الأذن" },
  { key: "audiometry", en: "Audiometry testing consent", ar: "الموافقة على اختبار السمع" },
];
