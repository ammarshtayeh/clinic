"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useLocale } from "@/lib/i18n/locale";
import { specialtyPrimaryHref } from "@/lib/specialties/registry";
import { useClinic } from "@/lib/hooks/use-clinic";
import { toast } from "@/lib/toast-store";
import type { AppointmentStatus } from "@/lib/types/database";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { appendAuditLog } from "@/lib/srs/audit";
import clsx from "clsx";

export interface RoutingAppt {
  id: string;
  patient_id: string;
  appointment_date: string;
  start_time: string;
  status: string;
  notes: string | null;
  patient: { full_name: string; file_number?: string } | null;
}

/** All board statuses — any → any is allowed (no linear workflow lock). */
const STATUSES: { key: AppointmentStatus; ar: string; en: string }[] = [
  { key: "scheduled", ar: "قادم", en: "Arriving" },
  { key: "confirmed", ar: "مؤكد", en: "Confirmed" },
  { key: "checked_in", ar: "بانتظار", en: "Waiting" },
  { key: "in_progress", ar: "في الكرسي", en: "In chair" },
  { key: "completed", ar: "مكتمل", en: "Complete" },
  { key: "cancelled", ar: "ملغى", en: "Cancelled" },
  { key: "no_show", ar: "لم يحضر", en: "No-show" },
];

const BOARD_LANES: AppointmentStatus[] = [
  "scheduled",
  "confirmed",
  "checked_in",
  "in_progress",
  "completed",
];

/** Dentrix Ascend–style routing panel: free status moves + deep links. */
export function RoutingBoard({
  appointments,
  onChanged,
}: {
  appointments: RoutingAppt[];
  onChanged?: () => void;
}) {
  const { locale } = useLocale();
  const ar = locale === "ar";
  const { clinic } = useClinic();
  const supabase = createClient();
  const [busy, setBusy] = useState<string | null>(null);
  const clinicalHref = specialtyPrimaryHref(clinic?.specialty);

  const setStatus = async (appt: RoutingAppt, next: AppointmentStatus) => {
    if (appt.status === next) return;
    setBusy(appt.id);
    await supabase.from("appointments").update({ status: next }).eq("id", appt.id);
    appendAuditLog({
      organization_id: clinic?.id ?? null,
      actor_id: null,
      actor_label: "routing-board",
      action: "appointment.status_change",
      resource_type: "appointment",
      resource_id: appt.id,
      summary_ar: `تغيير حالة → ${next}`,
      summary_en: `Status → ${next}`,
    });
    toast.success(ar ? "تم تحديث الحالة" : "Status updated");
    setBusy(null);
    onChanged?.();
  };

  const lanes = BOARD_LANES.filter(
    (key) => key !== "completed" || appointments.some((a) => a.status === "completed"),
  );

  return (
    <Card
      title={ar ? "لوحة التوجيه — يوم العيادة" : "Routing board — clinic day"}
      action={
        <Link href="/appointments" className="text-xs font-bold text-[color:var(--accent-deep)] hover:underline dark:text-[color:var(--accent-light)]">
          {ar ? "كل المواعيد" : "All appointments"}
        </Link>
      }
    >
      <p className="mb-4 text-xs font-semibold text-muted-brand">
        {ar
          ? "انقل أي حالة إلى أي حالة أخرى بحرية — بدون قيود تسلسل."
          : "Move any status to any other status freely — no sequence lock."}
      </p>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
        {lanes.map((laneKey) => {
          const lane = STATUSES.find((s) => s.key === laneKey)!;
          const items = appointments.filter((a) => a.status === laneKey);
          return (
            <div
              key={laneKey}
              className={clsx(
                "rounded-2xl border p-3",
                laneKey === "checked_in" && "border-violet-300 bg-violet-50/60 dark:border-violet-700 dark:bg-violet-950/30",
                laneKey === "in_progress" && "border-amber-300 bg-amber-50/60 dark:border-amber-700 dark:bg-amber-950/30",
                laneKey !== "checked_in" && laneKey !== "in_progress" && "border-[color:var(--line)] bg-[var(--bg)]",
              )}
            >
              <div className="mb-2 flex items-center justify-between">
                <p className="text-xs font-bold text-heading">{ar ? lane.ar : lane.en}</p>
                <span className="rounded-full bg-[var(--surface)] px-2 py-0.5 text-[10px] font-bold">{items.length}</span>
              </div>
              <div className="space-y-2">
                {items.length === 0 && (
                  <p className="py-4 text-center text-[11px] font-semibold text-muted-brand">—</p>
                )}
                {items.map((a) => (
                  <div key={a.id} className="nx-list-row !items-stretch !flex-col p-2.5">
                    <p className="truncate text-sm font-bold text-heading">{a.patient?.full_name ?? "—"}</p>
                    <p className="text-[10px] font-semibold text-muted-brand" dir="ltr">
                      {a.start_time?.slice(0, 5)}
                      {a.patient?.file_number ? ` · #${a.patient.file_number}` : ""}
                    </p>

                    <label className="mt-2 block">
                      <span className="sr-only">{ar ? "تغيير الحالة" : "Change status"}</span>
                      <select
                        className="w-full rounded-lg border-2 border-[color:var(--line)] bg-[var(--input-bg)] px-2 py-1.5 text-[11px] font-bold text-heading"
                        value={a.status}
                        disabled={busy === a.id}
                        onChange={(e) => setStatus(a, e.target.value as AppointmentStatus)}
                      >
                        {STATUSES.map((s) => (
                          <option key={s.key} value={s.key}>
                            {ar ? s.ar : s.en}
                          </option>
                        ))}
                      </select>
                    </label>

                    <div className="mt-2 flex flex-wrap gap-1">
                      <Link href={`/patients/${a.patient_id}`}>
                        <Button size="sm" variant="ghost" className="!h-7 !px-2 !text-[10px]">
                          {ar ? "الملف" : "File"}
                        </Button>
                      </Link>
                      <Link href={`${clinicalHref}?patient=${a.patient_id}`}>
                        <Button size="sm" variant="ghost" className="!h-7 !px-2 !text-[10px]">
                          {ar ? "فحص" : "Exam"}
                        </Button>
                      </Link>
                      <Link href={`/invoices/new?patient=${a.patient_id}`}>
                        <Button size="sm" variant="ghost" className="!h-7 !px-2 !text-[10px]">
                          {ar ? "فاتورة" : "Bill"}
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
