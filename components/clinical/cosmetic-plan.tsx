"use client";

import { useMemo, useState } from "react";
import { Plus, Trash2, Save, MapPin, PenLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import clsx from "clsx";

/** Face / body regions that support multi-point injections */
const REGIONS = [
  { key: "forehead", ar: "الجبهة", multi: true, defaultPoints: ["وسط", "يمين", "يسار"] },
  { key: "glabella", ar: "بين الحاجبين (الجلابيلا)", multi: true, defaultPoints: ["وسط", "يمين", "يسار"] },
  { key: "crows_feet_r", ar: "حول العين يمين", multi: true, defaultPoints: ["علوي", "أوسط", "سفلي"] },
  { key: "crows_feet_l", ar: "حول العين يسار", multi: true, defaultPoints: ["علوي", "أوسط", "سفلي"] },
  { key: "cheeks", ar: "الخدود", multi: true, defaultPoints: ["يمين", "يسار"] },
  { key: "lips", ar: "الشفاه", multi: true, defaultPoints: ["علوي", "سفلي", "زوايا"] },
  { key: "chin", ar: "الذقن", multi: true, defaultPoints: ["وسط"] },
  { key: "jawline", ar: "خط الفك", multi: true, defaultPoints: ["يمين", "يسار"] },
  { key: "neck", ar: "الرقبة", multi: true, defaultPoints: ["يمين", "يسار", "وسط"] },
  { key: "nose", ar: "الأنف", multi: true, defaultPoints: ["جسر", "طرف"] },
  { key: "temples", ar: "الصدغين", multi: true, defaultPoints: ["يمين", "يسار"] },
] as const;

const PROCEDURES = [
  { key: "botox", ar: "بوتوكس" },
  { key: "filler", ar: "فيلر" },
  { key: "skinbooster", ar: "سكين بوستر" },
  { key: "laser", ar: "ليزر" },
  { key: "peel", ar: "تقشير" },
  { key: "other", ar: "أخرى" },
] as const;

/** Map region → approximate face SVG hotspot (viewBox 0 0 200 280) */
const FACE_HOTSPOTS: Record<string, { cx: number; cy: number; r: number }> = {
  forehead: { cx: 100, cy: 58, r: 28 },
  glabella: { cx: 100, cy: 78, r: 14 },
  temples: { cx: 100, cy: 70, r: 0 }, // handled as two side dots via custom
  crows_feet_r: { cx: 148, cy: 100, r: 12 },
  crows_feet_l: { cx: 52, cy: 100, r: 12 },
  nose: { cx: 100, cy: 118, r: 10 },
  cheeks: { cx: 100, cy: 130, r: 0 },
  lips: { cx: 100, cy: 155, r: 16 },
  chin: { cx: 100, cy: 185, r: 12 },
  jawline: { cx: 100, cy: 175, r: 0 },
  neck: { cx: 100, cy: 230, r: 22 },
};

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
  before_notes: string;
  after_notes: string;
  next_session: string;
  diagnosis: string;
  plan: string;
}

function regionMeta(key: string, custom: string[]) {
  const found = REGIONS.find((r) => r.key === key);
  if (found) return { key: found.key, ar: found.ar, multi: found.multi, defaultPoints: [...found.defaultPoints] };
  if (custom.includes(key) || key.startsWith("custom:")) {
    const label = key.startsWith("custom:") ? key.slice(7) : key;
    return { key, ar: label, multi: true, defaultPoints: ["نقطة 1"] };
  }
  return { key, ar: key, multi: true, defaultPoints: ["نقطة 1"] };
}

function emptySite(region: string, pointLabel: string, custom: string[] = [], procedure = "botox"): InjectionSite {
  const meta = regionMeta(region, custom);
  return {
    id: crypto.randomUUID(),
    region: meta.key,
    region_label: meta.ar,
    point_label: pointLabel,
    procedure,
    product: "",
    units: "",
    notes: "",
  };
}

export function emptyCosmeticPlan(): CosmeticPlanData {
  return {
    sites: [],
    custom_regions: [],
    freeform_mode: false,
    freeform_notes: "",
    before_notes: "",
    after_notes: "",
    next_session: "",
    diagnosis: "",
    plan: "",
  };
}

