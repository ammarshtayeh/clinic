"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useClinic } from "@/lib/hooks/use-clinic";
import { PageHeader, Card, EmptyState } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { Button } from "@/components/ui/button";
import { TableSkeleton } from "@/components/ui/dialog";
import { toast } from "@/lib/toast-store";
import type { Appointment } from "@/lib/types/database";
import { Plus } from "lucide-react";
import { format } from "date-fns";
import { QuickBookButton } from "@/components/appointments/quick-book-modal";
import { useLocale } from "@/lib/i18n/locale";
import { specialtyPrimaryHref } from "@/lib/specialties/registry";

export default function AppointmentsPage() {
  const { clinic } = useClinic();
  const { t, locale } = useLocale();
  const ar = locale === "ar";
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();
  const today = format(new Date(), "yyyy-MM-dd");
  const clinicalHref = specialtyPrimaryHref(clinic?.specialty);

  useEffect(() => {
    if (!clinic) return;
    supabase.from("appointments").select("*, patient:patients(full_name, file_number)")
      .eq("clinic_id", clinic.id).gte("appointment_date", today)
      .order("appointment_date").order("start_time")
      .then(({ data }) => { setAppointments((data ?? []) as Appointment[]); setLoading(false); });
  }, [clinic, supabase, today]);

  const statusOptions: { value: Appointment["status"]; label: string }[] = [
    { value: "scheduled", label: locale === "ar" ? "قادم" : "Arriving" },
    { value: "confirmed", label: locale === "ar" ? "مؤكد" : "Confirmed" },
    { value: "checked_in", label: locale === "ar" ? "بانتظار" : "Waiting" },
    { value: "in_progress", label: locale === "ar" ? "في الكرسي" : "In chair" },
    { value: "completed", label: locale === "ar" ? "مكتمل" : "Complete" },
    { value: "cancelled", label: locale === "ar" ? "ملغى" : "Cancelled" },
    { value: "no_show", label: locale === "ar" ? "لم يحضر" : "No-show" },
  ];

  const updateStatus = async (id: string, status: Appointment["status"]) => {
    const label = statusOptions.find((s) => s.value === status)?.label ?? status;
    await supabase.from("appointments").update({ status }).eq("id", id);
    setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
    toast.success(`${t.appointments.updated}: ${label}`);
  };

  return (
    <div>
      <PageHeader title={t.appointments.title} description={t.appointments.description}
        action={
          <div className="flex flex-wrap gap-2">
            <QuickBookButton />
            <Link href="/appointments/calendar"><Button variant="ghost" size="sm">{t.appointments.calendar}</Button></Link>
            <Link href="/appointments/new"><Button size="sm"><Plus size={16} className="inline" /> {t.appointments.new}</Button></Link>
          </div>
        } />

      <Card>
        {loading ? <TableSkeleton /> : appointments.length === 0 ? (
          <EmptyState title={t.appointments.empty} action={<Link href="/appointments/new"><Button>{t.appointments.book}</Button></Link>} />
        ) : (
          <div className="space-y-2">
            {appointments.map((a) => {
              return (
                <div key={a.id} className="nx-list-row gap-3 !p-4">
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-heading">{a.patient?.full_name} <span className="text-xs font-semibold text-muted-brand">#{a.patient?.file_number}</span></p>
                    <p className="text-sm font-semibold text-muted-brand">{a.appointment_date} · <span dir="ltr">{a.start_time?.slice(0, 5)}</span></p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <Link href={`/patients/${a.patient_id}`}>
                        <Button size="sm" variant="ghost" className="!h-7 !px-2 !text-[10px]">{ar ? "الملف" : "File"}</Button>
                      </Link>
                      <Link href={`${clinicalHref}?patient=${a.patient_id}`}>
                        <Button size="sm" variant="ghost" className="!h-7 !px-2 !text-[10px]">{ar ? "فحص" : "Exam"}</Button>
                      </Link>
                      <Link href={`/invoices/new?patient=${a.patient_id}`}>
                        <Button size="sm" variant="ghost" className="!h-7 !px-2 !text-[10px]">{ar ? "فاتورة" : "Bill"}</Button>
                      </Link>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={a.status} type="appointment" />
                    <select
                      className="rounded-xl border-2 border-[color:var(--line)] bg-[var(--input-bg)] px-3 py-2 text-xs font-bold text-heading"
                      value={a.status}
                      onChange={(e) => updateStatus(a.id, e.target.value as Appointment["status"])}
                      aria-label={ar ? "تغيير الحالة" : "Change status"}
                    >
                      {statusOptions.map((s) => (
                        <option key={s.value} value={s.value}>{s.label}</option>
                      ))}
                    </select>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
