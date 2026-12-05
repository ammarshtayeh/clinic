import type { Permission } from "@/lib/permissions";

export type SpecialtyCode =
  | "dental"
  | "cosmetic"
  | "ophthalmology"
  | "ent"
  | "dermatology";

export type SpecialtyModule =
  | "dashboard"
  | "patients"
  | "appointments"
  | "calendar"
  | "treatments"
  | "procedures"
  | "prescriptions"
  | "invoices"
  | "clinical_chart"
  | "consent_forms"
  | "consultation"
  | "files"
  | "notifications"
  | "reports"
  | "team"
  | "settings"
  | "branches"
  | "attendance"
  | "payroll"
  | "subscription_billing"
  | "privacy";

export interface SpecialtyTheme {
  accent: string;
  accentLight: string;
  accentDark: string;
  sidebarFrom: string;
  sidebarTo: string;
  badgeBg: string;
  badgeText: string;
  softButton: string;
  glow: string;
}

export interface ProcedureSeed {
  name_ar: string;
  name_en: string;
  price: number;
  duration_minutes: number;
}

export interface SpecialtyDef {
  id: SpecialtyCode;
  label_ar: string;
  label_en: string;
  short_ar: string;
  chartLabel: string;
  chartDescription: string;
  theme: SpecialtyTheme;
  modules: SpecialtyModule[];
  procedures: ProcedureSeed[];
}

const SHARED_MODULES: SpecialtyModule[] = [
  "dashboard", "patients", "appointments", "calendar", "treatments",
  "procedures", "prescriptions", "invoices", "clinical_chart", "consent_forms",
  "consultation", "files", "notifications", "reports", "team", "settings",
  "branches", "attendance", "payroll", "subscription_billing", "privacy",
];

