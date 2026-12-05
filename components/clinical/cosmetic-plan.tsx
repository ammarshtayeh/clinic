"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Save, Settings2, Sparkles, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/lib/i18n/locale";
import { useClinic } from "@/lib/hooks/use-clinic";
import { ExamTemplates } from "@/components/clinical/exam-templates";
import {
  listTreatmentCategories,
  type TreatmentCategory,
} from "@/lib/clinical/treatment-catalog";
import clsx from "clsx";

/** Kept for backward-compatible saved records */
export interface InjectionSite {
  id: string;
  region: string;
  region_label: string;
  point_label: string;
  procedure: string;
  product: string;
  units: string;
  notes: string;
}

export interface CosmeticPlanData {
  sites: InjectionSite[];
  custom_regions: string[];
  freeform_mode: boolean;
  freeform_notes: string;
  drawing_paths: string;
  marked_regions: string[];
  before_notes: string;
  after_notes: string;
  next_session: string;
  diagnosis: string;
  plan: string;
  procedure: string;
  treatment_area: string;
  device_product: string;
  session_number: string;
  skin_concerns: string[];
}

export function emptyCosmeticPlan(): CosmeticPlanData {
  return {
    sites: [],
    custom_regions: [],
    freeform_mode: true,
    freeform_notes: "",
    drawing_paths: "",
    marked_regions: [],
    before_notes: "",
    after_notes: "",
    next_session: "",
    diagnosis: "",
    plan: "",
    procedure: "botox",
    treatment_area: "",
    device_product: "",
    session_number: "1",
    skin_concerns: [],
  };
}

function normalizeInitial(initial?: Partial<CosmeticPlanData>): CosmeticPlanData {
  const base = emptyCosmeticPlan();
  const merged = { ...base, ...initial };
  if (!Array.isArray(merged.sites)) merged.sites = [];
  if (!Array.isArray(merged.custom_regions)) merged.custom_regions = [];
  if (!Array.isArray(merged.marked_regions)) merged.marked_regions = [];
  if (!Array.isArray(merged.skin_concerns)) merged.skin_concerns = [];
  if (typeof merged.drawing_paths !== "string") merged.drawing_paths = "";
  if (typeof merged.treatment_area !== "string") merged.treatment_area = "";
  if (typeof merged.device_product !== "string") merged.device_product = "";
  if (typeof merged.session_number !== "string") merged.session_number = "1";
  merged.freeform_mode = true;
  return merged;
}

