"use client";

import { useState } from "react";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ExamTemplates } from "@/components/clinical/exam-templates";
import { HelpTip } from "@/components/ui/help-tip";

export interface EyeExamData {
  va_od_dist: string;
  va_os_dist: string;
  va_od_near: string;
  va_os_near: string;
  sph_od: string;
  cyl_od: string;
  axis_od: string;
  sph_os: string;
  cyl_os: string;
  axis_os: string;
  iop_od: string;
  iop_os: string;
  pupils: string;
  anterior: string;
  fundus: string;
  diagnosis: string;
  plan: string;
}

export function emptyEyeExam(): EyeExamData {
  return {
    va_od_dist: "", va_os_dist: "", va_od_near: "", va_os_near: "",
    sph_od: "", cyl_od: "", axis_od: "", sph_os: "", cyl_os: "", axis_os: "",
    iop_od: "", iop_os: "", pupils: "", anterior: "", fundus: "", diagnosis: "", plan: "",
  };
}

function Field({ label, value, onChange, dir }: { label: string; value: string; onChange: (v: string) => void; dir?: string }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-semibold text-slate-600">{label}</span>
      <input value={value} onChange={(e) => onChange(e.target.value)} dir={dir} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
    </label>
  );
}

export function EyeExam({
  initial, accent = "#2563eb", onSave, saving,
}: {
  initial?: Partial<EyeExamData>;
  accent?: string;
  onSave: (data: EyeExamData) => Promise<void>;
  saving?: boolean;
}) {
  const [data, setData] = useState<EyeExamData>({ ...emptyEyeExam(), ...initial });
  const set = (k: keyof EyeExamData, v: string) => setData((d) => ({ ...d, [k]: v }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <ExamTemplates
          specialty="ophthalmology"
          onApply={(partial) => setData((d) => ({ ...d, ...partial }))}
        />
        <HelpTip
          tipAr="املأ حدة البصر والانكسار وIOP ثم احفظ. اطبع وصفة النظارة من أسفل الصفحة."
          tipEn="Fill VA, refraction, IOP, then save. Print the glasses Rx from the bottom."
        />
      </div>
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="mb-3 text-sm font-black text-slate-800">حدة البصر Visual Acuity</h3>
        <div className="grid gap-3 sm:grid-cols-4">
          <Field label="OD بعيد" value={data.va_od_dist} onChange={(v) => set("va_od_dist", v)} dir="ltr" />
          <Field label="OS بعيد" value={data.va_os_dist} onChange={(v) => set("va_os_dist", v)} dir="ltr" />
          <Field label="OD قريب" value={data.va_od_near} onChange={(v) => set("va_od_near", v)} dir="ltr" />
          <Field label="OS قريب" value={data.va_os_near} onChange={(v) => set("va_os_near", v)} dir="ltr" />
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="mb-3 text-sm font-black text-slate-800">الانكسار Refraction</h3>
        <div className="mb-2 text-xs font-bold text-slate-500">OD يمين</div>
        <div className="mb-4 grid gap-3 sm:grid-cols-3">
          <Field label="Sphere" value={data.sph_od} onChange={(v) => set("sph_od", v)} dir="ltr" />
          <Field label="Cylinder" value={data.cyl_od} onChange={(v) => set("cyl_od", v)} dir="ltr" />
          <Field label="Axis" value={data.axis_od} onChange={(v) => set("axis_od", v)} dir="ltr" />
        </div>
        <div className="mb-2 text-xs font-bold text-slate-500">OS يسار</div>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Sphere" value={data.sph_os} onChange={(v) => set("sph_os", v)} dir="ltr" />
          <Field label="Cylinder" value={data.cyl_os} onChange={(v) => set("cyl_os", v)} dir="ltr" />
          <Field label="Axis" value={data.axis_os} onChange={(v) => set("axis_os", v)} dir="ltr" />
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="mb-3 text-sm font-black text-slate-800">ضغط العين IOP</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="OD mmHg" value={data.iop_od} onChange={(v) => set("iop_od", v)} dir="ltr" />
          <Field label="OS mmHg" value={data.iop_os} onChange={(v) => set("iop_os", v)} dir="ltr" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm sm:col-span-2">
          <span className="mb-1 block font-semibold text-slate-600">البؤبؤ / Pupils</span>
          <input value={data.pupils} onChange={(e) => set("pupils", e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-semibold text-slate-600">الجزء الأمامي</span>
          <textarea value={data.anterior} onChange={(e) => set("anterior", e.target.value)} rows={2} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-semibold text-slate-600">قاع العين / Fundus</span>
          <textarea value={data.fundus} onChange={(e) => set("fundus", e.target.value)} rows={2} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-semibold text-slate-600">التشخيص</span>
          <input value={data.diagnosis} onChange={(e) => set("diagnosis", e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-semibold text-slate-600">الخطة</span>
          <input value={data.plan} onChange={(e) => set("plan", e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
        </label>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button loading={saving} onClick={() => onSave(data)} style={{ background: accent }}>
          <Save size={16} /> حفظ الفحص
        </Button>
        <Button variant="ghost" onClick={() => window.print()}>طباعة تقرير OD/OS</Button>
        <Button
          variant="ghost"
          onClick={() => {
            const win = window.open("", "_blank", "width=720,height=900");
            if (!win) return;
            win.document.write(`<!doctype html><html dir="rtl"><head><title>Glasses Rx</title>
              <style>body{font-family:Tahoma,sans-serif;padding:24px} table{width:100%;border-collapse:collapse;margin-top:16px}
              td,th{border:1px solid #ccc;padding:8px;text-align:center}</style></head><body>
              <h1>وصفة نظارات / Spectacle Rx</h1>
              <table><tr><th></th><th>Sphere</th><th>Cylinder</th><th>Axis</th></tr>
              <tr><th>OD</th><td>${data.sph_od||"—"}</td><td>${data.cyl_od||"—"}</td><td>${data.axis_od||"—"}</td></tr>
              <tr><th>OS</th><td>${data.sph_os||"—"}</td><td>${data.cyl_os||"—"}</td><td>${data.axis_os||"—"}</td></tr></table>
              <p style="margin-top:16px">VA OD ${data.va_od_dist||"—"} / OS ${data.va_os_dist||"—"} · IOP ${data.iop_od||"—"}/${data.iop_os||"—"}</p>
              <p>${data.diagnosis||""} — ${data.plan||""}</p>
              <script>window.print()</script></body></html>`);
            win.document.close();
          }}
        >
          طباعة وصفة نظارات
        </Button>
      </div>
    </div>
  );
}
