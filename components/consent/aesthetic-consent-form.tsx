"use client";

import { useMemo, useState } from "react";
import clsx from "clsx";
import { Printer, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/lib/toast-store";
import {
  AestheticConsentData, MEDICAL_CONDITIONS, MEDICAL_EXTRA, MEDICATION_QUESTIONS,
  SKIN_CONCERNS, PREVIOUS_TREATMENTS, SKIN_TYPES, SKINCARE_PRODUCTS, LIFESTYLE_QUESTIONS,
  calcAge, type Yn,
} from "@/lib/consent/aesthetic-form";

function Section({ n, en, ar, children }: { n: number; en: string; ar: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-white/10 pt-6">
      <h2 className="mb-4 text-sm font-black tracking-wide text-white md:text-base">
        {n}. {en} <span className="text-slate-400">| {ar}</span>
      </h2>
      {children}
    </section>
  );
}

function LineField({
  label, value, onChange, className, type = "text", dir,
}: {
  label: string; value: string; onChange: (v: string) => void; className?: string; type?: string; dir?: string;
}) {
  return (
    <label className={clsx("flex flex-wrap items-baseline gap-2 text-sm text-slate-200", className)}>
      <span className="shrink-0 font-semibold text-slate-300">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        dir={dir}
        className="min-w-[120px] flex-1 border-0 border-b border-slate-500 bg-transparent px-1 py-1 text-white outline-none focus:border-pink-400"
      />
    </label>
  );
}

function YnRow({ label, value, onChange }: { label: string; value: Yn; onChange: (v: Yn) => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/5 py-2.5 text-sm">
      <span className="text-slate-300">{label}</span>
      <div className="flex gap-4">
        {(["yes", "no"] as const).map((opt) => (
          <label key={opt} className="flex cursor-pointer items-center gap-1.5 text-xs font-bold text-slate-300">
            <input type="radio" checked={value === opt} onChange={() => onChange(opt)} className="accent-pink-500" />
            {opt === "yes" ? "Yes" : "No"}
          </label>
        ))}
      </div>
    </div>
  );
}

function CheckGrid({
  items, selected, onToggle, other, otherValue, onOther,
}: {
  items: readonly { key: string; en: string; ar: string }[];
  selected: string[];
  onToggle: (key: string) => void;
  other?: boolean;
  otherValue?: string;
  onOther?: (v: string) => void;
}) {
  return (
    <div className="space-y-2">
      <div className="grid gap-2 sm:grid-cols-2">
        {items.map((it) => (
          <label key={it.key} className="flex cursor-pointer items-center gap-2 text-sm text-slate-300">
            <input
              type="checkbox"
              checked={selected.includes(it.key)}
              onChange={() => onToggle(it.key)}
              className="accent-pink-500"
            />
            <span>{it.en} <span className="text-slate-500">({it.ar})</span></span>
          </label>
        ))}
      </div>
      {other && (
        <LineField label="Other:" value={otherValue ?? ""} onChange={onOther ?? (() => {})} />
      )}
    </div>
  );
}

interface Props {
  initial: AestheticConsentData;
  onSave: (data: AestheticConsentData) => Promise<void>;
  saving?: boolean;
}

export function AestheticConsentForm({ initial, onSave, saving }: Props) {
  const [data, setData] = useState<AestheticConsentData>(initial);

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
    if (!data.full_name.trim()) { toast.error("أدخل اسم المريض"); return; }
    if (!data.consent_acknowledged) { toast.error("يجب تأكيد الموافقة"); return; }
    await onSave({ ...data, age: age || data.age });
  };

  const handlePrint = () => window.print();

  return (
    <div className="consent-print-area mx-auto max-w-3xl rounded-3xl border border-white/10 bg-[#0c0c0e] p-5 text-white shadow-2xl md:p-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-pink-400">Consent Form</p>
          <h1 className="text-2xl font-black">نموذج الموافقة والاستبيان التجميلي</h1>
        </div>
        <div className="flex gap-2 no-print">
          <Button variant="ghost" size="sm" onClick={handlePrint}><Printer size={16} /> طباعة</Button>
          <Button size="sm" loading={saving} onClick={handleSave} className="!bg-pink-600"><Save size={16} /> حفظ</Button>
        </div>
      </div>

      <div className="mb-6 space-y-3">
        <LineField label="Clinic Name:" value={data.clinic_name} onChange={(v) => set("clinic_name", v)} />
        <LineField label="Date:" value={data.form_date} onChange={(v) => set("form_date", v)} type="date" dir="ltr" />
      </div>

      <Section n={1} en="PATIENT INFORMATION" ar="البيانات الشخصية">
        <div className="space-y-3">
          <LineField label="• Full Name:" value={data.full_name} onChange={(v) => set("full_name", v)} />
          <div className="flex flex-wrap gap-4">
            <LineField label="• Date of Birth:" value={data.date_of_birth} onChange={(v) => set("date_of_birth", v)} type="date" dir="ltr" className="flex-1" />
            <label className="flex items-baseline gap-2 text-sm text-slate-300">
              <span>Age:</span>
              <span className="min-w-[48px] border-b border-slate-500 px-2 font-bold text-white">{age || "—"}</span>
            </label>
          </div>
          <LineField label="• Phone Number:" value={data.phone} onChange={(v) => set("phone", v)} dir="ltr" />
          <LineField label="• ID Number:" value={data.id_number} onChange={(v) => set("id_number", v)} dir="ltr" />
          <LineField label="• Emergency Contact & Phone:" value={data.emergency_contact} onChange={(v) => set("emergency_contact", v)} />
        </div>
      </Section>

      <Section n={2} en="MEDICAL HISTORY" ar="التاريخ الطبي">
        <p className="mb-3 text-xs text-slate-500">Do you have or have you ever had any of the following?</p>
        {MEDICAL_CONDITIONS.map((c) => (
          <YnRow key={c.key} label={`${c.en} — ${c.ar}`} value={data.medical[c.key] ?? null} onChange={(v) => setYn("medical", c.key, v)} />
        ))}
        <div className="mt-4 space-y-1">
          {MEDICAL_EXTRA.map((c) => (
            <YnRow key={c.key} label={c.en} value={data.medical_extra[c.key] ?? null} onChange={(v) => setYn("medical_extra", c.key, v)} />
          ))}
        </div>
      </Section>

      <Section n={3} en="MEDICATIONS & ALLERGIES" ar="الأدوية والحساسية">
        {MEDICATION_QUESTIONS.map((c) => (
          <YnRow key={c.key} label={c.en} value={data.medications[c.key] ?? null} onChange={(v) => setYn("medications", c.key, v)} />
        ))}
        <div className="mt-4">
          <p className="mb-2 text-sm font-semibold text-slate-300">Known Allergies / Current Medications:</p>
          <textarea
            value={data.allergies_notes}
            onChange={(e) => set("allergies_notes", e.target.value)}
            rows={3}
            className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-pink-400"
          />
        </div>
      </Section>

      <Section n={4} en="CURRENT SKIN CONCERNS" ar="المشاكل الجلدية الحالية">
        <CheckGrid
          items={SKIN_CONCERNS}
          selected={data.skin_concerns}
          onToggle={(k) => toggleArr("skin_concerns", k)}
          other
          otherValue={data.skin_concerns_other}
          onOther={(v) => set("skin_concerns_other", v)}
        />
      </Section>

      <Section n={5} en="PREVIOUS AESTHETIC TREATMENTS" ar="العلاجات التجميلية السابقة">
        <p className="mb-3 text-xs text-slate-500">Have you previously undergone any of the following?</p>
        <CheckGrid
          items={PREVIOUS_TREATMENTS}
          selected={data.previous_treatments}
          onToggle={(k) => toggleArr("previous_treatments", k)}
          other
          otherValue={data.previous_treatments_other}
          onOther={(v) => set("previous_treatments_other", v)}
        />
        <div className="mt-4 space-y-3">
          <LineField label="• Date of Last Treatment:" value={data.last_treatment_date} onChange={(v) => set("last_treatment_date", v)} type="date" dir="ltr" />
          <YnRow label="Any Previous Complications or Adverse Reactions?" value={data.previous_complications} onChange={(v) => set("previous_complications", v)} />
          <textarea
            placeholder="Please provide details..."
            value={data.complications_details}
            onChange={(e) => set("complications_details", e.target.value)}
            rows={2}
            className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-pink-400"
          />
        </div>
      </Section>

      <Section n={6} en="CURRENT SKINCARE ROUTINE" ar="روتين العناية بالبشرة">
        <p className="mb-2 text-sm font-semibold text-slate-300">Current Skin Type:</p>
        <div className="mb-4 flex flex-wrap gap-3">
          {SKIN_TYPES.map((t) => (
            <label key={t.key} className="flex items-center gap-1.5 text-sm text-slate-300">
              <input type="checkbox" checked={data.skin_type.includes(t.key)} onChange={() => toggleArr("skin_type", t.key)} className="accent-pink-500" />
              {t.en}
            </label>
          ))}
        </div>
        <p className="mb-2 text-sm font-semibold text-slate-300">Current Skincare Products:</p>
        <CheckGrid
          items={SKINCARE_PRODUCTS}
          selected={data.skincare_products}
          onToggle={(k) => toggleArr("skincare_products", k)}
          other
          otherValue={data.skincare_other}
          onOther={(v) => set("skincare_other", v)}
        />
        <div className="mt-4 space-y-2">
          <YnRow label="Do you currently use any prescription skincare products?" value={data.prescription_skincare} onChange={(v) => set("prescription_skincare", v)} />
          <LineField label="Date of Last Retinol / Tretinoin Use:" value={data.last_retinol_date} onChange={(v) => set("last_retinol_date", v)} type="date" dir="ltr" />
          <YnRow label="Do you regularly use sunscreen?" value={data.uses_sunscreen} onChange={(v) => set("uses_sunscreen", v)} />
          <YnRow label="Have you recently been exposed to sunlight or tanning?" value={data.recent_sun} onChange={(v) => set("recent_sun", v)} />
        </div>
      </Section>

      <Section n={7} en="LIFESTYLE & ADDITIONAL INFORMATION" ar="نمط الحياة">
        {LIFESTYLE_QUESTIONS.map((c) => (
          <YnRow key={c.key} label={c.en} value={data.lifestyle[c.key] ?? null} onChange={(v) => setYn("lifestyle", c.key, v)} />
        ))}
        <textarea
          value={data.lifestyle_notes}
          onChange={(e) => set("lifestyle_notes", e.target.value)}
          rows={3}
          placeholder="Additional details..."
          className="mt-3 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-pink-400"
        />
      </Section>

      <Section n={8} en="TREATMENT INFORMATION" ar="معلومات الإجراء">
        <div className="space-y-3">
          <LineField label="• Treatment Name:" value={data.treatment_name} onChange={(v) => set("treatment_name", v)} />
          <LineField label="• Treatment Area:" value={data.treatment_area} onChange={(v) => set("treatment_area", v)} />
          <LineField label="• Device / Product:" value={data.device_product} onChange={(v) => set("device_product", v)} />
          <LineField label="• Session Number:" value={data.session_number} onChange={(v) => set("session_number", v)} />
          <LineField label="• Practitioner Name:" value={data.practitioner_name} onChange={(v) => set("practitioner_name", v)} />
        </div>
      </Section>

      <Section n={9} en="DECLARATION & CONSENT" ar="الإقرار والموافقة">
        <p className="mb-4 text-sm leading-relaxed text-slate-400">
          I confirm that the information provided is accurate. I understand the nature of the proposed aesthetic/dermatological
          treatment, possible risks and side effects, and I give informed consent to proceed. I agree to follow aftercare instructions.
          <br />
          أؤكد صحة المعلومات أعلاه، وأفهم طبيعة الإجراء التجميلي/الجلدي والمخاطر المحتملة، وأوافق على المتابعة والالتزام بتعليمات ما بعد العلاج.
        </p>
        <label className="mb-4 flex items-center gap-2 text-sm font-bold text-pink-300">
          <input type="checkbox" checked={data.consent_acknowledged} onChange={(e) => set("consent_acknowledged", e.target.checked)} className="accent-pink-500" />
          I acknowledge and consent / أقرّ وأوافق
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <LineField label="Patient Signature:" value={data.patient_signature} onChange={(v) => set("patient_signature", v)} />
          <LineField label="Practitioner Signature:" value={data.practitioner_signature} onChange={(v) => set("practitioner_signature", v)} />
        </div>
      </Section>

      <div className="mt-8 flex gap-3 no-print">
        <Button loading={saving} onClick={handleSave} className="flex-1 !bg-pink-600">حفظ النموذج</Button>
        <Button variant="ghost" onClick={handlePrint}>طباعة</Button>
      </div>
    </div>
  );
}
