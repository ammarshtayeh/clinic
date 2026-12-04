/** Aesthetic / Dermatology bilingual consent & intake — matches clinic reference form images */

export type Yn = "yes" | "no" | null;

export interface AestheticConsentData {
  clinic_name: string;
  form_date: string;
  // 1. Patient
  full_name: string;
  date_of_birth: string;
  age: string;
  phone: string;
  id_number: string;
  emergency_contact: string;
  // 2. Medical history
  medical: Record<string, Yn>;
  medical_extra: Record<string, Yn>;
  // 3. Medications
  medications: Record<string, Yn>;
  allergies_notes: string;
  // 4. Skin concerns
  skin_concerns: string[];
  skin_concerns_other: string;
  // 5. Previous treatments
  previous_treatments: string[];
  previous_treatments_other: string;
  last_treatment_date: string;
  previous_complications: Yn;
  complications_details: string;
  // 6. Skincare routine
  skin_type: string[];
  skincare_products: string[];
  skincare_other: string;
  prescription_skincare: Yn;
  last_retinol_date: string;
  uses_sunscreen: Yn;
  recent_sun: Yn;
  // 7. Lifestyle
  lifestyle: Record<string, Yn>;
  lifestyle_notes: string;
  // 8. Treatment info
  treatment_name: string;
  treatment_area: string;
  device_product: string;
  session_number: string;
  practitioner_name: string;
  // 9. Consent / signatures
  consent_acknowledged: boolean;
  patient_signature: string;
  patient_sign_date: string;
  practitioner_signature: string;
  practitioner_sign_date: string;
}

export const MEDICAL_CONDITIONS = [
  { key: "diabetes_hypertension", en: "Diabetes / Hypertension", ar: "سكري / ضغط" },
  { key: "heart_blood", en: "Heart or Blood Disorders", ar: "أمراض قلب أو دم" },
  { key: "autoimmune", en: "Autoimmune Diseases", ar: "أمراض مناعية ذاتية" },
  { key: "skin_infection", en: "Skin Diseases / Active Infection", ar: "أمراض جلدية / التهاب نشط" },
  { key: "herpes", en: "Herpes / Cold Sores", ar: "هربس / قروح باردة" },
  { key: "keloids", en: "Keloids / Abnormal Scarring", ar: "جدرة / تندب غير طبيعي" },
  { key: "allergies", en: "Allergies (Medications / Products)", ar: "حساسية (أدوية / منتجات)" },
  { key: "previous_cosmetic", en: "Previous Cosmetic Procedures", ar: "إجراءات تجميل سابقة" },
] as const;

export const MEDICAL_EXTRA = [
  { key: "pregnant", en: "Are you pregnant or breastfeeding?", ar: "هل أنتِ حامل أو مرضعة؟" },
  { key: "meds_supplements", en: "Are you taking any medications or supplements?", ar: "هل تتناول أدوية أو مكملات؟" },
  { key: "retinoids", en: "Have you recently used Retinoids or photosensitizing medications?", ar: "هل استخدمت ريتينويدات أو أدوية حساسة للضوء؟" },
  { key: "sun_tanning", en: "Have you recently had sun exposure or tanning?", ar: "هل تعرضت للشمس أو التسمير مؤخراً؟" },
] as const;

export const MEDICATION_QUESTIONS = [
  { key: "any_medications", en: "Are you currently taking any medications?", ar: "هل تتناول أي أدوية حالياً؟" },
  { key: "vitamins", en: "Are you taking vitamins or dietary supplements?", ar: "هل تتناول فيتامينات أو مكملات غذائية؟" },
  { key: "isotretinoin", en: "Have you used Isotretinoin (Roaccutane)?", ar: "هل استخدمت آيزوتريتينوين (روأكيوتان)؟" },
  { key: "high_risk", en: "Are you using Antibiotics, Blood Thinners, Corticosteroids, or Hormonal Medications?", ar: "هل تستخدم مضادات حيوية، مميعات دم، كورتيزون، أو هرمونات؟" },
] as const;

export const SKIN_CONCERNS = [
  { key: "acne", en: "Acne", ar: "حب الشباب" },
  { key: "pigmentation", en: "Pigmentation", ar: "تصبغات" },
  { key: "melasma", en: "Melasma", ar: "كلف" },
  { key: "scars", en: "Scars", ar: "ندوب" },
  { key: "wrinkles", en: "Wrinkles", ar: "تجاعيد" },
  { key: "hair_growth", en: "Hair Growth", ar: "نمو الشعر" },
] as const;

