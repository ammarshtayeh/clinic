"use client";

import { useState } from "react";
import { Plus, Trash2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";

const ZONES = [
  { key: "forehead", ar: "الجبهة" },
  { key: "glabella", ar: "بين الحاجبين" },
  { key: "crows_feet", ar: "حول العين" },
  { key: "cheeks", ar: "الخدود" },
  { key: "lips", ar: "الشفاه" },
  { key: "chin", ar: "الذقن" },
  { key: "jawline", ar: "خط الفك" },
  { key: "neck", ar: "الرقبة" },
] as const;

const PROCEDURES = [
  { key: "botox", ar: "بوتوكس" },
  { key: "filler", ar: "فيلر" },
  { key: "laser", ar: "ليزر" },
  { key: "peel", ar: "تقشير" },
  { key: "other", ar: "أخرى" },
] as const;

export interface CosmeticItem {
  id: string;
  zone: string;
  procedure: string;
  product: string;
  amount: string;
  notes: string;
}

export interface CosmeticPlanData {
  zones: string[];
  items: CosmeticItem[];
  before_notes: string;
  after_notes: string;
  next_session: string;
  diagnosis: string;
  plan: string;
}

function emptyItem(): CosmeticItem {
  return { id: crypto.randomUUID(), zone: "forehead", procedure: "botox", product: "", amount: "", notes: "" };
}

export function emptyCosmeticPlan(): CosmeticPlanData {
  return { zones: [], items: [emptyItem()], before_notes: "", after_notes: "", next_session: "", diagnosis: "", plan: "" };
}

export function CosmeticPlan({
  initial, accent = "#db2777", onSave, saving,
}: {
  initial?: Partial<CosmeticPlanData>;
  accent?: string;
  onSave: (data: CosmeticPlanData) => Promise<void>;
  saving?: boolean;
}) {
  const [data, setData] = useState<CosmeticPlanData>({ ...emptyCosmeticPlan(), ...initial });

  const toggleZone = (z: string) =>
    setData((d) => ({
      ...d,
      zones: d.zones.includes(z) ? d.zones.filter((x) => x !== z) : [...d.zones, z],
    }));

  const updateItem = (id: string, patch: Partial<CosmeticItem>) =>
    setData((d) => ({ ...d, items: d.items.map((it) => (it.id === id ? { ...it, ...patch } : it)) }));

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="mb-3 text-sm font-black text-slate-800">مناطق الوجه المستهدفة</h3>
        <div className="flex flex-wrap gap-2">
          {ZONES.map((z) => {
            const on = data.zones.includes(z.key);
            return (
              <button
                key={z.key}
                type="button"
                onClick={() => toggleZone(z.key)}
                className="rounded-full px-3 py-1.5 text-xs font-bold transition"
                style={on ? { background: accent, color: "#fff" } : { background: "#f1f5f9", color: "#475569" }}
              >
                {z.ar}
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-black text-slate-800">خطة الجلسات</h3>
          <Button size="sm" variant="ghost" onClick={() => setData((d) => ({ ...d, items: [...d.items, emptyItem()] }))}>
            <Plus size={14} /> إضافة
          </Button>
        </div>
        <div className="space-y-3">
          {data.items.map((it) => (
            <div key={it.id} className="grid gap-2 rounded-2xl bg-slate-50 p-3 sm:grid-cols-6">
              <select value={it.zone} onChange={(e) => updateItem(it.id, { zone: e.target.value })} className="rounded-xl border border-slate-200 px-2 py-2 text-sm">
                {ZONES.map((z) => <option key={z.key} value={z.key}>{z.ar}</option>)}
              </select>
              <select value={it.procedure} onChange={(e) => updateItem(it.id, { procedure: e.target.value })} className="rounded-xl border border-slate-200 px-2 py-2 text-sm">
                {PROCEDURES.map((p) => <option key={p.key} value={p.key}>{p.ar}</option>)}
              </select>
              <input placeholder="المنتج" value={it.product} onChange={(e) => updateItem(it.id, { product: e.target.value })} className="rounded-xl border border-slate-200 px-2 py-2 text-sm sm:col-span-1" />
              <input placeholder="الكمية/الوحدات" value={it.amount} onChange={(e) => updateItem(it.id, { amount: e.target.value })} className="rounded-xl border border-slate-200 px-2 py-2 text-sm" />
              <input placeholder="ملاحظات" value={it.notes} onChange={(e) => updateItem(it.id, { notes: e.target.value })} className="rounded-xl border border-slate-200 px-2 py-2 text-sm" />
              <button type="button" onClick={() => setData((d) => ({ ...d, items: d.items.filter((x) => x.id !== it.id) }))} className="text-rose-500">
                <Trash2 size={16} className="mx-auto" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-gradient-to-l from-pink-50 to-white p-4 dark:from-pink-950/20 dark:to-slate-900">
        <p className="mb-2 text-xs font-black uppercase tracking-wide text-pink-600">Before / After comparison notes</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-dashed border-pink-200 bg-white/80 p-3 text-center text-xs text-slate-400 dark:bg-slate-900">
            Before photo slot — link via Files module
          </div>
          <div className="rounded-2xl border border-dashed border-pink-200 bg-white/80 p-3 text-center text-xs text-slate-400 dark:bg-slate-900">
            After photo slot — link via Files module
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="mb-1 block font-semibold text-slate-600">ملاحظات قبل</span>
          <textarea value={data.before_notes} onChange={(e) => setData({ ...data, before_notes: e.target.value })} rows={3} className="w-full rounded-2xl border border-slate-200 px-3 py-2" />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-semibold text-slate-600">ملاحظات بعد</span>
          <textarea value={data.after_notes} onChange={(e) => setData({ ...data, after_notes: e.target.value })} rows={3} className="w-full rounded-2xl border border-slate-200 px-3 py-2" />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-semibold text-slate-600">التشخيص</span>
          <input value={data.diagnosis} onChange={(e) => setData({ ...data, diagnosis: e.target.value })} className="w-full rounded-2xl border border-slate-200 px-3 py-2" />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-semibold text-slate-600">الجلسة القادمة</span>
          <input type="date" dir="ltr" value={data.next_session} onChange={(e) => setData({ ...data, next_session: e.target.value })} className="w-full rounded-2xl border border-slate-200 px-3 py-2" />
        </label>
        <label className="block text-sm sm:col-span-2">
          <span className="mb-1 block font-semibold text-slate-600">الخطة العلاجية</span>
          <textarea value={data.plan} onChange={(e) => setData({ ...data, plan: e.target.value })} rows={2} className="w-full rounded-2xl border border-slate-200 px-3 py-2" />
        </label>
      </div>

      <Button loading={saving} onClick={() => onSave(data)} style={{ background: accent }}>
        <Save size={16} /> حفظ الخطة
      </Button>
    </div>
  );
}
