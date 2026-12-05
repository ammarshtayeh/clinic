"use client";

import { useLocale } from "@/lib/i18n/locale";
import type { SpecialtyCode } from "@/lib/specialties/registry";

const TEMPLATES: Record<SpecialtyCode, { id: string; ar: string; en: string; data: Record<string, string> }[]> = {
  ophthalmology: [
    { id: "routine", ar: "فحص روتيني", en: "Routine exam", data: { pupils: "PERRLA", anterior: "طبيعي", fundus: "طبيعي", diagnosis: "سليم", plan: "متابعة سنوية" } },
    { id: "myopia", ar: "قصر نظر", en: "Myopia", data: { diagnosis: "قصر نظر", plan: "وصفة نظارات · متابعة ٦ أشهر" } },
    { id: "glaucoma", ar: "جلوكوما متابعة", en: "Glaucoma f/u", data: { diagnosis: "جلوكوما مشتبهة", plan: "متابعة IOP · حقول بصرية" } },
  ],
  ent: [
    { id: "otitis", ar: "التهاب أذن وسطى", en: "Otitis media", data: { ear_r_findings: "احمرار طبلية", diagnosis: "التهاب أذن وسطى", plan: "مضاد حيوي · مسكن" } },
    { id: "sinus", ar: "التهاب جيوب", en: "Sinusitis", data: { nose_discharge: "مخاطي صديدي", diagnosis: "التهاب جيوب أنفية", plan: "غسول · مضاد احتقان" } },
    { id: "hearing", ar: "ضعف سمع", en: "Hearing loss", data: { hearing: "نقص توصيلي", diagnosis: "ضعف سمع", plan: "تخطيط سمع · متابعة" } },
  ],
  cosmetic: [
    { id: "botox", ar: "بوتوكس جبهة", en: "Forehead Botox", data: { procedure: "botox", treatment_area: "الجبهة", diagnosis: "خطوط تعبيرية", plan: "بوتوكس ٢٠ وحدة" } },
    { id: "filler", ar: "فيلر شفاه", en: "Lip filler", data: { procedure: "filler", treatment_area: "الشفاه", diagnosis: "نقص حجم", plan: "١ مل فيلر" } },
  ],
  dermatology: [
    { id: "acne", ar: "حب شباب", en: "Acne", data: { diagnosis: "حب شباب التهابي", plan: "ريتينويد موضعي · متابعة" } },
    { id: "eczema", ar: "إكزيما", en: "Eczema", data: { diagnosis: "إكزيما تأتبية", plan: "مرطب · كورتيزون خفيف" } },
    { id: "mole", ar: "فحص شامة", en: "Mole check", data: { diagnosis: "شامة سليمة", plan: "مراقبة ABCDE" } },
  ],
  dental: [
    { id: "checkup", ar: "فحص وتنظيف", en: "Checkup + clean", data: { diagnosis: "فحص دوري", plan: "تنظيف · فلورايد" } },
    { id: "rct", ar: "علاج عصب", en: "Root canal", data: { diagnosis: "التهاب لب", plan: "علاج عصب · تاج لاحق" } },
    { id: "extract", ar: "خلع", en: "Extraction", data: { diagnosis: "ضرس غير قابل للترميم", plan: "خلع جراحي / بسيط" } },
  ],
};

/** Cliniko-style smart templates — one tap fills common exam fields. */
export function ExamTemplates({
  specialty,
  onApply,
}: {
  specialty: SpecialtyCode;
  onApply: (partial: Record<string, string>) => void;
}) {
  const { locale } = useLocale();
  const list = TEMPLATES[specialty] ?? [];
  if (!list.length) return null;
  return (
    <div className="mb-4 rounded-2xl border border-dashed border-cyan-300/60 bg-cyan-50/40 p-3 dark:bg-cyan-950/20">
      <p className="mb-2 text-[10px] font-black uppercase tracking-widest text-cyan-800 dark:text-cyan-300">
        {locale === "ar" ? "قوالب سريعة" : "Quick templates"}
      </p>
      <div className="flex flex-wrap gap-2">
        {list.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => onApply(t.data)}
            className="rounded-xl border border-cyan-200 bg-white px-3 py-1.5 text-xs font-bold text-cyan-900 shadow-sm transition hover:bg-cyan-100 dark:border-cyan-800 dark:bg-slate-900 dark:text-cyan-200"
          >
            {locale === "ar" ? t.ar : t.en}
          </button>
        ))}
      </div>
    </div>
  );
}
