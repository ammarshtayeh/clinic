"use client";

import { useEffect, useMemo, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useClinic } from "@/lib/hooks/use-clinic";
import { getSpecialty, isDentalSpecialty, type SpecialtyCode } from "@/lib/specialties/registry";
import { kindForSpecialty, type ClinicalRecord } from "@/lib/clinical/types";
import { PageHeader, Card } from "@/components/ui/card";
import { Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { Patient } from "@/lib/types/database";
import { toast } from "@/lib/toast-store";
import { ExternalLink, FileSignature, User } from "lucide-react";
import { SpecialtyClinicalPanel } from "@/components/clinical/specialty-panel";
import { useLocale } from "@/lib/i18n/locale";

function ClinicalChartContent() {
  const { t, locale } = useLocale();
  const { clinic, membership, loading: clinicLoading } = useClinic();
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();

  const specialty = (clinic?.specialty ?? "dental") as SpecialtyCode;
  const spec = getSpecialty(specialty);
  const kind = kindForSpecialty(specialty);

  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState(searchParams.get("patient") ?? "");
  const [latest, setLatest] = useState<ClinicalRecord | null>(null);
  const [history, setHistory] = useState<ClinicalRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!clinicLoading && isDentalSpecialty(specialty)) {
      router.replace(`/dental-chart${selectedPatient ? `?patient=${selectedPatient}` : ""}`);
    }
  }, [clinicLoading, specialty, router, selectedPatient]);

  useEffect(() => {
    if (clinicLoading || !clinic || isDentalSpecialty(specialty)) return;
    supabase
      .from("patients")
      .select("id, full_name, file_number, phone, date_of_birth, gender")
      .eq("clinic_id", clinic.id)
      .eq("is_active", true)
      .order("full_name")
      .then(({ data }) => setPatients((data ?? []) as Patient[]));
  }, [clinic, clinicLoading, specialty, supabase]);

  const loadRecords = async (patientId: string) => {
    if (!clinic || !kind) return;
    setLoading(true);
    const { data } = await supabase
      .from("clinical_records")
      .select("*")
      .eq("clinic_id", clinic.id)
      .eq("patient_id", patientId)
      .eq("kind", kind)
      .order("exam_date", { ascending: false });
    const rows = (data ?? []) as ClinicalRecord[];
    setHistory(rows);
    setLatest(rows[0] ?? null);
    setLoading(false);
  };

  useEffect(() => {
    if (!selectedPatient || !clinic || !kind) {
      setLatest(null);
      setHistory([]);
      return;
    }
    loadRecords(selectedPatient);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPatient, clinic?.id, kind]);

  const selectedPatientData = useMemo(
    () => patients.find((p) => p.id === selectedPatient),
    [patients, selectedPatient],
  );

  const saveExam = async (examData: Record<string, unknown>, notes?: string) => {
    if (!clinic || !selectedPatient || !kind) return;
    setSaving(true);
    const now = new Date().toISOString();
    const { error } = await supabase.from("clinical_records").insert({
      clinic_id: clinic.id,
      patient_id: selectedPatient,
      doctor_id: membership?.user_id ?? null,
      kind,
      exam_date: now.slice(0, 10),
      data: examData,
      notes: notes ?? null,
      created_at: now,
      updated_at: now,
    });
    setSaving(false);
    if (error) {
      toast.error(t.clinical.saveFail);
      return;
    }
    toast.success(t.clinical.saveOk);
    await loadRecords(selectedPatient);
  };

  if (clinicLoading || isDentalSpecialty(specialty)) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div
          className="h-10 w-10 animate-spin rounded-full border-4 border-t-transparent"
          style={{ borderColor: `${spec.theme.accent}33`, borderTopColor: spec.theme.accent }}
        />
      </div>
    );
  }

  const specialtyLabel = locale === "ar" ? spec.label_ar : spec.label_en;

  return (
    <div>
      <PageHeader
        title={spec.chartLabel}
        description={spec.chartDescription}
        badge={
          <span
            className="rounded-full px-3 py-1 text-xs font-black"
            style={{ background: spec.theme.badgeBg, color: spec.theme.badgeText }}
          >
            {specialtyLabel}
          </span>
        }
        action={
          <Link href={`/consent-forms${selectedPatient ? `?patient=${selectedPatient}` : ""}`}>
            <Button variant="ghost" size="sm">
              <FileSignature size={16} /> {t.clinical.consentLink}
            </Button>
          </Link>
        }
      />

      <div className="mb-6 grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto]">
        <Card className="!p-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
            <div className="flex-1">
              <Select
                label={t.clinical.selectPatient}
                value={selectedPatient}
                onChange={(e) => setSelectedPatient(e.target.value)}
                options={[
                  { value: "", label: t.clinical.pickPlaceholder },
                  ...patients.map((p) => ({ value: p.id, label: `${p.full_name} (#${p.file_number})` })),
                ]}
              />
            </div>
            {selectedPatientData && (
              <div className="flex items-center gap-2 rounded-2xl bg-slate-50 px-4 py-2 text-sm text-slate-600">
                <User size={16} style={{ color: spec.theme.accent }} />
                <span dir="ltr">{selectedPatientData.phone ?? "—"}</span>
                <Link href={`/patients/${selectedPatient}`} className="font-bold" style={{ color: spec.theme.accent }}>
                  <ExternalLink size={14} />
                </Link>
              </div>
            )}
          </div>
        </Card>
      </div>

      {!selectedPatient ? (
        <Card className="py-16 text-center text-slate-500">{t.clinical.pickPatient}</Card>
      ) : loading ? (
        <div className="flex min-h-[30vh] items-center justify-center">
          <div
            className="h-10 w-10 animate-spin rounded-full border-4 border-t-transparent"
            style={{ borderColor: `${spec.theme.accent}33`, borderTopColor: spec.theme.accent }}
          />
        </div>
      ) : (
        <>
          <div className="clinical-print-area">
            <SpecialtyClinicalPanel
              specialty={specialty}
              accent={spec.theme.accent}
              initial={(latest?.data ?? {}) as Record<string, unknown>}
              saving={saving}
              onSave={saveExam}
            />
          </div>

          {history.length > 1 && (
            <Card className="mt-6 !p-4">
              <h3 className="mb-3 text-sm font-black text-slate-800">{t.clinical.history} ({history.length})</h3>
              <ul className="space-y-2 text-sm text-slate-600">
                {history.map((h) => (
                  <li key={h.id} className="flex justify-between rounded-xl bg-slate-50 px-3 py-2">
                    <span>{h.exam_date}</span>
                    <span className="text-xs text-slate-400">{h.notes || "—"}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </>
      )}
    </div>
  );
}

function ClinicalChartFallback() {
  const { t } = useLocale();
  return <div className="p-8 text-center text-slate-400">{t.loading}</div>;
}

export default function ClinicalChartPage() {
  return (
    <Suspense fallback={<ClinicalChartFallback />}>
      <ClinicalChartContent />
    </Suspense>
  );
}
