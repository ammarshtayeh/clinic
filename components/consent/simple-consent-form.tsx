"use client";

import { useState } from "react";
import { Printer, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/lib/toast-store";
import {
  SimpleConsentData, DENTAL_CONSENT_EXTRAS, EYE_CONSENT_EXTRAS, ENT_CONSENT_EXTRAS,
  type SpecialtyFormKind,
} from "@/lib/consent/specialty-forms";
import { useLocale } from "@/lib/i18n/locale";

const TITLES: Record<SpecialtyFormKind, { en: string; ar: string }> = {
  aesthetic: { en: "Aesthetic Consent", ar: "موافقة تجميلية" },
  dental: { en: "Dental Treatment Consent", ar: "موافقة علاج أسنان" },
  ophthalmology: { en: "Ophthalmology Consent", ar: "موافقة طب عيون" },
  ent: { en: "ENT Consent", ar: "موافقة أنف وأذن وحنجرة" },
  general: { en: "Medical Consent", ar: "موافقة طبية" },
};

function extrasFor(kind: SpecialtyFormKind) {
  if (kind === "dental") return DENTAL_CONSENT_EXTRAS;
  if (kind === "ophthalmology") return EYE_CONSENT_EXTRAS;
  if (kind === "ent") return ENT_CONSENT_EXTRAS;
  return [];
}

function Field({ label, value, onChange, type = "text", dir }: {
  label: string; value: string; onChange: (v: string) => void; type?: string; dir?: string;
}) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-semibold text-slate-600">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        dir={dir}
        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-slate-900 outline-none focus:border-cyan-500"
      />
    </label>
  );
}

export function SimpleConsentForm({
  kind, initial, accent = "#0891b2", onSave, saving,
}: {
  kind: SpecialtyFormKind;
  initial: SimpleConsentData;
  accent?: string;
  onSave: (data: SimpleConsentData) => Promise<void>;
  saving?: boolean;
}) {
  const { t } = useLocale();
  const [data, setData] = useState(initial);
  const title = TITLES[kind];
  const extras = extrasFor(kind);
  const set = <K extends keyof SimpleConsentData>(k: K, v: SimpleConsentData[K]) =>
    setData((d) => ({ ...d, [k]: v }));

  const save = async () => {
    if (!data.full_name.trim()) { toast.error(t.consent.patientNameRequired); return; }
    if (!data.consent_acknowledged) { toast.error(t.consent.ackRequired); return; }
    await onSave(data);
  };

  return (
    <div className="consent-print-area mx-auto max-w-3xl rounded-3xl border border-slate-200 bg-white p-5 shadow-lg md:p-8">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest" style={{ color: accent }}>{title.en}</p>
          <h1 className="text-2xl font-black text-slate-900">{title.ar}</h1>
        </div>
        <div className="flex gap-2 no-print">
          <Button variant="ghost" size="sm" onClick={() => window.print()}><Printer size={16} /> طباعة</Button>
          <Button size="sm" loading={saving} onClick={save}><Save size={16} /> حفظ</Button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="اسم العيادة / Clinic" value={data.clinic_name} onChange={(v) => set("clinic_name", v)} />
        <Field label="التاريخ / Date" value={data.form_date} onChange={(v) => set("form_date", v)} type="date" dir="ltr" />
        <Field label="اسم المريض / Full Name" value={data.full_name} onChange={(v) => set("full_name", v)} />
        <Field label="تاريخ الميلاد / DOB" value={data.date_of_birth} onChange={(v) => set("date_of_birth", v)} type="date" dir="ltr" />
        <Field label="الهاتف / Phone" value={data.phone} onChange={(v) => set("phone", v)} dir="ltr" />
        <Field label="رقم الهوية / ID" value={data.id_number} onChange={(v) => set("id_number", v)} dir="ltr" />
        <div className="sm:col-span-2">
          <Field label="جهة اتصال طارئة / Emergency Contact" value={data.emergency_contact} onChange={(v) => set("emergency_contact", v)} />
        </div>
        <Field label="اسم الإجراء / Procedure" value={data.procedure_name} onChange={(v) => set("procedure_name", v)} />
        <Field label="الطبيب / Practitioner" value={data.practitioner_name} onChange={(v) => set("practitioner_name", v)} />
      </div>

      <label className="mt-4 block text-sm">
        <span className="mb-1 block font-semibold text-slate-600">ملاحظات الإجراء / Notes</span>
        <textarea
          value={data.procedure_notes}
          onChange={(e) => set("procedure_notes", e.target.value)}
          rows={3}
          className="w-full rounded-xl border border-slate-200 px-3 py-2.5 outline-none focus:border-cyan-500"
        />
      </label>

      {extras.length > 0 && (
        <div className="mt-6 space-y-2 rounded-2xl bg-slate-50 p-4">
          <p className="text-sm font-bold text-slate-700">إقرارات خاصة بالتخصص</p>
          {extras.map((ex) => (
            <label key={ex.key} className="flex items-center gap-2 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={!!data.extras[ex.key]}
                onChange={(e) => set("extras", { ...data.extras, [ex.key]: e.target.checked })}
              />
              {ex.ar} — {ex.en}
            </label>
          ))}
        </div>
      )}

      <div className="mt-6 space-y-2 text-sm text-slate-600">
        {[
          { k: "risks_acknowledged" as const, t: "تم شرح المخاطر والآثار الجانبية / Risks explained" },
          { k: "alternatives_discussed" as const, t: "تم مناقشة البدائل / Alternatives discussed" },
          { k: "questions_answered" as const, t: "تمت الإجابة على أسئلتي / Questions answered" },
          { k: "consent_acknowledged" as const, t: "أوافق على الإجراء / I consent to the procedure" },
        ].map((row) => (
          <label key={row.k} className="flex items-center gap-2 font-semibold">
            <input type="checkbox" checked={data[row.k]} onChange={(e) => set(row.k, e.target.checked)} />
            {row.t}
          </label>
        ))}
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Field label="توقيع المريض" value={data.patient_signature} onChange={(v) => set("patient_signature", v)} />
        <Field label="توقيع الطبيب" value={data.practitioner_signature} onChange={(v) => set("practitioner_signature", v)} />
      </div>

      <div className="mt-6 flex gap-3 no-print">
        <Button loading={saving} onClick={save} className="flex-1" style={{ background: accent }}>حفظ</Button>
        <Button variant="ghost" onClick={() => window.print()}>طباعة</Button>
      </div>
    </div>
  );
}
