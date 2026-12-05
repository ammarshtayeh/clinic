"use client";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { format } from "date-fns";
import { createClient } from "@/lib/supabase/client";
import { useClinic } from "@/lib/hooks/use-clinic";
import { PageHeader, Card } from "@/components/ui/card";
import { Input, Textarea, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { Patient } from "@/lib/types/database";
import { useLocale } from "@/lib/i18n/locale";
import { toast } from "@/lib/toast-store";
import { hasAppointmentSlotConflict } from "@/lib/srs/integrity";
import { appendAuditLog } from "@/lib/srs/audit";
import type { Appointment } from "@/lib/types/database";

function NewAppointmentForm() {
  const { t, locale } = useLocale();
  const ar = locale === "ar";
  const { clinic, membership } = useClinic();
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [existingAppts, setExistingAppts] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    patient_id: searchParams.get("patient") ?? "",
    appointment_date: format(new Date(), "yyyy-MM-dd"),
    start_time: "",
    notes: "",
  });

  useEffect(() => {
    if (!clinic) return;
    supabase
      .from("patients")
      .select("id, full_name, file_number")
      .eq("clinic_id", clinic.id)
      .eq("is_active", true)
      .then(({ data }) => setPatients((data ?? []) as Patient[]));
    supabase
      .from("appointments")
      .select("*")
      .eq("clinic_id", clinic.id)
      .then(({ data }) => setExistingAppts((data ?? []) as Appointment[]));
  }, [clinic, supabase]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clinic) return;
    if (!form.patient_id) {
      toast.error(ar ? "اختر المريض" : "Select a patient");
      return;
    }
    const doctorId = membership?.user_id ?? null;
    if (
      hasAppointmentSlotConflict(existingAppts, {
        doctor_id: doctorId,
        appointment_date: form.appointment_date,
        start_time: form.start_time,
      })
    ) {
      const msg = ar ? "هذا الموعد محجوز مسبقاً" : "This appointment slot is already booked";
      setError(msg);
      toast.error(msg);
      return;
    }
    setLoading(true);
    setError("");

    const { error: insertError } = await supabase.from("appointments").insert({
      clinic_id: clinic.id,
      patient_id: form.patient_id,
      doctor_id: doctorId,
      appointment_date: form.appointment_date,
      start_time: form.start_time,
      notes: form.notes || null,
      status: "scheduled",
    });

    if (insertError) {
      setError(insertError.message);
      toast.error(insertError.message);
      setLoading(false);
      return;
    }

    appendAuditLog({
      organization_id: clinic.id,
      actor_id: doctorId,
      actor_label: "clinic",
      action: "appointment.create",
      resource_type: "appointment",
      resource_id: null,
      summary_ar: "حجز موعد جديد",
      summary_en: "New appointment booked",
    });
    toast.success(ar ? "تم حجز الموعد" : "Appointment booked");
    router.push("/appointments");
  };

  return (
    <div>
      <PageHeader
        title={t.appointments.newTitle}
        description={ar ? "احجز زيارة ثم تابعها من لوحة التوجيه" : "Book a visit, then manage it from the routing board"}
      />
      <Card>
        <form onSubmit={handleSubmit} className="mx-auto max-w-2xl space-y-4">
          {error && (
            <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 dark:bg-rose-950/40 dark:text-rose-200">
              {error}
            </div>
          )}
          <Select
            label={ar ? "المريض *" : "Patient *"}
            value={form.patient_id}
            onChange={(e) => setForm((p) => ({ ...p, patient_id: e.target.value }))}
            options={[
              { value: "", label: ar ? "اختر المريض..." : "Select patient..." },
              ...patients.map((p) => ({ value: p.id, label: `${p.full_name} (#${p.file_number})` })),
            ]}
          />
          {patients.length === 0 && (
            <p className="nx-caption">
              {ar ? "لا مرضى بعد — " : "No patients yet — "}
              <Link href="/patients/new" className="font-bold text-[color:var(--accent-deep)] underline dark:text-[color:var(--accent-light)]">
                {ar ? "أضف مريضاً أولاً" : "add a patient first"}
              </Link>
            </p>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label={ar ? "التاريخ *" : "Date *"}
              type="date"
              value={form.appointment_date}
              onChange={(e) => setForm((p) => ({ ...p, appointment_date: e.target.value }))}
              required
              dir="ltr"
            />
            <Input
              label={ar ? "الوقت *" : "Time *"}
              type="time"
              value={form.start_time}
              onChange={(e) => setForm((p) => ({ ...p, start_time: e.target.value }))}
              required
              dir="ltr"
            />
          </div>
          <Textarea
            label={ar ? "ملاحظات" : "Notes"}
            value={form.notes}
            onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
          />
          <div className="flex gap-3">
            <Button type="submit" loading={loading}>
              {t.appointments.book}
            </Button>
            <Button type="button" variant="ghost" onClick={() => router.back()}>
              {t.cancel}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

function NewAppointmentFallback() {
  const { t } = useLocale();
  return <div className="nx-label py-12 text-center">{t.loading}</div>;
}

export default function NewAppointmentPage() {
  return (
    <Suspense fallback={<NewAppointmentFallback />}>
      <NewAppointmentForm />
    </Suspense>
  );
}
