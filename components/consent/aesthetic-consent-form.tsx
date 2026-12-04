"use client";

import { useMemo, useState } from "react";
import clsx from "clsx";
import { Printer, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/lib/toast-store";
import { useLocale } from "@/lib/i18n/locale";
import {
  AestheticConsentData, MEDICAL_CONDITIONS, MEDICAL_EXTRA, MEDICATION_QUESTIONS,
  SKIN_CONCERNS, PREVIOUS_TREATMENTS, SKIN_TYPES, SKINCARE_PRODUCTS, LIFESTYLE_QUESTIONS,
  calcAge, type Yn,
} from "@/lib/consent/aesthetic-form";

/** Section header matching reference: "1. ENGLISH | العربية" */
function Section({ n, en, ar, children }: { n: number; en: string; ar: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="mb-4 border-b border-white/15 pb-2 text-[15px] font-bold tracking-wide text-white">
        {n}. {en} <span className="font-normal text-slate-400">| {ar}</span>
      </h2>
      {children}
    </section>
  );
}

/** Underline fill-in field like the paper/digital reference form */
function LineField({
  label, value, onChange, className, type = "text", dir, wide,
}: {
  label: string; value: string; onChange: (v: string) => void; className?: string; type?: string; dir?: string; wide?: boolean;
}) {
  return (
    <label className={clsx("flex flex-wrap items-baseline gap-x-2 gap-y-1 text-[14px] text-white", className)}>
      <span className="shrink-0 text-slate-200">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        dir={dir}
        className={clsx(
          "border-0 border-b border-white/40 bg-transparent px-1 py-0.5 text-white outline-none focus:border-white",
          wide ? "min-w-[200px] flex-1" : "min-w-[100px] flex-1",
        )}
      />
    </label>
  );
}

/** Square Yes/No checkboxes matching reference (not radios) */
function YnChecks({ value, onChange }: { value: Yn; onChange: (v: Yn) => void }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-4 text-[13px] text-white">
      <label className="inline-flex cursor-pointer items-center gap-1.5">
        <input
          type="checkbox"
          checked={value === "yes"}
          onChange={() => onChange(value === "yes" ? null : "yes")}
          className="h-3.5 w-3.5 accent-white"
        />
        Yes
      </label>
      <label className="inline-flex cursor-pointer items-center gap-1.5">
        <input
          type="checkbox"
          checked={value === "no"}
          onChange={() => onChange(value === "no" ? null : "no")}
          className="h-3.5 w-3.5 accent-white"
        />
        No
      </label>
    </span>
  );
}

/** Medical history table row: condition + Yes/No columns */
function MedicalRow({ label, value, onChange }: { label: string; value: Yn; onChange: (v: Yn) => void }) {
  return (
    <div className="grid grid-cols-[1fr_auto] items-center gap-4 border-b border-white/10 py-2.5 text-[14px]">
      <span className="text-slate-200">{label}</span>
      <YnChecks value={value} onChange={onChange} />
    </div>
  );
}

/** Bulleted question with inline Yes/No */
function BulletYn({ en, ar, value, onChange }: { en: string; ar?: string; value: Yn; onChange: (v: Yn) => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 py-2 text-[14px]">
      <span className="text-slate-200">
        <span className="mr-1">•</span>
        {en}
        {ar ? <span className="mt-0.5 block text-[12px] text-slate-500" dir="rtl">{ar}</span> : null}
      </span>
      <YnChecks value={value} onChange={onChange} />
    </div>
  );
}

function CheckItem({
  label, checked, onChange,
}: { label: string; checked: boolean; onChange: () => void }) {
  return (
    <label className="flex cursor-pointer items-start gap-2 text-[14px] text-slate-200">
      <input type="checkbox" checked={checked} onChange={onChange} className="mt-1 h-3.5 w-3.5 shrink-0 accent-white" />
      <span>{label}</span>
    </label>
  );
}

interface Props {
  initial: AestheticConsentData;
  onSave: (data: AestheticConsentData) => Promise<void>;
  saving?: boolean;
}

