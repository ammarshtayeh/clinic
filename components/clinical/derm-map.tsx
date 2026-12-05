"use client";

import { useState } from "react";
import { Plus, Trash2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ExamTemplates } from "@/components/clinical/exam-templates";

const REGIONS = [
  { key: "face", ar: "الوجه" },
  { key: "scalp", ar: "فروة الرأس" },
  { key: "neck", ar: "الرقبة" },
  { key: "chest", ar: "الصدر" },
  { key: "back", ar: "الظهر" },
  { key: "arms", ar: "الذراعان" },
  { key: "hands", ar: "اليدان" },
  { key: "abdomen", ar: "البطن" },
  { key: "legs", ar: "الساقان" },
  { key: "feet", ar: "القدمان" },
] as const;

const LESION_TYPES = [
  { key: "mole", ar: "شامة" },
  { key: "rash", ar: "طفح" },
  { key: "lesion", ar: "آفة" },
  { key: "ulcer", ar: "قرحة" },
  { key: "other", ar: "أخرى" },
] as const;

export interface DermLesion {
  id: string;
  region: string;
  type: string;
  size: string;
  color: string;
  abcde: string;
  follow_up: string;
}

export interface DermMapData {
  regions: string[];
  lesions: DermLesion[];
  diagnosis: string;
  plan: string;
}

function emptyLesion(): DermLesion {
  return { id: crypto.randomUUID(), region: "face", type: "mole", size: "", color: "", abcde: "", follow_up: "" };
}

export function emptyDermMap(): DermMapData {
  return { regions: [], lesions: [emptyLesion()], diagnosis: "", plan: "" };
}

export function DermMap({
  initial, accent = "#0d9488", onSave, saving,
}: {
  initial?: Partial<DermMapData>;
  accent?: string;
  onSave: (data: DermMapData) => Promise<void>;
  saving?: boolean;
}) {
  const [data, setData] = useState<DermMapData>({ ...emptyDermMap(), ...initial });

  const toggleRegion = (r: string) =>
    setData((d) => ({
      ...d,
      regions: d.regions.includes(r) ? d.regions.filter((x) => x !== r) : [...d.regions, r],
    }));

  const updateLesion = (id: string, patch: Partial<DermLesion>) =>
    setData((d) => ({ ...d, lesions: d.lesions.map((l) => (l.id === id ? { ...l, ...patch } : l)) }));

  return (
    <div className="space-y-6">
      <ExamTemplates specialty="dermatology" onApply={(partial) => setData((d) => ({ ...d, ...partial }))} />
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="mb-3 text-sm font-black text-slate-800">مناطق الجسم</h3>
        <div className="flex flex-wrap gap-2">
          {REGIONS.map((r) => {
            const on = data.regions.includes(r.key);
            return (
              <button
                key={r.key}
                type="button"
                onClick={() => toggleRegion(r.key)}
                className="rounded-full px-3 py-1.5 text-xs font-bold transition"
                style={on ? { background: accent, color: "#fff" } : { background: "#f1f5f9", color: "#475569" }}
              >
                {r.ar}
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-black text-slate-800">سجل الآفات</h3>
          <Button size="sm" variant="ghost" onClick={() => setData((d) => ({ ...d, lesions: [...d.lesions, emptyLesion()] }))}>
            <Plus size={14} /> إضافة
          </Button>
        </div>
        <div className="space-y-3">
          {data.lesions.map((l) => (
            <div key={l.id} className="grid gap-2 rounded-2xl bg-slate-50 p-3 sm:grid-cols-7">
              <select value={l.region} onChange={(e) => updateLesion(l.id, { region: e.target.value })} className="rounded-xl border border-slate-200 px-2 py-2 text-sm">
                {REGIONS.map((r) => <option key={r.key} value={r.key}>{r.ar}</option>)}
              </select>
              <select value={l.type} onChange={(e) => updateLesion(l.id, { type: e.target.value })} className="rounded-xl border border-slate-200 px-2 py-2 text-sm">
                {LESION_TYPES.map((t) => <option key={t.key} value={t.key}>{t.ar}</option>)}
              </select>
              <input placeholder="الحجم" value={l.size} onChange={(e) => updateLesion(l.id, { size: e.target.value })} className="rounded-xl border border-slate-200 px-2 py-2 text-sm" />
              <input placeholder="اللون" value={l.color} onChange={(e) => updateLesion(l.id, { color: e.target.value })} className="rounded-xl border border-slate-200 px-2 py-2 text-sm" />
              <input placeholder="ABCDE" value={l.abcde} onChange={(e) => updateLesion(l.id, { abcde: e.target.value })} className="rounded-xl border border-slate-200 px-2 py-2 text-sm" />
              <input type="date" dir="ltr" value={l.follow_up} onChange={(e) => updateLesion(l.id, { follow_up: e.target.value })} className="rounded-xl border border-slate-200 px-2 py-2 text-sm" />
              <button type="button" onClick={() => setData((d) => ({ ...d, lesions: d.lesions.filter((x) => x.id !== l.id) }))} className="text-rose-500">
                <Trash2 size={16} className="mx-auto" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="mb-1 block font-semibold text-slate-600">التشخيص</span>
          <input value={data.diagnosis} onChange={(e) => setData({ ...data, diagnosis: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-semibold text-slate-600">الخطة</span>
          <input value={data.plan} onChange={(e) => setData({ ...data, plan: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
        </label>
      </div>

      <Button loading={saving} onClick={() => onSave(data)} style={{ background: accent }}>
        <Save size={16} /> حفظ الخريطة
      </Button>
    </div>
  );
}