export const SPECIALTIES: Record<SpecialtyCode, SpecialtyDef> = {
  dental: {
    id: "dental",
    label_ar: "طب الأسنان",
    label_en: "Dental",
    short_ar: "أسنان",
    chartLabel: "المخطط السني",
    chartDescription: "React Advanced Odontogram · FDI — تسجيل سريري كامل",
    theme: {
      accent: "#0891b2",
      accentLight: "#06b6d4",
      accentDark: "#0e7490",
      sidebarFrom: "#0f172a",
      sidebarTo: "#0c4a6e",
      badgeBg: "#cffafe",
      badgeText: "#0e7490",
      softButton: "linear-gradient(135deg, #06b6d4 0%, #0891b2 50%, #0e7490 100%)",
      glow: "#06b6d4",
    },
    modules: SHARED_MODULES,
    procedures: [
      { name_ar: "فحص عام", name_en: "Checkup", price: 50, duration_minutes: 30 },
      { name_ar: "تنظيف أسنان", name_en: "Cleaning", price: 100, duration_minutes: 45 },
      { name_ar: "حشوة", name_en: "Filling", price: 150, duration_minutes: 60 },
      { name_ar: "خلع سن", name_en: "Extraction", price: 200, duration_minutes: 45 },
      { name_ar: "علاج عصب", name_en: "Root Canal", price: 500, duration_minutes: 90 },
      { name_ar: "تاج", name_en: "Crown", price: 800, duration_minutes: 90 },
      { name_ar: "زراعة سن", name_en: "Implant", price: 2500, duration_minutes: 120 },
      { name_ar: "تبييض", name_en: "Whitening", price: 400, duration_minutes: 60 },
      { name_ar: "تقويم جلسة", name_en: "Ortho visit", price: 200, duration_minutes: 45 },
      { name_ar: "أشعة بانوراما", name_en: "Panoramic X-ray", price: 120, duration_minutes: 20 },
    ],
  },
  cosmetic: {
    id: "cosmetic",
    label_ar: "التجميل والجلد التجميلي",
    label_en: "Cosmetic",
    short_ar: "تجميل",
    chartLabel: "خطط التجميل",
    chartDescription: "خطط وجلسات التجميل — بوتوكس، فيلر، ليزر",
    theme: {
      accent: "#db2777",
      accentLight: "#ec4899",
      accentDark: "#be185d",
      sidebarFrom: "#1a0a14",
      sidebarTo: "#4a044e",
      badgeBg: "#fce7f3",
      badgeText: "#be185d",
      softButton: "linear-gradient(135deg, #f472b6 0%, #db2777 50%, #be185d 100%)",
      glow: "#ec4899",
    },
    modules: SHARED_MODULES,
    procedures: [
      { name_ar: "استشارة تجميل", name_en: "Consult", price: 80, duration_minutes: 30 },
      { name_ar: "بوتوكس", name_en: "Botox", price: 450, duration_minutes: 45 },
      { name_ar: "فيلر شفاه", name_en: "Lip Filler", price: 600, duration_minutes: 60 },
      { name_ar: "فيلر خدود", name_en: "Cheek Filler", price: 700, duration_minutes: 60 },
      { name_ar: "جلسة ليزر", name_en: "Laser", price: 350, duration_minutes: 40 },
      { name_ar: "تقشير كيميائي", name_en: "Peel", price: 250, duration_minutes: 50 },
      { name_ar: "سكين بوستر", name_en: "Skin booster", price: 500, duration_minutes: 45 },
      { name_ar: "خيوط شد", name_en: "Threads", price: 1200, duration_minutes: 90 },
      { name_ar: "ميزوثيرابي", name_en: "Mesotherapy", price: 380, duration_minutes: 40 },
    ],
  },
  ophthalmology: {
    id: "ophthalmology",
    label_ar: "طب العيون",
    label_en: "Ophthalmology",
    short_ar: "عيون",
    chartLabel: "فحص النظر",
    chartDescription: "حدة البصر، ضغط العين، وفحوصات الشبكية",
    theme: {
      accent: "#2563eb",
      accentLight: "#3b82f6",
      accentDark: "#1d4ed8",
      sidebarFrom: "#0b1220",
      sidebarTo: "#1e3a8a",
      badgeBg: "#dbeafe",
      badgeText: "#1d4ed8",
      softButton: "linear-gradient(135deg, #60a5fa 0%, #2563eb 50%, #1d4ed8 100%)",
      glow: "#3b82f6",
    },
    modules: SHARED_MODULES,
    procedures: [
      { name_ar: "فحص نظر شامل", name_en: "Eye Exam", price: 100, duration_minutes: 40 },
      { name_ar: "قياس ضغط العين", name_en: "IOP", price: 60, duration_minutes: 20 },
      { name_ar: "فحص قاع العين", name_en: "Fundus", price: 120, duration_minutes: 30 },
      { name_ar: "وصفة نظارات", name_en: "Rx Glasses", price: 50, duration_minutes: 25 },
      { name_ar: "إزالة جسم غريب", name_en: "FB Removal", price: 180, duration_minutes: 30 },
      { name_ar: "فحص تماس عدسات", name_en: "Contact lens fit", price: 90, duration_minutes: 30 },
      { name_ar: "حقول بصرية", name_en: "Visual fields", price: 150, duration_minutes: 35 },
      { name_ar: "تصوير OCT", name_en: "OCT scan", price: 220, duration_minutes: 25 },
    ],
  },
  ent: {
    id: "ent",
    label_ar: "أنف وأذن وحنجرة",
    label_en: "ENT",
    short_ar: "أ.أ.ح",
    chartLabel: "فحص أ.أ.ح",
    chartDescription: "فحوصات الأذن والأنف والحنجرة السريرية",
    theme: {
      accent: "#059669",
      accentLight: "#10b981",
      accentDark: "#047857",
      sidebarFrom: "#0a1612",
      sidebarTo: "#064e3b",
      badgeBg: "#d1fae5",
      badgeText: "#047857",
      softButton: "linear-gradient(135deg, #34d399 0%, #059669 50%, #047857 100%)",
      glow: "#10b981",
    },
    modules: SHARED_MODULES,
    procedures: [
      { name_ar: "فحص أذن", name_en: "Ear Exam", price: 70, duration_minutes: 25 },
      { name_ar: "غسيل أذن", name_en: "Ear Wash", price: 90, duration_minutes: 20 },
      { name_ar: "فحص أنف وحنجرة", name_en: "Nose/Throat", price: 100, duration_minutes: 30 },
      { name_ar: "منظار حنجرة", name_en: "Laryngoscopy", price: 220, duration_minutes: 40 },
      { name_ar: "اختبار سمع", name_en: "Audiometry", price: 150, duration_minutes: 45 },
      { name_ar: "تخطيط سمع كامل", name_en: "Full audiogram", price: 180, duration_minutes: 50 },
      { name_ar: "كي أنف", name_en: "Nasal cautery", price: 160, duration_minutes: 25 },
      { name_ar: "استشارة طنين", name_en: "Tinnitus consult", price: 120, duration_minutes: 35 },
    ],
  },
  dermatology: {
    id: "dermatology",
    label_ar: "الأمراض الجلدية",
    label_en: "Dermatology",
    short_ar: "جلدية",
    chartLabel: "خريطة الآفات الجلدية",
    chartDescription: "تسجيل الآفات والمناطق المصابة والمتابعة",
    theme: {
      accent: "#0d9488",
      accentLight: "#14b8a6",
      accentDark: "#0f766e",
      sidebarFrom: "#0a1414",
      sidebarTo: "#134e4a",
      badgeBg: "#ccfbf1",
      badgeText: "#0f766e",
      softButton: "linear-gradient(135deg, #2dd4bf 0%, #0d9488 50%, #0f766e 100%)",
      glow: "#14b8a6",
    },
    modules: SHARED_MODULES,
    procedures: [
      { name_ar: "استشارة جلدية", name_en: "Derm Consult", price: 80, duration_minutes: 30 },
      { name_ar: "فحص شامة", name_en: "Mole Check", price: 100, duration_minutes: 25 },
      { name_ar: "خزعة جلدية", name_en: "Biopsy", price: 280, duration_minutes: 40 },
      { name_ar: "علاج ليزر جلدي", name_en: "Derm Laser", price: 320, duration_minutes: 45 },
      { name_ar: "تجميد ثآليل", name_en: "Cryotherapy", price: 150, duration_minutes: 20 },
      { name_ar: "ديرموسكوبي", name_en: "Dermoscopy", price: 120, duration_minutes: 20 },
      { name_ar: "حقن موضعي", name_en: "Local injection", price: 180, duration_minutes: 25 },
      { name_ar: "علاج حب شباب", name_en: "Acne therapy", price: 200, duration_minutes: 30 },
    ],
  },
};

