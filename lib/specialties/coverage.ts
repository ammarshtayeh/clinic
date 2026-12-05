import type { SpecialtyCode } from "@/lib/specialties/registry";

export interface SpecialtyCoverageItem {
  id: string;
  ar: string;
  en: string;
  status: "ready" | "partial" | "planned";
  href?: string;
}

/** Honest coverage map vs real-world clinics — drives the specialty hub UI. */
export const SPECIALTY_COVERAGE: Record<SpecialtyCode, SpecialtyCoverageItem[]> = {
  dental: [
    { id: "odontogram", ar: "مخطط سني FDI", en: "FDI odontogram", status: "ready", href: "/dental-chart" },
    { id: "treatments", ar: "علاجات وخطط قابلة للتوسيع", en: "Extensible treatments & plans", status: "ready", href: "/procedures?tab=plans" },
    { id: "consent", ar: "موافقات علاج", en: "Treatment consents", status: "ready", href: "/consent-forms" },
    { id: "rx", ar: "وصفات", en: "Prescriptions", status: "ready", href: "/prescriptions" },
    { id: "billing", ar: "فواتير ومدفوعات", en: "Billing & payments", status: "ready", href: "/invoices" },
    { id: "imaging", ar: "أشعة وتصوير أسنان", en: "Dental imaging archive", status: "partial", href: "/files" },
    { id: "lab", ar: "أوامر مختبر الأسنان", en: "Dental lab orders", status: "partial", href: "/lab/dashboard" },
    { id: "ortho", ar: "تقويم ومتابعة أجهزة", en: "Ortho appliance tracking", status: "planned" },
    { id: "recall", ar: "تذكير تنظيف دوري", en: "Hygiene recall system", status: "planned" },
  ],
  cosmetic: [
    { id: "plans", ar: "خطط حقن/جلسات قابلة للتوسيع", en: "Extensible injection/session plans", status: "ready", href: "/clinical-chart" },
    { id: "catalog", ar: "فئات علاجات بلا حد", en: "Unlimited treatment categories", status: "ready", href: "/procedures?tab=categories" },
    { id: "photos", ar: "قبل/بعد عبر الملفات", en: "Before/after via files", status: "partial", href: "/files" },
    { id: "consent", ar: "موافقة تجميلية", en: "Aesthetic consent", status: "ready", href: "/consent-forms" },
    { id: "inventory", ar: "مخزون مواد الحقن", en: "Injectables inventory", status: "planned" },
    { id: "packages", ar: "باقات جلسات", en: "Session packages", status: "planned" },
  ],
  ophthalmology: [
    { id: "va", ar: "حدة بصر وانكسار", en: "VA & refraction", status: "ready", href: "/clinical-chart" },
    { id: "iop", ar: "ضغط العين", en: "IOP charting", status: "ready", href: "/clinical-chart" },
    { id: "rx", ar: "وصفة نظارات", en: "Glasses Rx", status: "ready", href: "/clinical-chart" },
    { id: "templates", ar: "قوالب فحوص قابلة للتوسيع", en: "Extensible exam templates", status: "ready", href: "/procedures?tab=plans" },
    { id: "fields", ar: "حقول بصرية", en: "Visual fields", status: "planned" },
    { id: "oct", ar: "أرشيف OCT/قاع عين", en: "OCT / fundus archive", status: "partial", href: "/files" },
  ],
  ent: [
    { id: "ears", ar: "فحص أذن يمين/يسار", en: "R/L ear exam", status: "ready", href: "/clinical-chart" },
    { id: "audiogram", ar: "مخطط سمع", en: "Audiogram", status: "ready", href: "/clinical-chart" },
    { id: "nose", ar: "أنف وحنجرة", en: "Nose & throat", status: "ready", href: "/clinical-chart" },
    { id: "templates", ar: "قوالب قابلة للتوسيع", en: "Extensible templates", status: "ready", href: "/procedures?tab=plans" },
    { id: "scopes", ar: "أرشيف مناظير", en: "Scope image archive", status: "partial", href: "/files" },
    { id: "vestibular", ar: "اختبارات توازن", en: "Vestibular tests", status: "planned" },
  ],
  dermatology: [
    { id: "lesions", ar: "خريطة آفات", en: "Lesion map", status: "ready", href: "/clinical-chart" },
    { id: "templates", ar: "قوالب تشخيص/خطة", en: "Dx/plan templates", status: "ready", href: "/procedures?tab=plans" },
    { id: "photos", ar: "صور سريرية", en: "Clinical photos", status: "partial", href: "/files" },
    { id: "biopsy", ar: "متابعة خزعات", en: "Biopsy tracking", status: "planned" },
    { id: "dermoscopy", ar: "ديرموسكوبي", en: "Dermoscopy notes", status: "planned" },
  ],
};
