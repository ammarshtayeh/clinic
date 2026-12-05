"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Cpu } from "lucide-react";
import { PageHeader, Card, StatCard } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RequireLabModule } from "@/components/lab/auth/require-lab-module";
import { acknowledgeCritical, addQcPoint, loadLabDb } from "@/lib/lab/store";
import type { LabCriticalAlert, LabInstrument, LabQcPoint } from "@/lib/lab/types";
import { useLocale } from "@/lib/i18n/locale";
import { toast } from "@/lib/toast-store";

/** Simple SVG Levey-Jennings chart (Orchard Harvest–style QC) */
function LeveyJennings({ points, locale }: { points: LabQcPoint[]; locale: string }) {
  if (points.length === 0) {
    return <p className="py-8 text-center text-sm text-slate-400">{locale === "ar" ? "لا نقاط QC" : "No QC points"}</p>;
  }
  const mean = points[0].mean;
  const sd = points[0].sd || 1;
  const w = 560;
  const h = 200;
  const pad = 28;
  const sorted = [...points].sort((a, b) => a.at.localeCompare(b.at));
  const xs = sorted.map((_, i) => pad + (i * (w - pad * 2)) / Math.max(1, sorted.length - 1));
  const yOf = (v: number) => {
    const z = (v - mean) / sd;
    const clamped = Math.max(-4, Math.min(4, z));
    return h / 2 - clamped * ((h - pad * 2) / 8);
  };
  const line = (z: number, color: string, dash?: string) => {
    const y = h / 2 - z * ((h - pad * 2) / 8);
    return <line x1={pad} y1={y} x2={w - pad} y2={y} stroke={color} strokeWidth={1} strokeDasharray={dash} />;
  };
  const path = sorted.map((p, i) => `${i === 0 ? "M" : "L"} ${xs[i]} ${yOf(p.value)}`).join(" ");

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-auto w-full max-w-3xl" role="img" aria-label="Levey-Jennings">
      <rect width={w} height={h} fill="transparent" />
      {line(0, "#0d9488")}
      {line(2, "#f59e0b", "4 4")}
      {line(-2, "#f59e0b", "4 4")}
      {line(3, "#f43f5e", "2 3")}
      {line(-3, "#f43f5e", "2 3")}
      <path d={path} fill="none" stroke="#0f766e" strokeWidth={2} />
      {sorted.map((p, i) => (
        <circle
          key={p.id}
          cx={xs[i]}
          cy={yOf(p.value)}
          r={4}
          fill={p.westgard === "pass" ? "#14b8a6" : p.westgard === "1-2s" ? "#f59e0b" : "#f43f5e"}
        />
      ))}
      <text x={pad} y={14} fontSize={10} fill="#64748b">+3s</text>
      <text x={pad} y={h - 6} fontSize={10} fill="#64748b">−3s</text>
      <text x={w - 80} y={h / 2 - 4} fontSize={10} fill="#0d9488">mean {mean}</text>
    </svg>
  );
}