export function CosmeticPlan({
  initial, accent = "#db2777", onSave, saving,
}: {
  initial?: Partial<CosmeticPlanData>;
  accent?: string;
  onSave: (data: CosmeticPlanData) => Promise<void>;
  saving?: boolean;
}) {
  const { t, locale } = useLocale();
  const { clinic } = useClinic();
  const [data, setData] = useState<CosmeticPlanData>(() => normalizeInitial(initial));
  const [procedureCats, setProcedureCats] = useState<TreatmentCategory[]>([]);
  const [concernCats, setConcernCats] = useState<TreatmentCategory[]>([]);

  useEffect(() => {
    if (!clinic?.id) return;
    setProcedureCats(listTreatmentCategories(clinic.id, "cosmetic", "procedure"));
    setConcernCats(listTreatmentCategories(clinic.id, "cosmetic", "concern"));
  }, [clinic?.id]);

  const toggleConcern = (key: string) => {
    setData((d) => ({
      ...d,
      skin_concerns: d.skin_concerns.includes(key)
        ? d.skin_concerns.filter((c) => c !== key)
        : [...d.skin_concerns, key],
    }));
  };

  return (
    <div className="space-y-6">
      <ExamTemplates specialty="cosmetic" onApply={(partial) => setData((d) => ({ ...d, ...partial } as typeof d))} />
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <h3 className="font-display text-sm font-bold text-heading">
            {locale === "ar" ? "فئة العلاج" : "Treatment category"}
          </h3>
          <Link href="/procedures?tab=categories" className="inline-flex items-center gap-1 text-[11px] font-bold text-pink-700 hover:underline dark:text-pink-300">
            <Settings2 size={12} />
            {locale === "ar" ? "إضافة فئات" : "Add categories"}
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {procedureCats.map((p) => {
            const active = data.procedure === p.key;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setData({ ...data, procedure: p.key })}
                className={clsx(
                  "rounded-2xl border-2 p-4 text-start transition",
                  active
                    ? "border-transparent text-white shadow-lg"
                    : "border-[color:var(--line)] bg-[var(--surface)] text-heading hover:border-pink-400 dark:hover:border-pink-500/50",
                )}
                style={active ? { background: accent, boxShadow: `0 12px 28px -12px ${accent}` } : undefined}
              >
                <span className="flex items-center gap-2 text-sm font-bold">
                  <Sparkles size={14} className={active ? "opacity-90" : "opacity-50"} />
                  {locale === "ar" ? p.name_ar : p.name_en}
                </span>
                <span className={clsx("mt-1 block text-xs", active ? "text-white/85" : "text-muted-brand")}>
                  {locale === "ar" ? p.hint_ar : p.hint_en}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-3xl border-2 border-[color:var(--line-strong)] bg-[var(--surface)] p-5">
        <h3 className="mb-3 font-display text-sm font-bold text-heading">
          {locale === "ar" ? "شكاوى الجلد الحالية" : "Current skin concerns"}
        </h3>
        <div className="flex flex-wrap gap-2">
          {concernCats.map((c) => {
            const on = data.skin_concerns.includes(c.key);
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => toggleConcern(c.key)}
                className={clsx(
                  "rounded-full border-2 px-3 py-1.5 text-xs font-bold transition",
                  on ? "border-transparent text-white" : "border-[color:var(--line)] text-slate-700 dark:text-slate-200",
                )}
                style={on ? { background: accent } : undefined}
              >
                {locale === "ar" ? c.name_ar : c.name_en}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-4 rounded-3xl border-2 border-[color:var(--line-strong)] bg-[var(--surface)] p-5 sm:grid-cols-2">
        <h3 className="sm:col-span-2 border-b-2 border-[color:var(--line)] pb-3 font-display text-sm font-black text-heading">
          {locale === "ar" ? "معلومات الإجراء" : "Treatment information"}
        </h3>
        <label className="block text-sm">
          <span className="mb-1.5 block font-semibold text-body">
            {locale === "ar" ? "منطقة العلاج" : "Treatment area"}
          </span>
          <input
            value={data.treatment_area}
            onChange={(e) => setData({ ...data, treatment_area: e.target.value })}
            placeholder={locale === "ar" ? "مثال: الجبهة · الشفاه" : "e.g. forehead · lips"}
            className="w-full rounded-2xl border-2 border-[color:var(--line)] bg-[var(--input-bg)] px-3 py-2.5"
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1.5 block font-semibold text-body">
            {locale === "ar" ? "الجهاز / المنتج" : "Device / product"}
          </span>
          <input
            value={data.device_product}
            onChange={(e) => setData({ ...data, device_product: e.target.value })}
            placeholder={locale === "ar" ? "مثال: Botox Allergan" : "e.g. Botox Allergan"}
            className="w-full rounded-2xl border-2 border-[color:var(--line)] bg-[var(--input-bg)] px-3 py-2.5"
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1.5 block font-semibold text-body">
            {locale === "ar" ? "رقم الجلسة" : "Session number"}
          </span>
          <input
            value={data.session_number}
            onChange={(e) => setData({ ...data, session_number: e.target.value })}
            dir="ltr"
            className="w-full rounded-2xl border-2 border-[color:var(--line)] bg-[var(--input-bg)] px-3 py-2.5"
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1.5 block font-semibold text-body">{t.cosmetic.nextSession}</span>
          <input
            type="date"
            dir="ltr"
            value={data.next_session}
            onChange={(e) => setData({ ...data, next_session: e.target.value })}
            className="w-full rounded-2xl border-2 border-[color:var(--line)] bg-[var(--input-bg)] px-3 py-2.5"
          />
        </label>
      </div>

      <div className="rounded-3xl border-2 border-[color:var(--line-strong)] bg-[var(--surface)] p-5">
        <h3 className="mb-2 border-b-2 border-[color:var(--line)] pb-3 font-display text-sm font-black text-heading">{t.cosmetic.doctorNotes}</h3>
        <p className="mb-3 text-xs text-muted-brand">{t.cosmetic.freeformHint}</p>
        <textarea
          value={data.freeform_notes}
          onChange={(e) => setData({ ...data, freeform_notes: e.target.value })}
          rows={5}
          placeholder={t.cosmetic.freeformPlaceholder}
          className="w-full rounded-2xl border-2 border-[color:var(--line)] bg-[var(--input-bg)] px-3 py-3 text-sm"
        />
      </div>

      {data.sites.length > 0 && (
        <div className="rounded-3xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100">
          <div className="mb-2 flex items-center justify-between">
            <p className="font-black">{t.cosmetic.legacyPoints}</p>
            <button type="button" onClick={() => setData((d) => ({ ...d, sites: [] }))} className="font-bold text-rose-500">
              <Trash2 size={14} className="inline" /> {t.cosmetic.clearAll}
            </button>
          </div>
          <p>{data.sites.length} {t.cosmetic.legacyCleared}</p>
        </div>
      )}

      <div className="rounded-3xl border-2 border-pink-300 bg-gradient-to-l from-pink-50 to-white p-4 dark:border-pink-500/50 dark:from-pink-950/30 dark:to-slate-900">
        <p className="mb-3 text-xs font-black uppercase tracking-wide text-pink-700 dark:text-pink-300">Before / After</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border-2 border-dashed border-pink-400 bg-white px-3 py-4 text-center text-xs font-semibold text-slate-600 dark:border-pink-400/60 dark:bg-slate-950 dark:text-slate-300">
            {t.cosmetic.beforeViaFiles}
          </div>
          <div className="rounded-2xl border-2 border-dashed border-pink-400 bg-white px-3 py-4 text-center text-xs font-semibold text-slate-600 dark:border-pink-400/60 dark:bg-slate-950 dark:text-slate-300">
            {t.cosmetic.afterViaFiles}
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="mb-1.5 block font-semibold text-body">{t.cosmetic.beforeNotes}</span>
          <textarea value={data.before_notes} onChange={(e) => setData({ ...data, before_notes: e.target.value })} rows={3} className="w-full rounded-2xl border-2 border-[color:var(--line)] bg-[var(--input-bg)] px-3 py-2.5" />
        </label>
        <label className="block text-sm">
          <span className="mb-1.5 block font-semibold text-body">{t.cosmetic.afterNotes}</span>
          <textarea value={data.after_notes} onChange={(e) => setData({ ...data, after_notes: e.target.value })} rows={3} className="w-full rounded-2xl border-2 border-[color:var(--line)] bg-[var(--input-bg)] px-3 py-2.5" />
        </label>
        <label className="block text-sm">
          <span className="mb-1.5 block font-semibold text-body">{t.cosmetic.optionalDiagnosis}</span>
          <input value={data.diagnosis} onChange={(e) => setData({ ...data, diagnosis: e.target.value })} className="w-full rounded-2xl border-2 border-[color:var(--line)] bg-[var(--input-bg)] px-3 py-2.5" />
        </label>
        <label className="block text-sm sm:col-span-2">
          <span className="mb-1.5 block font-semibold text-body">{t.cosmetic.optionalPlan}</span>
          <textarea
            value={data.plan}
            onChange={(e) => setData({ ...data, plan: e.target.value })}
            rows={2}
            className="w-full rounded-2xl border-2 border-[color:var(--line)] bg-[var(--input-bg)] px-3 py-2.5"
          />
        </label>
      </div>

      <Button
        loading={saving}
        onClick={() => onSave({
          ...data,
          freeform_mode: true,
          drawing_paths: "",
          plan: data.plan || data.freeform_notes,
        })}
        style={{ background: accent }}
      >
        <Save size={16} /> {t.cosmetic.savePlan}
      </Button>
    </div>
  );
}
