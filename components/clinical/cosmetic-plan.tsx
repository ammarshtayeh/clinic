"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Eraser, PenLine, Save, Sparkles, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/lib/i18n/locale";
import clsx from "clsx";

const PROCEDURES = [
  { key: "botox", ar: "بوتوكس", en: "Botox" },
  { key: "filler", ar: "فيلر", en: "Filler" },
  { key: "skinbooster", ar: "سكين بوستر", en: "Skin booster" },
  { key: "laser", ar: "ليزر", en: "Laser" },
  { key: "peel", ar: "تقشير", en: "Peel" },
  { key: "other", ar: "أخرى", en: "Other" },
] as const;

/** Kept for backward-compatible saved records — UI no longer creates fixed points */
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
  };
}

function normalizeInitial(initial?: Partial<CosmeticPlanData>): CosmeticPlanData {
  const base = emptyCosmeticPlan();
  const merged = { ...base, ...initial };
  if (!Array.isArray(merged.sites)) merged.sites = [];
  if (!Array.isArray(merged.custom_regions)) merged.custom_regions = [];
  if (!Array.isArray(merged.marked_regions)) merged.marked_regions = [];
  if (typeof merged.drawing_paths !== "string") merged.drawing_paths = "";
  // Default to free clinical notes — fixed injection points are retired
  merged.freeform_mode = true;
  return merged;
}