export function AestheticConsentForm({ initial, onSave, saving }: Props) {
  const { t, locale } = useLocale();
  const [data, setData] = useState<AestheticConsentData>(() => ({
    ...initial,
    patient_sign_date: initial.patient_sign_date ?? "",
    practitioner_sign_date: initial.practitioner_sign_date ?? "",
  }));

  const set = <K extends keyof AestheticConsentData>(key: K, value: AestheticConsentData[K]) =>
    setData((d) => ({ ...d, [key]: value }));

  const toggleArr = (key: "skin_concerns" | "previous_treatments" | "skin_type" | "skincare_products", item: string) => {
    setData((d) => {
      const arr = d[key];
      return { ...d, [key]: arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item] };
    });
  };

  const setYn = (group: "medical" | "medical_extra" | "medications" | "lifestyle", key: string, v: Yn) => {
    setData((d) => ({ ...d, [group]: { ...d[group], [key]: v } }));
  };

  const age = useMemo(() => calcAge(data.date_of_birth), [data.date_of_birth]);

  const handleSave = async () => {
    if (!data.full_name.trim()) { toast.error(t.required); return; }
    if (!data.consent_acknowledged) { toast.error(t.required); return; }
    await onSave({ ...data, age: age || data.age });
  };

  return (
    <div className="consent-print-area mx-auto max-w-2xl bg-[#0a0a0a] px-5 py-8 text-white shadow-2xl md:px-10 md:py-10" dir={locale === "ar" ? "rtl" : "ltr"}>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 no-print">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-pink-400">Consent Form</p>
          <h1 className="text-xl font-black md:text-2xl">{t.consent.aestheticTitle}</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={() => window.print()}><Printer size={16} /> {t.print}</Button>
          <Button size="sm" loading={saving} onClick={handleSave} className="!bg-white !text-black"><Save size={16} /> {t.save}</Button>
        </div>
      </div>

      {/* Header — matches image 1: Clinic Name + Date only */}
      <div className="space-y-4 text-[14px]">
        <LineField label="Clinic Name:" value={data.clinic_name} onChange={(v) => set("clinic_name", v)} wide />
        <LineField label="Date:" value={data.form_date} onChange={(v) => set("form_date", v)} type="date" dir="ltr" />
      </div>

      {/* 1. PATIENT INFORMATION */}
      <Section n={1} en="PATIENT INFORMATION" ar="البيانات الشخصية">
        <div className="space-y-3.5">
          <LineField label="• Full Name:" value={data.full_name} onChange={(v) => set("full_name", v)} wide />
          <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2">
            <LineField label="• Date of Birth:" value={data.date_of_birth} onChange={(v) => set("date_of_birth", v)} type="date" dir="ltr" className="min-w-[220px] flex-1" />
            <label className="flex items-baseline gap-2 text-[14px] text-white">
              <span className="text-slate-200">Age:</span>
              <span className="min-w-[48px] border-b border-white/40 px-2 pb-0.5 font-medium">{age || "\u00a0"}</span>
            </label>
          </div>
          <LineField label="• Phone Number:" value={data.phone} onChange={(v) => set("phone", v)} dir="ltr" />
          <LineField label="• ID Number:" value={data.id_number} onChange={(v) => set("id_number", v)} dir="ltr" />
          <LineField label="• Emergency Contact & Phone:" value={data.emergency_contact} onChange={(v) => set("emergency_contact", v)} wide />
        </div>
      </Section>

      {/* 2. MEDICAL HISTORY */}
      <Section n={2} en="MEDICAL HISTORY" ar="التاريخ الطبي">
        <p className="mb-3 text-[13px] text-slate-400">Do you have or have you ever had any of the following?</p>
        <div className="mb-1 grid grid-cols-[1fr_auto] gap-4 text-[12px] font-semibold text-slate-500">
          <span />
          <span className="flex w-[110px] justify-between px-0.5"><span>Yes</span><span>No</span></span>
        </div>
        {MEDICAL_CONDITIONS.map((c) => (
          <MedicalRow
            key={c.key}
            label={`${c.en}  ·  ${c.ar}`}
            value={data.medical[c.key] ?? null}
            onChange={(v) => setYn("medical", c.key, v)}
          />
        ))}
        <div className="mt-5 space-y-1">
          {MEDICAL_EXTRA.map((c) => (
            <BulletYn
              key={c.key}
              en={c.en}
              ar={c.ar}
              value={data.medical_extra[c.key] ?? null}
              onChange={(v) => setYn("medical_extra", c.key, v)}
            />
          ))}
        </div>
      </Section>

      {/* 3. MEDICATIONS & ALLERGIES */}
      <Section n={3} en="MEDICATIONS & ALLERGIES" ar="الأدوية والحساسية">
        {MEDICATION_QUESTIONS.map((c) => (
          <BulletYn
            key={c.key}
            en={c.en}
            ar={c.ar}
            value={data.medications[c.key] ?? null}
            onChange={(v) => setYn("medications", c.key, v)}
          />
        ))}
        <div className="mt-5">
          <p className="mb-2 text-[14px] text-slate-200">Known Allergies / Current Medications:</p>
          <textarea
            value={data.allergies_notes}
            onChange={(e) => set("allergies_notes", e.target.value)}
            rows={2}
            className="w-full resize-y border-0 border-b border-white/30 bg-transparent px-0 py-1 text-[14px] text-white outline-none focus:border-white"
          />
        </div>
      </Section>

      {/* 4. CURRENT SKIN CONCERNS */}
      <Section n={4} en="CURRENT SKIN CONCERNS" ar="المشاكل الجلدية الحالية">
        <p className="mb-3 text-[13px] text-slate-400">Current Skin Concerns:</p>
        <div className="space-y-2.5">
          {SKIN_CONCERNS.map((it) => (
            <CheckItem
              key={it.key}
              label={`${it.en}  (${it.ar})`}
              checked={data.skin_concerns.includes(it.key)}
              onChange={() => toggleArr("skin_concerns", it.key)}
            />
          ))}
          <LineField label="Other:" value={data.skin_concerns_other} onChange={(v) => set("skin_concerns_other", v)} />
        </div>
      </Section>

      {/* 5. PREVIOUS AESTHETIC TREATMENTS */}
      <Section n={5} en="PREVIOUS AESTHETIC TREATMENTS" ar="العلاجات التجميلية السابقة">
        <p className="mb-3 text-[13px] text-slate-400">Have you previously undergone any of the following?</p>
        <div className="space-y-2.5">
          {PREVIOUS_TREATMENTS.map((it) => (
            <CheckItem
              key={it.key}
              label={`${it.en}  (${it.ar})`}
              checked={data.previous_treatments.includes(it.key)}
              onChange={() => toggleArr("previous_treatments", it.key)}
            />
          ))}
          <LineField label="Other:" value={data.previous_treatments_other} onChange={(v) => set("previous_treatments_other", v)} />
        </div>
        <div className="mt-5 space-y-3">
          <LineField label="• Date of Last Treatment:" value={data.last_treatment_date} onChange={(v) => set("last_treatment_date", v)} type="date" dir="ltr" />
          <BulletYn
            en="Any Previous Complications or Adverse Reactions?"
            ar="هل حدثت مضاعفات أو تفاعلات سابقة؟"
            value={data.previous_complications}
            onChange={(v) => set("previous_complications", v)}
          />
          <div>
            <p className="mb-1 text-[14px] text-slate-200">Please provide details:</p>
            <textarea
              value={data.complications_details}
              onChange={(e) => set("complications_details", e.target.value)}
              rows={2}
              className="w-full resize-y border-0 border-b border-white/30 bg-transparent px-0 py-1 text-[14px] text-white outline-none focus:border-white"
            />
          </div>
        </div>
      </Section>

      {/* 6. CURRENT SKINCARE ROUTINE */}
      <Section n={6} en="CURRENT SKINCARE ROUTINE" ar="روتين العناية بالبشرة">
        <p className="mb-2 text-[14px] text-slate-200">Current Skin Type:</p>
        <div className="mb-5 flex flex-wrap gap-x-5 gap-y-2">
          {SKIN_TYPES.map((t) => (
            <CheckItem
              key={t.key}
              label={`${t.en} (${t.ar})`}
              checked={data.skin_type.includes(t.key)}
              onChange={() => toggleArr("skin_type", t.key)}
            />
          ))}
        </div>
        <p className="mb-2 text-[14px] text-slate-200">Current Skincare Products:</p>
        <div className="space-y-2.5">
          {SKINCARE_PRODUCTS.map((it) => (
            <CheckItem
              key={it.key}
              label={`${it.en}  (${it.ar})`}
              checked={data.skincare_products.includes(it.key)}
              onChange={() => toggleArr("skincare_products", it.key)}
            />
          ))}
          <LineField label="Other:" value={data.skincare_other} onChange={(v) => set("skincare_other", v)} />
        </div>
        <div className="mt-5 space-y-2">
          <BulletYn
            en="Do you currently use any prescription skincare products?"
            ar="هل تستخدمين منتجات عناية بوصفة طبية؟"
            value={data.prescription_skincare}
            onChange={(v) => set("prescription_skincare", v)}
          />
          <LineField label="• Date of Last Retinol / Tretinoin Use:" value={data.last_retinol_date} onChange={(v) => set("last_retinol_date", v)} type="date" dir="ltr" />
          <BulletYn
            en="Do you regularly use sunscreen?"
            ar="هل تستخدمين واقي شمس بانتظام؟"
            value={data.uses_sunscreen}
            onChange={(v) => set("uses_sunscreen", v)}
          />
          <BulletYn
            en="Have you recently been exposed to sunlight or tanning?"
            ar="هل تعرضتِ للشمس أو التسمير مؤخراً؟"
            value={data.recent_sun}
            onChange={(v) => set("recent_sun", v)}
          />
        </div>
      </Section>

      {/* 7. LIFESTYLE */}
      <Section n={7} en="LIFESTYLE & ADDITIONAL INFORMATION" ar="نمط الحياة">
        {LIFESTYLE_QUESTIONS.map((c) => (
          <BulletYn
            key={c.key}
            en={c.en}
            ar={c.ar}
            value={data.lifestyle[c.key] ?? null}
            onChange={(v) => setYn("lifestyle", c.key, v)}
          />
        ))}
        <div className="mt-3">
          <p className="mb-1 text-[13px] text-slate-400">Additional details:</p>
          <textarea
            value={data.lifestyle_notes}
            onChange={(e) => set("lifestyle_notes", e.target.value)}
            rows={4}
            className="w-full resize-y border-0 border-b border-white/30 bg-transparent px-0 py-1 text-[14px] leading-7 text-white outline-none focus:border-white"
            style={{ backgroundImage: "repeating-linear-gradient(transparent, transparent 27px, rgba(255,255,255,0.12) 28px)" }}
          />
        </div>
      </Section>

      {/* 8. TREATMENT INFORMATION */}
      <Section n={8} en="TREATMENT INFORMATION" ar="معلومات الإجراء">
        <div className="space-y-3.5">
          <LineField label="• Treatment Name:" value={data.treatment_name} onChange={(v) => set("treatment_name", v)} wide />
          <LineField label="• Treatment Area:" value={data.treatment_area} onChange={(v) => set("treatment_area", v)} wide />
          <LineField label="• Device / Product:" value={data.device_product} onChange={(v) => set("device_product", v)} wide />
          <LineField label="• Session Number:" value={data.session_number} onChange={(v) => set("session_number", v)} />
          <LineField label="• Practitioner Name:" value={data.practitioner_name} onChange={(v) => set("practitioner_name", v)} wide />
        </div>
      </Section>

      {/* 9. DECLARATION & CONSENT + signatures */}
      <Section n={9} en="DECLARATION & CONSENT" ar="الإقرار والموافقة">
        <p className="mb-3 text-[13px] leading-relaxed text-slate-300">
          I confirm that the information provided is accurate. I understand the nature of the proposed aesthetic / dermatological
          treatment, possible risks and side effects, and I give informed consent to proceed. I agree to follow aftercare instructions.
        </p>
        <p className="mb-5 text-[13px] leading-relaxed text-slate-400" dir="rtl">
          أؤكد صحة المعلومات أعلاه، وأفهم طبيعة الإجراء التجميلي/الجلدي والمخاطر المحتملة والآثار الجانبية، وأعطي موافقة مستنيرة للمتابعة، وألتزم بتعليمات ما بعد العلاج.
        </p>
        <label className="mb-6 flex items-center gap-2 text-[14px] font-semibold text-white">
          <input
            type="checkbox"
            checked={data.consent_acknowledged}
            onChange={(e) => set("consent_acknowledged", e.target.checked)}
            className="h-3.5 w-3.5 accent-white"
          />
          I acknowledge and consent / أقرّ وأوافق
        </label>
        <div className="space-y-5">
          <div className="flex flex-wrap items-baseline gap-x-8 gap-y-3">
            <LineField label="Patient Signature:" value={data.patient_signature} onChange={(v) => set("patient_signature", v)} className="min-w-[240px] flex-1" />
            <LineField label="Date:" value={data.patient_sign_date} onChange={(v) => set("patient_sign_date", v)} type="date" dir="ltr" className="min-w-[160px]" />
          </div>
          <div className="flex flex-wrap items-baseline gap-x-8 gap-y-3">
            <LineField label="Practitioner Signature:" value={data.practitioner_signature} onChange={(v) => set("practitioner_signature", v)} className="min-w-[240px] flex-1" />
            <LineField label="Date:" value={data.practitioner_sign_date} onChange={(v) => set("practitioner_sign_date", v)} type="date" dir="ltr" className="min-w-[160px]" />
          </div>
        </div>
      </Section>

      <div className="mt-8 flex gap-3 no-print">
        <Button loading={saving} onClick={handleSave} className="flex-1 !bg-white !text-black">حفظ النموذج</Button>
        <Button variant="ghost" onClick={() => window.print()}>طباعة</Button>
      </div>
    </div>
  );
}