export default function LabQualityPage() {
  const { locale } = useLocale();
  const [alerts, setAlerts] = useState<LabCriticalAlert[]>([]);
  const [qc, setQc] = useState<LabQcPoint[]>([]);
  const [instruments, setInstruments] = useState<LabInstrument[]>([]);
  const [analyte, setAnalyte] = useState("FBS");
  const [value, setValue] = useState("100");

  const refresh = () => {
    const db = loadLabDb();
    setAlerts(db.critical_alerts ?? []);
    setQc(db.qc_points ?? []);
    setInstruments(db.instruments ?? []);
  };
  useEffect(() => { refresh(); }, []);

  const openCritical = alerts.filter((a) => !a.acknowledged).length;
  const analytePoints = useMemo(() => qc.filter((p) => p.analyte === analyte), [qc, analyte]);
  const analytes = useMemo(() => [...new Set(qc.map((p) => p.analyte))], [qc]);

  const ack = (id: string) => {
    acknowledgeCritical(id);
    toast.success(locale === "ar" ? "تم تسجيل إبلاغ القيمة الحرجة" : "Critical notification acknowledged");
    refresh();
  };

  const addPoint = () => {
    const n = Number(value);
    if (Number.isNaN(n)) {
      toast.error(locale === "ar" ? "قيمة غير صالحة" : "Invalid value");
      return;
    }
    const sample = qc.find((p) => p.analyte === analyte) ?? { mean: n, sd: Math.max(1, n * 0.03), lot_number: "LOT-CTRL-L1-09", level: "L1" as const };
    addQcPoint({
      analyte,
      level: sample.level ?? "L1",
      lot_number: sample.lot_number ?? "LOT-CTRL",
      mean: sample.mean,
      sd: sample.sd,
      value: n,
    });
    toast.success(locale === "ar" ? "أُضيفت نقطة QC" : "QC point added");
    refresh();
  };

  return (
    <RequireLabModule module="quality">
      <div className="space-y-6">
        <PageHeader
          title={locale === "ar" ? "الجودة والأجهزة" : "QC & instruments"}
          description={locale === "ar"
            ? "تنبيهات حرجة، مخططات Levey–Jennings، وقواعد Westgard، وواجهات أجهزة (placeholder)"
            : "Critical alerts, Levey–Jennings charts, Westgard rules, instrument interface stubs"}
        />

        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard label={locale === "ar" ? "حرجة معلّقة" : "Open critical"} value={openCritical} icon={<AlertTriangle size={22} />} glow="#f43f5e" />
          <StatCard label={locale === "ar" ? "نقاط QC" : "QC points"} value={qc.length} icon={<CheckCircle2 size={22} />} glow="#0d9488" />
          <StatCard label={locale === "ar" ? "أجهزة" : "Instruments"} value={instruments.length} icon={<Cpu size={22} />} glow="#6366f1" />
        </div>

        <Card title={locale === "ar" ? "تنبيهات القيم الحرجة" : "Critical value notifications"}>
          <ul className="space-y-2">
            {alerts.length === 0 && <li className="text-sm text-slate-400">—</li>}
            {alerts.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[color:var(--line)] px-3 py-2 text-sm">
                <div>
                  <p className="font-bold text-rose-700 dark:text-rose-300">{a.test_code} = {a.value}</p>
                  <p className="text-xs text-muted-brand">
                    → {a.notified_to} · {a.channel} · {locale === "ar" ? "محاولات" : "attempts"} {a.attempts}
                  </p>
                </div>
                {a.acknowledged ? (
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                    {locale === "ar" ? "مُبلَّغ" : "Ack"}
                  </span>
                ) : (
                  <Button size="sm" onClick={() => ack(a.id)}>{locale === "ar" ? "تأكيد الإبلاغ" : "Acknowledge"}</Button>
                )}
              </li>
            ))}
          </ul>
        </Card>

        <Card title={locale === "ar" ? "مخطط Levey–Jennings" : "Levey–Jennings chart"}>
          <div className="mb-3 flex flex-wrap gap-2">
            {analytes.map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => setAnalyte(a)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-bold ${analyte === a ? "border-teal-500 bg-teal-50 text-teal-900" : "border-slate-200"}`}
              >
                {a}
              </button>
            ))}
          </div>
          <LeveyJennings points={analytePoints} locale={locale} />
          <div className="mt-4 flex flex-wrap items-end gap-2">
            <Input label={locale === "ar" ? "قيمة QC" : "QC value"} value={value} onChange={(e) => setValue(e.target.value)} dir="ltr" className="max-w-[140px]" />
            <Button onClick={addPoint}>{locale === "ar" ? "إضافة نقطة" : "Add point"}</Button>
          </div>
          <ul className="mt-3 space-y-1 text-[11px] text-slate-500">
            {analytePoints.slice(0, 6).map((p) => (
              <li key={p.id}>{p.at.slice(0, 16)} · {p.value} · {p.westgard} · lot {p.lot_number}</li>
            ))}
          </ul>
        </Card>

        <Card title={locale === "ar" ? "واجهات الأجهزة — مخطّط" : "Instrument interfaces — planned"}>
          <p className="mb-3 text-xs text-muted-brand">
            {locale === "ar"
              ? "مسار العمل اليدوي كامل الآن. ربط HL7/ASTM سيُضاف لاحقاً دون كسر المسار الحالي."
              : "Manual workflow is complete today. HL7/ASTM wiring will land later without breaking this path."}
          </p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {instruments.map((inst) => (
              <div key={inst.id} className="rounded-2xl border border-[color:var(--line)] p-4">
                <p className="font-bold text-heading">{inst.name}</p>
                <p className="text-xs text-muted-brand">{inst.manufacturer} {inst.model}</p>
                <p className="mt-2 text-[11px] font-mono">{inst.interface} · {inst.status}</p>
                {inst.notes && <p className="mt-2 text-[11px] text-slate-500">{inst.notes}</p>}
              </div>
            ))}
          </div>
        </Card>
      </div>
    </RequireLabModule>
  );
}