export const PREVIOUS_TREATMENTS = [
  { key: "laser_hair", en: "Laser Hair Reduction", ar: "إزالة شعر بالليزر" },
  { key: "peeling", en: "Chemical Peeling", ar: "تقشير كيميائي" },
  { key: "microneedling", en: "Microneedling / Dermapen", ar: "مايكرونيدلينج / ديرمابن" },
  { key: "hydrafacial", en: "Hydrafacial / Facial Treatments", ar: "هايدرافيشل / عناية وجه" },
  { key: "botox_fillers", en: "Botox / Dermal Fillers", ar: "بوتوكس / فيلر" },
  { key: "prp", en: "PRP / Mesotherapy", ar: "بلازما / ميزوثيرابي" },
  { key: "rf_hifu", en: "RF / HIFU", ar: "تردد راديوي / هايفو" },
  { key: "surgery", en: "Cosmetic Surgery", ar: "جراحة تجميل" },
] as const;

export const SKIN_TYPES = [
  { key: "normal", en: "Normal", ar: "عادي" },
  { key: "dry", en: "Dry", ar: "جاف" },
  { key: "oily", en: "Oily", ar: "دهني" },
  { key: "combination", en: "Combination", ar: "مختلط" },
  { key: "sensitive", en: "Sensitive", ar: "حساس" },
] as const;

export const SKINCARE_PRODUCTS = [
  { key: "cleanser", en: "Cleanser", ar: "غسول" },
  { key: "moisturizer", en: "Moisturizer", ar: "مرطب" },
  { key: "sunscreen", en: "Sunscreen", ar: "واقي شمس" },
  { key: "vitamin_c", en: "Vitamin C", ar: "فيتامين C" },
  { key: "retinol", en: "Retinol / Tretinoin", ar: "ريتينول / تريتينوين" },
  { key: "aha_bha", en: "AHA / BHA / Exfoliants", ar: "أحماض تقشير" },
  { key: "whitening", en: "Whitening / Brightening Products", ar: "منتجات تبييض" },
] as const;

export const LIFESTYLE_QUESTIONS = [
  { key: "smoke", en: "Do you smoke?", ar: "هل تدخن؟" },
  { key: "sunlight", en: "Do you frequently expose your skin to sunlight?", ar: "هل تتعرض للشمس كثيراً؟" },
  { key: "tanning_beds", en: "Have you used tanning beds?", ar: "هل استخدمت أسرة تسمير؟" },
  { key: "other_medical", en: "Any other medical information we should know?", ar: "أي معلومات طبية أخرى يجب معرفتها؟" },
] as const;

function ynMap(keys: readonly { key: string }[]): Record<string, Yn> {
  return Object.fromEntries(keys.map((k) => [k.key, null]));
}

export function emptyAestheticConsent(clinicName = "", practitioner = ""): AestheticConsentData {
  return {
    clinic_name: clinicName,
    form_date: new Date().toISOString().slice(0, 10),
    full_name: "",
    date_of_birth: "",
    age: "",
    phone: "",
    id_number: "",
    emergency_contact: "",
    medical: ynMap(MEDICAL_CONDITIONS),
    medical_extra: ynMap(MEDICAL_EXTRA),
    medications: ynMap(MEDICATION_QUESTIONS),
    allergies_notes: "",
    skin_concerns: [],
    skin_concerns_other: "",
    previous_treatments: [],
    previous_treatments_other: "",
    last_treatment_date: "",
    previous_complications: null,
    complications_details: "",
    skin_type: [],
    skincare_products: [],
    skincare_other: "",
    prescription_skincare: null,
    last_retinol_date: "",
    uses_sunscreen: null,
    recent_sun: null,
    lifestyle: ynMap(LIFESTYLE_QUESTIONS),
    lifestyle_notes: "",
    treatment_name: "",
    treatment_area: "",
    device_product: "",
    session_number: "",
    practitioner_name: practitioner,
    consent_acknowledged: false,
    patient_signature: "",
    patient_sign_date: "",
    practitioner_signature: "",
    practitioner_sign_date: "",
  };
}

export function calcAge(dob: string): string {
  if (!dob) return "";
  const d = new Date(dob);
  if (Number.isNaN(d.getTime())) return "";
  const now = new Date();
  let age = now.getFullYear() - d.getFullYear();
  const m = now.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
  return String(Math.max(0, age));
}