function normalizeInitial(initial?: Partial<CosmeticPlanData>): CosmeticPlanData {
  const base = emptyCosmeticPlan();
  const merged = { ...base, ...initial };
  // migrate legacy `items` / `zones` if present in older records
  const legacy = initial as Record<string, unknown> | undefined;
  if ((!merged.sites || merged.sites.length === 0) && Array.isArray(legacy?.items)) {
    merged.sites = (legacy!.items as Array<Record<string, string>>).map((it) => ({
      id: it.id || crypto.randomUUID(),
      region: it.zone || "forehead",
      region_label: REGIONS.find((r) => r.key === it.zone)?.ar ?? it.zone ?? "",
      point_label: "نقطة 1",
      procedure: it.procedure || "botox",
      product: it.product || "",
      units: it.amount || "",
      notes: it.notes || "",
    }));
  }
  if (!Array.isArray(merged.sites)) merged.sites = [];
  if (!Array.isArray(merged.custom_regions)) merged.custom_regions = [];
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
  const [data, setData] = useState<CosmeticPlanData>(() => normalizeInitial(initial));
  const [customName, setCustomName] = useState("");
  const [activeProcedure, setActiveProcedure] = useState("botox");

  const sitesByRegion = useMemo(() => {
    const map: Record<string, InjectionSite[]> = {};
    for (const s of data.sites) {
      (map[s.region] ??= []).push(s);
    }
    return map;
  }, [data.sites]);

  const selectedRegions = useMemo(() => Object.keys(sitesByRegion), [sitesByRegion]);

  const addPoint = (regionKey: string, pointLabel?: string) => {
    const meta = regionMeta(regionKey, data.custom_regions);
    const existing = sitesByRegion[regionKey] ?? [];
    const label = pointLabel ?? `نقطة ${existing.length + 1}`;
    setData((d) => ({
      ...d,
      freeform_mode: false,
      sites: [...d.sites, emptySite(regionKey, label, d.custom_regions, activeProcedure)],
    }));
  };

  const addDefaultCluster = (regionKey: string) => {
    const meta = regionMeta(regionKey, data.custom_regions);
    const existing = sitesByRegion[regionKey] ?? [];
    if (existing.length > 0) {
      // already has points — add one more
      addPoint(regionKey);
      return;
    }
    const points = meta.defaultPoints.length ? meta.defaultPoints : ["نقطة 1"];
    setData((d) => ({
      ...d,
      freeform_mode: false,
      sites: [
        ...d.sites,
        ...points.map((p) => emptySite(regionKey, p, d.custom_regions, activeProcedure)),
      ],
    }));
  };

  const removeSite = (id: string) =>
    setData((d) => ({ ...d, sites: d.sites.filter((s) => s.id !== id) }));

  const clearRegion = (regionKey: string) =>
    setData((d) => ({ ...d, sites: d.sites.filter((s) => s.region !== regionKey) }));

  const updateSite = (id: string, patch: Partial<InjectionSite>) =>
    setData((d) => ({ ...d, sites: d.sites.map((s) => (s.id === id ? { ...s, ...patch } : s)) }));

  const addCustomRegion = () => {
    const name = customName.trim();
    if (!name) return;
    const key = `custom:${name}`;
    setData((d) => ({
      ...d,
      custom_regions: d.custom_regions.includes(key) ? d.custom_regions : [...d.custom_regions, key],
      freeform_mode: false,
      sites: [...d.sites, emptySite(key, "نقطة 1", [...d.custom_regions, key], activeProcedure)],
    }));
    setCustomName("");
  };

  const allRegionButtons = [
    ...REGIONS.map((r) => ({ key: r.key, ar: r.ar })),
    ...data.custom_regions.map((k) => ({ key: k, ar: k.replace(/^custom:/, "") })),
  ];

  return (
    <div className="space-y-6">
      {/* Mode toggle */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setData((d) => ({ ...d, freeform_mode: false }))}
          className={clsx("inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold", !data.freeform_mode ? "text-white" : "bg-slate-100 text-slate-600")}
          style={!data.freeform_mode ? { background: accent } : undefined}
        >
          <MapPin size={12} /> خريطة حقن متعددة النقاط
        </button>
        <button
          type="button"
          onClick={() => setData((d) => ({ ...d, freeform_mode: true }))}
          className={clsx("inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold", data.freeform_mode ? "text-white" : "bg-slate-100 text-slate-600")}
          style={data.freeform_mode ? { background: accent } : undefined}
        >
          <PenLine size={12} /> ملاحظات يدوية فقط
        </button>
      </div>

      {data.freeform_mode ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
          <h3 className="mb-2 text-sm font-black text-slate-800 dark:text-slate-100">ملاحظات الدكتورة (بدون نقاط إلزامية)</h3>
          <p className="mb-3 text-xs text-slate-500">اتركِ الخطة فارغة واكتبي ما تريدين — لا حاجة لتحديد مناطق.</p>
          <textarea
            value={data.freeform_notes}
            onChange={(e) => setData({ ...data, freeform_notes: e.target.value })}
            rows={8}
            placeholder="مثال: بوتوكس جلابيلا ٣ نقاط حسب تقييم اليوم، وحدات حسب الاستجابة السابقة..."
            className="w-full rounded-2xl border border-slate-200 px-3 py-3 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
        </div>
      ) : (
        <>
          <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
            {/* Interactive face map */}
            <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-sm font-black text-slate-800 dark:text-slate-100">خريطة الوجه</h3>
                <select
                  value={activeProcedure}
                  onChange={(e) => setActiveProcedure(e.target.value)}
                  className="rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-bold dark:border-slate-700 dark:bg-slate-950"
                >
                  {PROCEDURES.map((p) => <option key={p.key} value={p.key}>{p.ar}</option>)}
                </select>
              </div>
              <p className="mb-2 text-[11px] text-slate-500">اضغطي منطقة لإضافة نقاط الحقن (الجلابيلا تضيف عدة نقاط).</p>
              <svg viewBox="0 0 200 280" className="mx-auto w-full max-w-[240px]">
                {/* Face outline */}
                <ellipse cx="100" cy="120" rx="70" ry="90" fill="#fdf2f8" stroke="#f9a8d4" strokeWidth="2" />
                <ellipse cx="100" cy="230" rx="28" ry="22" fill="#fdf2f8" stroke="#f9a8d4" strokeWidth="1.5" />
                {/* brows */}
                <path d="M55 85 Q75 75 90 82" fill="none" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
                <path d="M110 82 Q125 75 145 85" fill="none" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
                {/* eyes */}
                <ellipse cx="72" cy="100" rx="12" ry="7" fill="#fff" stroke="#cbd5e1" />
                <ellipse cx="128" cy="100" rx="12" ry="7" fill="#fff" stroke="#cbd5e1" />
                {/* nose */}
                <path d="M100 105 L95 130 Q100 138 105 130 Z" fill="#fce7f3" stroke="#f9a8d4" />
                {/* lips */}
                <ellipse cx="100" cy="155" rx="18" ry="7" fill="#fda4af" opacity="0.5" />

                {/* Clickable hotspots */}
                {Object.entries(FACE_HOTSPOTS).filter(([, h]) => h.r > 0).map(([key, h]) => {
                  const active = selectedRegions.includes(key);
                  const count = sitesByRegion[key]?.length ?? 0;
                  return (
                    <g key={key} className="cursor-pointer" onClick={() => addDefaultCluster(key)}>
                      <circle
                        cx={h.cx}
                        cy={h.cy}
                        r={h.r}
                        fill={active ? accent : "transparent"}
                        fillOpacity={active ? 0.35 : 0}
                        stroke={active ? accent : "#e2e8f0"}
                        strokeWidth={active ? 2 : 1}
                        strokeDasharray={active ? undefined : "3 2"}
                      />
                      {count > 0 && (
                        <text x={h.cx} y={h.cy + 4} textAnchor="middle" fontSize="10" fontWeight="700" fill={accent}>
                          {count}
                        </text>
                      )}
                    </g>
                  );
                })}
                {/* temples as two dots */}
                <g className="cursor-pointer" onClick={() => addDefaultCluster("temples")}>
                  <circle cx="42" cy="88" r="10" fill={selectedRegions.includes("temples") ? accent : "transparent"} fillOpacity={0.35} stroke={accent} strokeWidth="1.5" strokeDasharray="3 2" />
                  <circle cx="158" cy="88" r="10" fill={selectedRegions.includes("temples") ? accent : "transparent"} fillOpacity={0.35} stroke={accent} strokeWidth="1.5" strokeDasharray="3 2" />
                </g>
                {/* cheeks as two dots */}
                <g className="cursor-pointer" onClick={() => addDefaultCluster("cheeks")}>
                  <circle cx="55" cy="130" r="14" fill={selectedRegions.includes("cheeks") ? accent : "transparent"} fillOpacity={0.3} stroke={accent} strokeWidth="1.5" strokeDasharray="3 2" />
                  <circle cx="145" cy="130" r="14" fill={selectedRegions.includes("cheeks") ? accent : "transparent"} fillOpacity={0.3} stroke={accent} strokeWidth="1.5" strokeDasharray="3 2" />
                </g>
                {/* jawline sides */}
                <g className="cursor-pointer" onClick={() => addDefaultCluster("jawline")}>
                  <circle cx="48" cy="170" r="11" fill={selectedRegions.includes("jawline") ? accent : "transparent"} fillOpacity={0.3} stroke={accent} strokeWidth="1.5" strokeDasharray="3 2" />
                  <circle cx="152" cy="170" r="11" fill={selectedRegions.includes("jawline") ? accent : "transparent"} fillOpacity={0.3} stroke={accent} strokeWidth="1.5" strokeDasharray="3 2" />
                </g>
              </svg>
              <p className="mt-2 text-center text-[10px] text-slate-400">الأرقام = عدد نقاط الحقن في المنطقة</p>
            </div>

            {/* Region chips + custom */}
            <div className="space-y-4">
              <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                <h3 className="mb-3 text-sm font-black text-slate-800 dark:text-slate-100">المناطق / إضافة نقاط</h3>
                <div className="flex flex-wrap gap-2">
                  {allRegionButtons.map((z) => {
                    const count = sitesByRegion[z.key]?.length ?? 0;
                    const on = count > 0;
                    return (
                      <button
                        key={z.key}
                        type="button"
                        onClick={() => addDefaultCluster(z.key)}
                        className="rounded-full px-3 py-1.5 text-xs font-bold transition"
                        style={on ? { background: accent, color: "#fff" } : { background: "#f1f5f9", color: "#475569" }}
                        title="اضغط لإضافة نقاط حقن"
                      >
                        {z.ar}{count > 0 ? ` · ${count}` : ""}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-3 flex gap-2">
                  <input
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="منطقة مخصصة..."
                    className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                    onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addCustomRegion(); } }}
                  />
                  <Button size="sm" variant="ghost" onClick={addCustomRegion}><Plus size={14} /> مخصصة</Button>
                </div>
              </div>

              {/* Injection points list */}
              <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-black text-slate-800 dark:text-slate-100">
                    نقاط الحقن ({data.sites.length})
                  </h3>
                  {data.sites.length > 0 && (
                    <Button size="sm" variant="ghost" onClick={() => setData((d) => ({ ...d, sites: [] }))}>مسح الكل</Button>
                  )}
                </div>

                {data.sites.length === 0 ? (
                  <p className="rounded-2xl bg-slate-50 px-4 py-8 text-center text-sm text-slate-400 dark:bg-slate-800">
                    لا نقاط بعد — اختاري من الخريطة أو اتركي الخطة فاضية واستخدمي «ملاحظات يدوية»
                  </p>
                ) : (
                  <div className="space-y-4">
                    {Object.entries(sitesByRegion).map(([region, sites]) => (
                      <div key={region} className="rounded-2xl border border-slate-100 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-950/50">
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <p className="text-xs font-black" style={{ color: accent }}>
                            {sites[0]?.region_label || region}
                            {region === "glabella" && (
                              <span className="ms-2 font-semibold text-slate-400">· عدة نقاط جلابيلا</span>
                            )}
                          </p>
                          <div className="flex gap-1">
                            <button type="button" onClick={() => addPoint(region)} className="rounded-lg bg-white px-2 py-1 text-[10px] font-bold text-slate-600 shadow-sm dark:bg-slate-800">
                              + نقطة
                            </button>
                            <button type="button" onClick={() => clearRegion(region)} className="rounded-lg px-2 py-1 text-[10px] font-bold text-rose-500">
                              حذف المنطقة
                            </button>
                          </div>
                        </div>
                        <div className="space-y-2">
                          {sites.map((it) => (
                            <div key={it.id} className="grid gap-2 rounded-xl bg-white p-2 sm:grid-cols-7 dark:bg-slate-900">
                              <input
                                value={it.point_label}
                                onChange={(e) => updateSite(it.id, { point_label: e.target.value })}
                                placeholder="اسم النقطة"
                                className="rounded-lg border border-slate-200 px-2 py-1.5 text-xs font-bold dark:border-slate-700"
                              />
                              <select
                                value={it.procedure}
                                onChange={(e) => updateSite(it.id, { procedure: e.target.value })}
                                className="rounded-lg border border-slate-200 px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
                              >
                                {PROCEDURES.map((p) => <option key={p.key} value={p.key}>{p.ar}</option>)}
                              </select>
                              <input placeholder="المنتج" value={it.product} onChange={(e) => updateSite(it.id, { product: e.target.value })} className="rounded-lg border border-slate-200 px-2 py-1.5 text-xs dark:border-slate-700" />
                              <input placeholder="الوحدات" value={it.units} onChange={(e) => updateSite(it.id, { units: e.target.value })} className="rounded-lg border border-slate-200 px-2 py-1.5 text-xs dark:border-slate-700" />
                              <input placeholder="ملاحظات النقطة" value={it.notes} onChange={(e) => updateSite(it.id, { notes: e.target.value })} className="rounded-lg border border-slate-200 px-2 py-1.5 text-xs sm:col-span-2 dark:border-slate-700" />
                              <button type="button" onClick={() => removeSite(it.id)} className="text-rose-500">
                                <Trash2 size={14} className="mx-auto" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      <div className="rounded-3xl border border-slate-200 bg-gradient-to-l from-pink-50 to-white p-4 dark:from-pink-950/20 dark:to-slate-900">
        <p className="mb-2 text-xs font-black uppercase tracking-wide text-pink-600">Before / After</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-dashed border-pink-200 bg-white/80 p-3 text-center text-xs text-slate-400 dark:bg-slate-900">
            Before — عبر وحدة الملفات
          </div>
          <div className="rounded-2xl border border-dashed border-pink-200 bg-white/80 p-3 text-center text-xs text-slate-400 dark:bg-slate-900">
            After — عبر وحدة الملفات
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="mb-1 block font-semibold text-slate-600">ملاحظات قبل</span>
          <textarea value={data.before_notes} onChange={(e) => setData({ ...data, before_notes: e.target.value })} rows={3} className="w-full rounded-2xl border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900" />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-semibold text-slate-600">ملاحظات بعد</span>
          <textarea value={data.after_notes} onChange={(e) => setData({ ...data, after_notes: e.target.value })} rows={3} className="w-full rounded-2xl border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900" />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-semibold text-slate-600">التشخيص (اختياري)</span>
          <input value={data.diagnosis} onChange={(e) => setData({ ...data, diagnosis: e.target.value })} className="w-full rounded-2xl border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900" />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-semibold text-slate-600">الجلسة القادمة</span>
          <input type="date" dir="ltr" value={data.next_session} onChange={(e) => setData({ ...data, next_session: e.target.value })} className="w-full rounded-2xl border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900" />
        </label>
        <label className="block text-sm sm:col-span-2">
          <span className="mb-1 block font-semibold text-slate-600">الخطة العلاجية (اختياري — يمكن تركها فارغة)</span>
          <textarea
            value={data.plan}
            onChange={(e) => setData({ ...data, plan: e.target.value })}
            rows={2}
            placeholder="اتركيها فارغة إذا اكتفيتِ بنقاط الحقن أو الملاحظات اليدوية"
            className="w-full rounded-2xl border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
          />
        </label>
      </div>

      <Button
        loading={saving}
        onClick={() => onSave({
          ...data,
          // keep freeform notes mirrored into plan if plan empty for list summaries
          plan: data.plan || (data.freeform_mode ? data.freeform_notes : data.plan),
        })}
        style={{ background: accent }}
      >
        <Save size={16} /> حفظ الخطة
      </Button>
    </div>
  );
}