function FaceSketch({
  accent,
  paths,
  onPathsChange,
  glabellaOn,
  onToggleGlabella,
  glabellaLabel,
  drawHint,
}: {
  accent: string;
  paths: string;
  onPathsChange: (v: string) => void;
  glabellaOn: boolean;
  onToggleGlabella: () => void;
  glabellaLabel: string;
  drawHint: string;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const drawing = useRef(false);
  const current = useRef("");
  const [live, setLive] = useState(paths);

  useEffect(() => setLive(paths), [paths]);

  const toSvgPoint = (e: React.PointerEvent) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return null;
    const p = pt.matrixTransform(ctm.inverse());
    return { x: Math.round(p.x * 10) / 10, y: Math.round(p.y * 10) / 10 };
  };

  const onPointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    const p = toSvgPoint(e);
    if (!p) return;
    (e.target as Element).setPointerCapture?.(e.pointerId);
    drawing.current = true;
    current.current = `M${p.x},${p.y}`;
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!drawing.current) return;
    const p = toSvgPoint(e);
    if (!p) return;
    current.current += ` L${p.x},${p.y}`;
    setLive([paths, current.current].filter(Boolean).join("|"));
  };

  const endStroke = () => {
    if (!drawing.current) return;
    drawing.current = false;
    const next = [paths, current.current].filter(Boolean).join("|");
    current.current = "";
    onPathsChange(next);
    setLive(next);
  };

  const strokes = live.split("|").filter(Boolean);

  return (
    <div className="clinical-svg-frame p-4">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-black text-slate-800 dark:text-slate-100">{drawHint}</h3>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onToggleGlabella}
            className={clsx(
              "inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-[11px] font-black transition",
              glabellaOn
                ? "border-transparent text-white"
                : "border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200",
            )}
            style={glabellaOn ? { background: accent } : undefined}
          >
            <Sparkles size={12} /> {glabellaLabel}
          </button>
          <button
            type="button"
            onClick={() => { onPathsChange(""); setLive(""); }}
            className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-slate-100 px-3 py-1.5 text-[11px] font-bold text-slate-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
          >
            <Eraser size={12} />
          </button>
        </div>
      </div>

      <svg
        ref={svgRef}
        viewBox="0 0 200 280"
        className="mx-auto w-full max-w-[280px] touch-none cursor-crosshair rounded-2xl bg-rose-50/40 dark:bg-slate-950"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endStroke}
        onPointerLeave={endStroke}
      >
        <ellipse cx="100" cy="120" rx="70" ry="90" fill="#fff1f2" stroke="#db2777" strokeWidth="2.5" />
        <ellipse cx="100" cy="230" rx="28" ry="22" fill="#fff1f2" stroke="#db2777" strokeWidth="2" />
        <path d="M55 85 Q75 75 90 82" fill="none" stroke="#475569" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M110 82 Q125 75 145 85" fill="none" stroke="#475569" strokeWidth="3.5" strokeLinecap="round" />
        <ellipse cx="72" cy="100" rx="12" ry="7" fill="#fff" stroke="#64748b" strokeWidth="1.5" />
        <ellipse cx="128" cy="100" rx="12" ry="7" fill="#fff" stroke="#64748b" strokeWidth="1.5" />
        <path d="M100 105 L95 130 Q100 138 105 130 Z" fill="#fda4af" stroke="#db2777" strokeWidth="1.5" />
        <ellipse cx="100" cy="155" rx="18" ry="7" fill="#fb7185" opacity="0.7" stroke="#be185d" strokeWidth="1" />

        {/* Forehead / glabella quick zone — area mark only, no points */}
        <ellipse
          cx="100"
          cy="68"
          rx="34"
          ry="22"
          fill={glabellaOn ? accent : "#fda4af"}
          fillOpacity={glabellaOn ? 0.35 : 0.12}
          stroke={glabellaOn ? accent : "#be185d"}
          strokeWidth={glabellaOn ? 2.5 : 1.75}
          strokeDasharray={glabellaOn ? undefined : "5 3"}
          className="cursor-pointer"
          onClick={(e) => { e.stopPropagation(); onToggleGlabella(); }}
        />
        <text x="100" y="72" textAnchor="middle" fontSize="9" fontWeight="800" fill={glabellaOn ? accent : "#9f1239"} className="pointer-events-none">
          {glabellaLabel}
        </text>

        {strokes.map((d, i) => (
          <path key={i} d={d} fill="none" stroke={accent} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" opacity={1} />
        ))}
      </svg>
    </div>
  );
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
  const [data, setData] = useState<CosmeticPlanData>(() => normalizeInitial(initial));

  const toggleGlabella = useCallback(() => {
    setData((d) => {
      const on = d.marked_regions.includes("glabella");
      return {
        ...d,
        marked_regions: on
          ? d.marked_regions.filter((r) => r !== "glabella")
          : [...d.marked_regions.filter((r) => r !== "glabella"), "glabella"],
      };
    });
  }, []);

  const glabellaLabel = t.cosmetic.glabellaLabel;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold text-white" style={{ background: accent }}>
          <PenLine size={12} /> {t.cosmetic.freeformMode}
        </span>
        <select
          value={data.procedure}
          onChange={(e) => setData({ ...data, procedure: e.target.value })}
          className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold dark:border-slate-700 dark:bg-slate-900"
        >
          {PROCEDURES.map((p) => (
            <option key={p.key} value={p.key}>{locale === "ar" ? p.ar : p.en}</option>
          ))}
        </select>
      </div>

      <div className="grid gap-4 lg:grid-cols-[300px_1fr]">
        <FaceSketch
          accent={accent}
          paths={data.drawing_paths}
          onPathsChange={(drawing_paths) => setData((d) => ({ ...d, drawing_paths }))}
          glabellaOn={data.marked_regions.includes("glabella")}
          onToggleGlabella={toggleGlabella}
          glabellaLabel={glabellaLabel}
          drawHint={t.cosmetic.faceMap}
        />

        <div className="space-y-4">
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <h3 className="mb-2 text-sm font-black text-slate-800 dark:text-slate-100">{t.cosmetic.doctorNotes}</h3>
            <p className="mb-3 text-xs text-slate-500">{t.cosmetic.freeformHint}</p>
            <textarea
              value={data.freeform_notes}
              onChange={(e) => setData({ ...data, freeform_notes: e.target.value })}
              rows={8}
              placeholder={t.cosmetic.freeformPlaceholder}
              className="w-full rounded-2xl border border-slate-200 px-3 py-3 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
            {data.marked_regions.includes("glabella") && (
              <p className="mt-3 rounded-2xl px-3 py-2 text-xs font-bold text-white" style={{ background: accent }}>
                {t.cosmetic.glabellaMarked}
              </p>
            )}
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
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-gradient-to-l from-pink-50 to-white p-4 dark:from-pink-950/20 dark:to-slate-900">
        <p className="mb-2 text-xs font-black uppercase tracking-wide text-pink-600">Before / After</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-dashed border-pink-200 bg-white/80 p-3 text-center text-xs text-slate-400 dark:bg-slate-900">
            {t.cosmetic.beforeViaFiles}
          </div>
          <div className="rounded-2xl border border-dashed border-pink-200 bg-white/80 p-3 text-center text-xs text-slate-400 dark:bg-slate-900">
            {t.cosmetic.afterViaFiles}
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="mb-1 block font-semibold text-slate-600">{t.cosmetic.beforeNotes}</span>
          <textarea value={data.before_notes} onChange={(e) => setData({ ...data, before_notes: e.target.value })} rows={3} className="w-full rounded-2xl border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900" />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-semibold text-slate-600">{t.cosmetic.afterNotes}</span>
          <textarea value={data.after_notes} onChange={(e) => setData({ ...data, after_notes: e.target.value })} rows={3} className="w-full rounded-2xl border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900" />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-semibold text-slate-600">{t.cosmetic.optionalDiagnosis}</span>
          <input value={data.diagnosis} onChange={(e) => setData({ ...data, diagnosis: e.target.value })} className="w-full rounded-2xl border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900" />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-semibold text-slate-600">{t.cosmetic.nextSession}</span>
          <input type="date" dir="ltr" value={data.next_session} onChange={(e) => setData({ ...data, next_session: e.target.value })} className="w-full rounded-2xl border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900" />
        </label>
        <label className="block text-sm sm:col-span-2">
          <span className="mb-1 block font-semibold text-slate-600">{t.cosmetic.optionalPlan}</span>
          <textarea
            value={data.plan}
            onChange={(e) => setData({ ...data, plan: e.target.value })}
            rows={2}
            className="w-full rounded-2xl border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
          />
        </label>
      </div>

      <Button
        loading={saving}
        onClick={() => onSave({
          ...data,
          freeform_mode: true,
          plan: data.plan || data.freeform_notes,
        })}
        style={{ background: accent }}
      >
        <Save size={16} /> {t.cosmetic.savePlan}
      </Button>
    </div>
  );
}
