"use client";

import { useMemo } from "react";
import dynamic from "next/dynamic";
import type { ToothRecord } from "@/lib/types/database";
import {
  toothRecordsToStatusPayload,
  type OdontogramChartPayload,
} from "@/lib/dental/odontogram-bridge";
import { useLocale } from "@/lib/i18n/locale";

const AdvancedOdontogram = dynamic(
  () => import("@/components/dental/advanced-odontogram").then((m) => m.AdvancedOdontogram),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-[40vh] items-center justify-center rounded-3xl border-2 border-slate-200 bg-white">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-cyan-200 border-t-cyan-600" />
      </div>
    ),
  },
);

export interface ToothUpdatePayload {
  toothNumber: number;
  condition: import("@/lib/types/database").ToothCondition;
  surfaces: string | null;
  notes: string | null;
}

interface DentalChartProps {
  patientId: string;
  patientName?: string;
  records: ToothRecord[];
  /** Full react-advanced-odontogram status payload when previously saved */
  savedChart?: OdontogramChartPayload | null;
  onSaveChart: (payload: OdontogramChartPayload) => Promise<void>;
  /** @deprecated kept for call-site compatibility — unused with advanced odontogram */
  onUpdate?: (payload: ToothUpdatePayload) => Promise<void>;
  treatments?: Array<{
    id: string;
    tooth_number: number | null;
    status: string;
    cost: number;
    procedure?: { name_ar: string } | null;
  }>;
}

export function DentalChart({
  patientId,
  patientName,
  records,
  savedChart,
  onSaveChart,
}: DentalChartProps) {
  const { locale } = useLocale();

  const initialChart = useMemo(() => {
    if (savedChart?.teeth && Object.keys(savedChart.teeth).length > 0) {
      return savedChart;
    }
    if (records.length > 0) {
      return toothRecordsToStatusPayload(records);
    }
    return null;
  }, [savedChart, records]);

  return (
    <div className="space-y-4">
      <p className="text-xs text-muted-brand">
        {locale === "ar"
          ? "مخطط أسنان تفاعلي احترافي (React Advanced Odontogram) مع ترقيم FDI، لثة، ترميمات، وتصدير FHIR."
          : "Professional interactive chart (React Advanced Odontogram) with FDI numbering, perio, restorations, and FHIR export."}
      </p>
      <AdvancedOdontogram
        patientKey={patientId}
        patientName={patientName}
        initialChart={initialChart}
        onSave={onSaveChart}
      />
    </div>
  );
}
