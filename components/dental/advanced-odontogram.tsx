"use client";

import { useEffect, useRef, useState } from "react";
import {
  OdontogramShell,
  getPlanChart,
  getStatusChart,
  importStatus,
} from "react-advanced-odontogram";
import "react-advanced-odontogram/style.css";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/lib/i18n/locale";
import { useThemeMode } from "@/lib/theme/theme";
import { ODONTOGRAM_PAYLOAD_VERSION, type OdontogramChartPayload } from "@/lib/dental/odontogram-bridge";
import { toast } from "@/lib/toast-store";
import clsx from "clsx";

interface AdvancedOdontogramProps {
  /** Remount key — change when switching patients (engine is a singleton) */
  patientKey: string;
  patientName?: string;
  initialChart?: OdontogramChartPayload | null;
  onSave: (payload: OdontogramChartPayload) => Promise<void>;
  className?: string;
}

export function AdvancedOdontogram({
  patientKey,
  patientName: _patientName,
  initialChart,
  onSave,
  className,
}: AdvancedOdontogramProps) {
  const { locale } = useLocale();
  const { resolved } = useThemeMode();
  const [saving, setSaving] = useState(false);
  const [ready, setReady] = useState(false);
  const chartSnapshot = useRef(JSON.stringify(initialChart ?? null));
  chartSnapshot.current = JSON.stringify(initialChart ?? null);

  // Hydrate after shell mounts (required by the library)
  useEffect(() => {
    setReady(false);
    const snapshot = chartSnapshot.current;
    const timer = window.setTimeout(() => {
      try {
        const parsed = snapshot ? (JSON.parse(snapshot) as OdontogramChartPayload | null) : null;
        if (parsed?.teeth && Object.keys(parsed.teeth).length > 0) {
          importStatus({ ...parsed, version: ODONTOGRAM_PAYLOAD_VERSION });
        }
      } catch (err) {
        console.warn("[odontogram] hydrate failed", err);
      } finally {
        setReady(true);
      }
    }, 180);
    return () => window.clearTimeout(timer);
  }, [patientKey]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const status = getStatusChart() as OdontogramChartPayload;
      const plan = getPlanChart() as OdontogramChartPayload | null;
      const payload: OdontogramChartPayload = { ...status, version: ODONTOGRAM_PAYLOAD_VERSION };
      const planTeeth = (plan?.teeth ?? plan) as Record<string, unknown> | undefined;
      if (planTeeth && typeof planTeeth === "object" && Object.keys(planTeeth).length > 0 && !("version" in planTeeth)) {
        payload.plan = planTeeth;
      } else if (plan?.teeth && Object.keys(plan.teeth).length > 0) {
        payload.plan = plan.teeth as Record<string, unknown>;
      }
      await onSave(payload);
      toast.success(locale === "ar" ? "تم حفظ مخطط الأسنان" : "Dental chart saved");
    } catch (err) {
      console.error(err);
      toast.error(locale === "ar" ? "فشل حفظ المخطط" : "Failed to save chart");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={clsx("space-y-4", className)}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-display text-sm font-black text-heading">
            {locale === "ar" ? "مخطط الأسنان المتقدم" : "Advanced odontogram"}
          </p>
          <p className="text-xs text-muted-brand">
            {locale === "ar"
              ? "React Advanced Odontogram · نظام FDI · انقر سنًا للتسجيل السريري"
              : "React Advanced Odontogram · FDI · click a tooth to chart"}
          </p>
        </div>
        <Button onClick={handleSave} loading={saving} disabled={!ready}>
          <Save size={16} />
          {locale === "ar" ? "حفظ المخطط" : "Save chart"}
        </Button>
      </div>

      <div
        key={patientKey}
        className="clinical-svg-frame overflow-hidden bg-white p-2 dark:bg-slate-950 [&_.odon-app]:min-h-[520px]"
      >
        <OdontogramShell
          language={locale === "ar" ? "ar" : "en"}
          numberingSystem="FDI"
          darkMode={resolved === "dark"}
          enableNotes
          enableIcdas
          themeConfig={{
            colors: { accent: "#00C2CB", accent2: "#0A7A84" },
            selection: { color: "#0B3D56" },
            tooth: { outlineWidth: "1.4" },
          }}
        />
      </div>
    </div>
  );
}
