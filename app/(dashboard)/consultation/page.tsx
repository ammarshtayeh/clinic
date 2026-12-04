"use client";

import { useEffect, useMemo, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useClinic } from "@/lib/hooks/use-clinic";
import { useLocale } from "@/lib/i18n/locale";
import { PageHeader, Card } from "@/components/ui/card";
import { Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "@/lib/toast-store";
import type { Patient } from "@/lib/types/database";

interface ConsultDraft {
  complaint: string;
  history: string;
  exam: string;
  vitals: string;
  diagnosis: string;
  plan: string;
  follow_up: string;
  notes: string;
  rx: Array<{ drug: string; dose: string; frequency: string; duration: string }>;
  status: "draft" | "final";
}

function emptyDraft(): ConsultDraft {
  return {
    complaint: "", history: "", exam: "", vitals: "", diagnosis: "", plan: "",
    follow_up: "", notes: "", rx: [{ drug: "", dose: "", frequency: "", duration: "" }], status: "draft",
  };
}

function ConsultationContent() {
  const { clinic, membership } = useClinic();
  const { t } = useLocale();
  const searchParams = useSearchParams();
  const supabase = createClient();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [patientId, setPatientId] = useState(searchParams.get("patient") ?? "");
  const [draft, setDraft] = useState<ConsultDraft>(emptyDraft());
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!clinic) return;
    supabase.from("patients").select("*").eq("clinic_id", clinic.id).eq("is_active", true).order("full_name")
      .then(({ data }) => setPatients((data ?? []) as Patient[]));
  }, [clinic, supabase]);

  useEffect(() => {
    if (!clinic || !patientId) { setDraft(emptyDraft()); return; }
    supabase.from("consultations").select("*").eq("clinic_id", clinic.id).eq("patient_id", patientId)
      .order("created_at", { ascending: false }).limit(1).maybeSingle()
      .then(({ data }) => {
        if (data?.data) setDraft({ ...emptyDraft(), ...(data.data as ConsultDraft), status: (data.status as "draft" | "final") ?? "draft" });
        else setDraft(emptyDraft());
      });
  }, [clinic, patientId, supabase]);

  const patient = useMemo(() => patients.find((p) => p.id === patientId), [patients, patientId]);

  const setField = <K extends keyof ConsultDraft>(k: K, v: ConsultDraft[K]) => setDraft((d) => ({ ...d, [k]: v }));

  const save = async (finalize: boolean) => {
    if (!clinic || !patientId) { toast.error(t.consult.selectPatient); return; }
    setSaving(true);
    const now = new Date().toISOString();
    const payload = { ...draft, status: finalize ? "final" : "draft" };
    await supabase.from("consultations").insert({
      clinic_id: clinic.id,
      patient_id: patientId,
      doctor_id: membership?.user_id ?? null,
      status: payload.status,
      data: payload,
      created_at: now,
      updated_at: now,
    });
    if (finalize && draft.rx.some((r) => r.drug.trim())) {
      await supabase.from("prescriptions").insert({
        clinic_id: clinic.id,
        patient_id: patientId,
        doctor_id: membership?.user_id ?? null,
        diagnosis: draft.diagnosis || null,
        notes: draft.notes || null,
        items: draft.rx.filter((r) => r.drug.trim()),
        issued_at: now,
      });
    }
    setSaving(false);
    toast.success(finalize ? t.consult.finalize : t.consult.draft);
    setDraft(payload as ConsultDraft);
  };

  return (
    <div>
      <PageHeader title={t.consult.title} description={patient ? `${patient.full_name} #${patient.file_number}` : t.consult.selectPatient} />
      <Card className="mb-4 !p-4">
        <Select
          label={t.consult.selectPatient}
          value={patientId}
          onChange={(e) => setPatientId(e.target.value)}
          options={[
            { value: "", label: "—" },
            ...patients.map((p) => ({ value: p.id, label: `${p.full_name} (#${p.file_number})` })),
          ]}
        />
      </Card>

      {!patientId ? (
        <Card className="py-16 text-center text-slate-400">{t.consult.selectPatient}</Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
          <div className="space-y-4">
            {([
              ["complaint", t.consult.complaint],
              ["history", t.consult.history],
              ["exam", t.consult.exam],
              ["vitals", t.consult.vitals],
              ["diagnosis", t.consult.diagnosis],
              ["plan", t.consult.plan],
              ["notes", t.consult.notes],
            ] as const).map(([key, label]) => (
              <label key={key} className="block text-sm">
                <span className="mb-1 block font-semibold text-slate-600 dark:text-slate-300">{label}</span>
                <textarea
                  value={draft[key]}
                  onChange={(e) => setField(key, e.target.value)}
                  rows={key === "notes" || key === "exam" ? 3 : 2}
                  className="w-full rounded-2xl border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
                />
              </label>
            ))}
            <label className="block text-sm">
              <span className="mb-1 block font-semibold text-slate-600">{t.consult.followUp}</span>
              <input type="date" dir="ltr" value={draft.follow_up} onChange={(e) => setField("follow_up", e.target.value)} className="w-full rounded-2xl border px-3 py-2" />
            </label>

            <Card>
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-black">{t.nav.prescriptions}</h3>
                <Button size="sm" variant="ghost" onClick={() => setField("rx", [...draft.rx, { drug: "", dose: "", frequency: "", duration: "" }])}>{t.add}</Button>
              </div>
              <div className="space-y-2">
                {draft.rx.map((row, i) => (
                  <div key={i} className="grid gap-2 sm:grid-cols-4">
                    {(["drug", "dose", "frequency", "duration"] as const).map((f) => (
                      <input
                        key={f}
                        placeholder={f}
                        value={row[f]}
                        onChange={(e) => {
                          const next = [...draft.rx];
                          next[i] = { ...next[i], [f]: e.target.value };
                          setField("rx", next);
                        }}
                        className="rounded-xl border px-2 py-2 text-sm"
                      />
                    ))}
                  </div>
                ))}
              </div>
            </Card>

            <div className="sticky bottom-4 flex gap-3 rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-lg backdrop-blur dark:border-slate-700 dark:bg-slate-900/95">
              <Button variant="ghost" loading={saving} onClick={() => save(false)}>{t.consult.draft}</Button>
              <Button className="flex-1" loading={saving} onClick={() => save(true)}>{t.consult.finalize}</Button>
            </div>
          </div>

          {patient && (
          <Card className="h-fit !p-4">
            <h3 className="mb-2 text-sm font-black">{patient.full_name}</h3>
            <p className="text-xs text-slate-500">#{patient.file_number}</p>
            <p className="mt-2 text-xs" dir="ltr">{patient.phone}</p>
            {patient.allergies && <p className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">⚠ {patient.allergies}</p>}
            {patient.medical_notes && <p className="mt-2 text-xs text-slate-600">{patient.medical_notes}</p>}
          </Card>
          )}
        </div>
      )}
    </div>
  );
}

export default function ConsultationPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-400">…</div>}>
      <ConsultationContent />
    </Suspense>
  );
}
