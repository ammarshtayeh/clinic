"use client";

import { useState } from "react";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AudiogramChart, emptyAudiogram, type AudiogramData } from "@/components/clinical/audiogram";
import { ExamTemplates } from "@/components/clinical/exam-templates";

export interface EntExamData {
  ear_r_canal: string;
  ear_r_tm: string;
  ear_r_findings: string;
  ear_l_canal: string;
  ear_l_tm: string;
  ear_l_findings: string;
  nose_septum: string;
  nose_turbinates: string;
  nose_discharge: string;
  throat: string;
  larynx: string;
  hearing: string;
  audiogram: AudiogramData;
  diagnosis: string;
  plan: string;
}

export function emptyEntExam(): EntExamData {
  return {
    ear_r_canal: "", ear_r_tm: "", ear_r_findings: "",
    ear_l_canal: "", ear_l_tm: "", ear_l_findings: "",
    nose_septum: "", nose_turbinates: "", nose_discharge: "",
    throat: "", larynx: "", hearing: "", audiogram: emptyAudiogram(), diagnosis: "", plan: "",
  };
}

function Field({ label, value, onChange, rows }: { label: string; value: string; onChange: (v: string) => void; rows?: number }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-semibold text-slate-600">{label}</span>
      {rows ? (
        <textarea value={value} onChange={(e) => onChange(e.target.value)} rows={rows} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
      ) : (
        <input value={value} onChange={(e) => onChange(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
      )}
    </label>
  );
}

export function EntExam({
  initial, accent = "#059669", onSave, saving,
}: {
  initial?: Partial<EntExamData>;
  accent?: string;
  onSave: (data: EntExamData) => Promise<void>;
  saving?: boolean;
}) {
  const [data, setData] = useState<EntExamData>({ ...emptyEntExam(), ...initial });
  const set = (k: keyof EntExamData, v: string) => setData((d) => ({ ...d, [k]: v }));

  return (
    <div className="space-y-6">
      <ExamTemplates specialty="ent" onApply={(partial) => setData((d) => ({ ...d, ...partial }))} />
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="mb-3 text-sm font-black text-slate-800">الأذن اليمنى</h3>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="القناة" value={data.ear_r_canal} onChange={(v) => set("ear_r_canal", v)} />
          <Field label="طبلة الأذن" value={data.ear_r_tm} onChange={(v) => set("ear_r_tm", v)} />
          <Field label="ملاحظات" value={data.ear_r_findings} onChange={(v) => set("ear_r_findings", v)} />
        </div>
      </div>
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="mb-3 text-sm font-black text-slate-800">الأذن اليسرى</h3>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="القناة" value={data.ear_l_canal} onChange={(v) => set("ear_l_canal", v)} />
          <Field label="طبلة الأذن" value={data.ear_l_tm} onChange={(v) => set("ear_l_tm", v)} />
          <Field label="ملاحظات" value={data.ear_l_findings} onChange={(v) => set("ear_l_findings", v)} />
        </div>
      </div>
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="mb-3 text-sm font-black text-slate-800">الأنف</h3>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="الحاجز" value={data.nose_septum} onChange={(v) => set("nose_septum", v)} />
          <Field label="القرينات" value={data.nose_turbinates} onChange={(v) => set("nose_turbinates", v)} />
          <Field label="إفرازات" value={data.nose_discharge} onChange={(v) => set("nose_discharge", v)} />
        </div>
      </div>
      <AudiogramChart
        value={data.audiogram ?? emptyAudiogram()}
        onChange={(v) => setData((d) => ({ ...d, audiogram: v }))}
        accent={accent}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="الحلق" value={data.throat} onChange={(v) => set("throat", v)} rows={2} />
        <Field label="الحنجرة" value={data.larynx} onChange={(v) => set("larynx", v)} rows={2} />
        <Field label="السمع / Audiometry" value={data.hearing} onChange={(v) => set("hearing", v)} rows={2} />
        <Field label="التشخيص" value={data.diagnosis} onChange={(v) => set("diagnosis", v)} />
        <Field label="الخطة" value={data.plan} onChange={(v) => set("plan", v)} />
      </div>
      <Button loading={saving} onClick={() => onSave(data)} style={{ background: accent }}>
        <Save size={16} /> حفظ الفحص
      </Button>
    </div>
  );
}
