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

const LANES: { key: AppointmentStatus; ar: string; en: string; next?: AppointmentStatus; nextAr?: string; nextEn?: string }[] = [
  { key: "scheduled", ar: "قادم", en: "Arriving", next: "confirmed", nextAr: "تأكيد", nextEn: "Confirm" },
  { key: "confirmed", ar: "مؤكد", en: "Confirmed", next: "checked_in", nextAr: "وصول", nextEn: "Arrived" },
  { key: "checked_in", ar: "بانتظار", en: "Waiting", next: "in_progress", nextAr: "بدء الفحص", nextEn: "Start" },
  { key: "in_progress", ar: "في الكرسي", en: "In chair", next: "completed", nextAr: "إنهاء → حساب", nextEn: "Done → bill" },
  { key: "completed", ar: "مكتمل", en: "Complete" },
];

/** Dentrix Ascend–style routing panel: one-click status + deep links. */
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

  const advance = async (appt: RoutingAppt, next: AppointmentStatus) => {
    setBusy(appt.id);
    await supabase.from("appointments").update({ status: next }).eq("id", appt.id);
    toast.success(ar ? "تم تحديث الحالة" : "Status updated");
    setBusy(null);
    onChanged?.();
  };

  const activeLanes = LANES.filter((l) => l.key !== "completed" || appointments.some((a) => a.status === "completed"));

  return (
    <Card
      title={ar ? "لوحة التوجيه — يوم العيادة" : "Routing board — clinic day"}
      action={
        <Link href="/appointments" className="text-xs font-bold text-cyan-700 hover:underline">
          {ar ? "كل المواعيد" : "All appointments"}
        </Link>
      }
    >
      <p className="mb-4 text-xs text-muted-brand">
        {ar
          ? "نمط Dentrix Ascend / Open Dental: وصول → انتظار → كرسي → إنهاء وحساب — بنقرة واحدة"
          : "Dentrix Ascend / Open Dental pattern: arrive → wait → chair → checkout — one click"}
      </p>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
        {activeLanes.map((lane) => {
          const items = appointments.filter((a) => a.status === lane.key);
          return (
            <div
              key={lane.key}
              className={clsx(
                "rounded-2xl border p-3",
                lane.key === "checked_in" && "border-violet-300 bg-violet-50/60 dark:border-violet-700 dark:bg-violet-950/30",
                lane.key === "in_progress" && "border-amber-300 bg-amber-50/60 dark:border-amber-700 dark:bg-amber-950/30",
                lane.key !== "checked_in" && lane.key !== "in_progress" && "border-slate-200 bg-slate-50/50 dark:border-slate-700 dark:bg-slate-900/40",
              )}
            >
              <div className="mb-2 flex items-center justify-between">
                <p className="text-xs font-black text-heading">{ar ? lane.ar : lane.en}</p>
                <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold dark:bg-slate-800">{items.length}</span>
              </div>
              <div className="space-y-2">
                {items.length === 0 && (
                  <p className="py-4 text-center text-[11px] text-muted-brand">—</p>
                )}
                {items.map((a) => (
                  <div key={a.id} className="rounded-xl border border-white/80 bg-white p-2.5 shadow-sm dark:border-slate-700 dark:bg-slate-950">
                    <p className="truncate text-sm font-bold text-heading">{a.patient?.full_name ?? "—"}</p>
                    <p className="text-[10px] text-muted-brand" dir="ltr">
                      {a.start_time?.slice(0, 5)}
                      {a.patient?.file_number ? ` · #${a.patient.file_number}` : ""}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {lane.next && (
                        <Button
                          size="sm"
                          className="!h-7 !px-2 !text-[10px]"
                          loading={busy === a.id}
                          onClick={() => advance(a, lane.next!)}
                        >
                          {ar ? lane.nextAr : lane.nextEn}
                        </Button>
                      )}
                      <Link href={`/patients/${a.patient_id}`}>
                        <Button size="sm" variant="ghost" className="!h-7 !px-2 !text-[10px]">
                          {ar ? "الملف" : "Chart"}
                        </Button>
                      </Link>
                      {(lane.key === "checked_in" || lane.key === "in_progress") && (
                        <Link href={`${clinicalHref}?patient=${a.patient_id}`}>
                          <Button size="sm" variant="ghost" className="!h-7 !px-2 !text-[10px]">
                            {ar ? "فحص" : "Exam"}
                          </Button>
                        </Link>
                      )}
                      {lane.key === "in_progress" && (
                        <Link href={`/invoices/new?patient=${a.patient_id}`}>
                          <Button size="sm" variant="ghost" className="!h-7 !px-2 !text-[10px]">
                            {ar ? "فاتورة" : "Bill"}
                          </Button>
                        </Link>
                      )}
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
