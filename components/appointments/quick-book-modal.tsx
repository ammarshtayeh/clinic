"use client";

import { useEffect, useState } from "react";
import { CalendarPlus, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useClinic } from "@/lib/hooks/use-clinic";
import { useLocale } from "@/lib/i18n/locale";
import { Button } from "@/components/ui/button";
import { toast } from "@/lib/toast-store";
import type { Patient } from "@/lib/types/database";
import { format } from "date-fns";
import { hasAppointmentSlotConflict } from "@/lib/srs/integrity";
import { appendAuditLog } from "@/lib/srs/audit";
import type { Appointment } from "@/lib/types/database";

const SLOTS = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "13:00", "14:00", "14:30", "15:00", "15:30", "16:00"];

export function QuickBookButton() {
  const { t } = useLocale();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}><CalendarPlus size={16} /> {t.dashboard.quickBook}</Button>
      {open && <QuickBookModal onClose={() => setOpen(false)} />}
    </>
  );
}

function QuickBookModal({ onClose }: { onClose: () => void }) {
  const { clinic, membership } = useClinic();
  const { t, locale } = useLocale();
  const supabase = createClient();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [patientId, setPatientId] = useState("");
  const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [time, setTime] = useState("10:00");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [quickName, setQuickName] = useState("");
  const [quickPhone, setQuickPhone] = useState("");
  const [existingAppts, setExistingAppts] = useState<Appointment[]>([]);

  useEffect(() => {
    if (!clinic) return;
    supabase.from("patients").select("*").eq("clinic_id", clinic.id).eq("is_active", true).order("full_name")
      .then(({ data }) => setPatients((data ?? []) as Patient[]));
    supabase.from("appointments").select("*").eq("clinic_id", clinic.id)
      .then(({ data }) => setExistingAppts((data ?? []) as Appointment[]));
  }, [clinic, supabase]);

  const selected = patients.find((p) => p.id === patientId);

  const ensurePatient = async () => {
    if (patientId) return patientId;
    if (!clinic || !quickName.trim()) {
      toast.error(t.booking.pickPatient);
      return null;
    }
    const { data: fileRes } = await supabase.rpc("generate_file_number", { p_clinic_id: clinic.id });
    const file = (fileRes as string) ?? String(patients.length + 1).padStart(4, "0");
    const { data } = await supabase.from("patients").insert({
      clinic_id: clinic.id,
      file_number: file,
      full_name: quickName.trim(),
      phone: quickPhone.trim() || null,
      email: null,
      date_of_birth: null,
      gender: null,
      address: null,
      medical_notes: null,
      allergies: null,
      is_active: true,
      created_at: new Date().toISOString(),
    }).select("*").single();
    if (!data) { toast.error("Failed"); return null; }
    setPatients((p) => [...p, data as Patient]);
    setPatientId((data as Patient).id);
    return (data as Patient).id;
  };

  const book = async () => {
    if (!clinic) return;
    setSaving(true);
    const pid = await ensurePatient();
    if (!pid) { setSaving(false); return; }
    const doctorId = membership?.user_id ?? null;
    if (
      hasAppointmentSlotConflict(existingAppts, {
        doctor_id: doctorId,
        appointment_date: date,
        start_time: `${time}:00`,
      })
    ) {
      toast.error(locale === "ar" ? "هذا الموعد محجوز مسبقاً" : "This appointment slot is already booked");
      setSaving(false);
      return;
    }
    await supabase.from("appointments").insert({
      clinic_id: clinic.id,
      patient_id: pid,
      doctor_id: doctorId,
      appointment_date: date,
      start_time: `${time}:00`,
      end_time: null,
      status: "scheduled",
      notes: notes || null,
    });
    appendAuditLog({
      organization_id: clinic.id,
      actor_id: doctorId,
      actor_label: "clinic",
      action: "appointment.create",
      resource_type: "appointment",
      resource_id: null,
      summary_ar: "حجز سريع",
      summary_en: "Quick book",
    });
    setSaving(false);
    toast.success(t.booking.success);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-3xl border-2 border-[color:var(--line-strong)] bg-[var(--surface)] p-6 shadow-2xl">
        <button type="button" onClick={onClose} className="absolute end-4 top-4 text-muted-brand hover:text-heading"><X size={20} /></button>
        <h2 className="font-display text-lg font-black text-heading">{t.booking.title}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {[1, 2, 3].map((s) => {
            const state = s === step ? "ui-step-active" : s < step ? "ui-step-done" : "ui-step-idle";
            return (
              <span key={s} className={`ui-step ${state}`}>
                {s === 1 ? t.booking.stepPatient : s === 2 ? t.booking.stepSlot : t.booking.stepConfirm}
              </span>
            );
          })}
        </div>

        {step === 1 && (
          <div className="mt-5 space-y-3">
            <p className="text-sm text-slate-500">{t.booking.pickPatient}</p>
            <select value={patientId} onChange={(e) => setPatientId(e.target.value)} className="w-full rounded-xl border px-3 py-2.5 text-sm">
              <option value="">—</option>
              {patients.map((p) => <option key={p.id} value={p.id}>{p.full_name} (#{p.file_number})</option>)}
            </select>
            <div className="rounded-2xl border border-dashed border-slate-200 p-3 dark:border-slate-700">
              <p className="mb-2 text-xs font-bold text-slate-500">Quick register</p>
              <input placeholder="Name" value={quickName} onChange={(e) => setQuickName(e.target.value)} className="mb-2 w-full rounded-xl border px-3 py-2 text-sm" />
              <input placeholder="Phone" value={quickPhone} onChange={(e) => setQuickPhone(e.target.value)} dir="ltr" className="w-full rounded-xl border px-3 py-2 text-sm" />
            </div>
            <Button className="w-full" onClick={() => setStep(2)} disabled={!patientId && !quickName.trim()}>{t.next}</Button>
          </div>
        )}

        {step === 2 && (
          <div className="mt-5 space-y-3">
            <p className="text-sm text-slate-500">{t.booking.pickSlot}</p>
            <input type="date" dir="ltr" value={date} onChange={(e) => setDate(e.target.value)} className="w-full rounded-xl border px-3 py-2.5 text-sm" />
            <div className="grid grid-cols-3 gap-2">
              {SLOTS.map((s) => (
                <button key={s} type="button" onClick={() => setTime(s)}
                  className={`rounded-xl border px-2 py-2 text-sm font-bold ${time === s ? "border-cyan-500 bg-cyan-50 text-cyan-700" : "border-slate-200"}`}>
                  {s}
                </button>
              ))}
            </div>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} placeholder="Notes" className="w-full rounded-xl border px-3 py-2 text-sm" />
            <div className="flex gap-2">
              <Button variant="ghost" onClick={() => setStep(1)}>{t.previous}</Button>
              <Button className="flex-1" onClick={() => setStep(3)}>{t.next}</Button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="mt-5 space-y-3 text-sm">
            <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
              <p><span className="text-slate-500">Patient:</span> <strong>{selected?.full_name || quickName}</strong></p>
              <p className="mt-1" dir="ltr"><span className="text-slate-500">When:</span> <strong>{date} {time}</strong></p>
              {notes && <p className="mt-1"><span className="text-slate-500">Notes:</span> {notes}</p>}
            </div>
            <div className="flex gap-2">
              <Button variant="ghost" onClick={() => setStep(2)}>{t.previous}</Button>
              <Button className="flex-1" loading={saving} onClick={book}>{t.booking.confirmBook}</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