export const SPECIALTY_LIST = Object.values(SPECIALTIES);

export function getSpecialty(code: SpecialtyCode | string | null | undefined): SpecialtyDef {
  if (code && code in SPECIALTIES) return SPECIALTIES[code as SpecialtyCode];
  return SPECIALTIES.dental;
}

export function specialtyHasModule(code: SpecialtyCode | string | null | undefined, module: SpecialtyModule): boolean {
  return getSpecialty(code).modules.includes(module);
}

export function isDentalSpecialty(code: SpecialtyCode | string | null | undefined): boolean {
  return getSpecialty(code).id === "dental";
}

/** Map specialty modules to existing permission keys */
export function moduleToPermission(module: SpecialtyModule): Permission {
  return module as Permission;
}

/** Primary clinical action for specialty welcome / quick-start */
export function specialtyPrimaryHref(code: SpecialtyCode | string | null | undefined): string {
  if (isDentalSpecialty(code)) return "/dental-chart";
  return "/clinical-chart";
}

export function specialtyPrimaryLabel(code: SpecialtyCode | string | null | undefined, locale: "ar" | "en" = "ar"): string {
  const spec = getSpecialty(code);
  if (locale === "en") {
    const en: Record<SpecialtyCode, string> = {
      dental: "Open dental chart",
      cosmetic: "Open injection plan",
      ophthalmology: "Open vision exam",
      ent: "Open ear / nose / throat exam",
      dermatology: "Open body lesion map",
    };
    return en[spec.id];
  }
  const ar: Record<SpecialtyCode, string> = {
    dental: "افتح المخطط السني",
    cosmetic: "افتح خطة الحقن",
    ophthalmology: "افتح فحص النظر",
    ent: "افتح فحص الأذن والأنف والحلق",
    dermatology: "افتح خريطة الجسم",
  };
  return ar[spec.id];
}

export function specialtyWelcomeBlurb(code: SpecialtyCode | string | null | undefined, locale: "ar" | "en" = "ar"): string {
  const spec = getSpecialty(code);
  if (locale === "en") {
    const en: Record<SpecialtyCode, string> = {
      dental: "Start with the FDI odontogram — chart conditions and surfaces in one place.",
      cosmetic: "Jump straight into multi-point injection mapping and freehand clinical notes.",
      ophthalmology: "Begin with visual acuity, IOP, and fundus workflow.",
      ent: "Open the ear, nose, and throat clinical exam tools.",
      dermatology: "Map lesions on the body diagram and track follow-ups.",
    };
    return en[spec.id];
  }
  const ar: Record<SpecialtyCode, string> = {
    dental: "ابدأ مباشرة من المخطط السني — تسجيل الحالات والأسطح بنظام FDI.",
    cosmetic: "انتقل فوراً إلى خريطة الحقن متعددة النقاط والملاحظات السريرية.",
    ophthalmology: "ابدأ بفحص حدة البصر وضغط العين وقاع العين.",
    ent: "افتح أدوات فحص الأذن والأنف والحلق السريرية.",
    dermatology: "ارسم الآفات على خريطة الجسم وتابع الجلسات.",
  };
  return ar[spec.id];
}
