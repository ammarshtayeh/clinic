"use client";

import { useEffect, useMemo, useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useClinic } from "@/lib/hooks/use-clinic";
import { isDentalSpecialty } from "@/lib/specialties/registry";
import { PageHeader, Card } from "@/components/ui/card";
import { Select } from "@/components/ui/input";
import { DentalChart } from "@/components/dental/dental-chart";
import { ExamTemplates } from "@/components/clinical/exam-templates";
import { Button } from "@/components/ui/button";
import type { Patient, ToothRecord } from "@/lib/types/database";
import {
  ODONTOGRAM_PAYLOAD_VERSION,
  statusPayloadToToothRecords,
  type OdontogramChartPayload,
} from "@/lib/dental/odontogram-bridge";
import { ExternalLink, FileSignature, Smile, User } from "lucide-react";
import { useLocale } from "@/lib/i18n/locale";
import { toast } from "@/lib/toast-store";
import { uid } from "@/lib/mock/seed";

function DentalChartPageContent() {
  const { t, locale } = useLocale();
  const { clinic, membership, loading: clinicLoading } = useClinic();
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState(searchParams.get("patient") ?? "");
  const [records, setRecords] = useState<ToothRecord[]>([]);
  const [savedChart, setSavedChart] = useState<OdontogramChartPayload | null>(null);
  const [chartRecordId, setChartRecordId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const dentalOnly = isDentalSpecialty(clinic?.specialty);

  const selectedPatientData = useMemo(
    () => patients.find((p) => p.id === selectedPatient),
    [patients, selectedPatient],
  );

  useEffect(() => {
    if (clinicLoading || !clinic) return;
    if (!isDentalSpecialty(clinic.specialty)) {
      const q = selectedPatient ? `?patient=${selectedPatient}` : "";
      router.replace(`/clinical-chart${q}`);
    }
  }, [clinic, clinicLoading, router, selectedPatient]);

  useEffect(() => {
    if (clinicLoading || !clinic || !isDentalSpecialty(clinic.specialty)) return;
    supabase
      .from("patients")
      .select("id, full_name, file_number, phone, date_of_birth, gender")
      .eq("clinic_id", clinic.id)
      .eq("is_active", true)
      .order("full_name")
      .then(({ data }) => setPatients((data ?? []) as Patient[]));
  }, [clinic, clinicLoading, supabase]);

  useEffect(() => {
    if (!selectedPatient || !clinic) {
      setRecords([]);
      setSavedChart(null);
      setChartRecordId(null);
      return;
    }
    setLoading(true);
    Promise.all([
      supabase.from("tooth_records").select("*").eq("patient_id", selectedPatient).eq("clinic_id", clinic.id),
      supabase
        .from("clinical_records")
        .select("*")
        .eq("patient_id", selectedPatient)
        .eq("clinic_id", clinic.id)
        .eq("kind", "odontogram")
        .order("updated_at", { ascending: false })
        .limit(1),
    ]).then(([recordsRes, chartRes]) => {
      setRecords((recordsRes.data ?? []) as ToothRecord[]);
      const row = (chartRes.data ?? [])[0] as { id: string; data: OdontogramChartPayload } | undefined;
      if (row?.data) {
        setSavedChart(row.data);
        setChartRecordId(row.id);
      } else {
        setSavedChart(null);
        setChartRecordId(null);
      }
      setLoading(false);
    });
  }, [selectedPatient, clinic, supabase]);

  const handleSaveChart = async (payload: OdontogramChartPayload) => {
    if (!clinic || !selectedPatient) return;
    const now = new Date().toISOString();
    const normalized: OdontogramChartPayload = {
      ...payload,
      version: payload.version ?? ODONTOGRAM_PAYLOAD_VERSION,
    };

    if (chartRecordId) {
      const { error } = await supabase
        .from("clinical_records")
        .update({ data: normalized, updated_at: now, notes: "react-advanced-odontogram" })
        .eq("id", chartRecordId);
      if (error) throw error;
    } else {
      const { data, error } = await supabase
        .from("clinical_records")
        .insert({
          clinic_id: clinic.id,
          patient_id: selectedPatient,
          doctor_id: membership?.user_id ?? null,
          kind: "odontogram",
          exam_date: now.slice(0, 10),
          data: normalized,
          notes: "react-advanced-odontogram",
          created_at: now,
          updated_at: now,
        })
        .select("id")
        .single();
      if (error) throw error;
      setChartRecordId((data as { id: string } | null)?.id ?? null);
    }

    // Keep tooth_records in sync (Open Dental / Dentrix chart ↔ clinical ledger parity)
    await supabase
      .from("tooth_records")
      .delete()
      .eq("clinic_id", clinic.id)
      .eq("patient_id", selectedPatient);

    const toothRows = statusPayloadToToothRecords(normalized, {
      clinicId: clinic.id,
      patientId: selectedPatient,
    }).map((row) => ({ ...row, id: uid("tooth") }));

    if (toothRows.length > 0) {
      const { error: toothErr } = await supabase.from("tooth_records").insert(toothRows);
      if (toothErr) throw toothErr;
    }

    setRecords(toothRows as typeof records);
    setSavedChart(normalized);
  };

  if (clinicLoading || !clinic || !dentalOnly) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-cyan-200 border-t-cyan-600" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={t.dental.title}
        description={t.dental.description}
        badge={
          <span className="rounded-full bg-cyan-100 px-3 py-1 text-xs font-black text-cyan-700">
            {t.dental.fdiBadge}
          </span>
        }
        action={
          <div className="flex flex-wrap gap-2">
            {selectedPatient && (
              <>
                <Link href={`/prescriptions?patient=${selectedPatient}`}>
                  <Button variant="ghost" size="sm">{locale === "ar" ? "وصفة" : "Rx"}</Button>
                </Link>
                <Link href={`/treatments/new?patient=${selectedPatient}`}>
                  <Button variant="ghost" size="sm">{locale === "ar" ? "علاج" : "Tx"}</Button>
                </Link>
                <Link href={`/invoices/new?patient=${selectedPatient}`}>
                  <Button variant="ghost" size="sm">{locale === "ar" ? "فاتورة" : "Bill"}</Button>
                </Link>
              </>
            )}
            <Link href={`/consent-forms${selectedPatient ? `?patient=${selectedPatient}` : ""}`}>
              <Button variant="ghost" size="sm">
                <FileSignature size={16} /> {t.clinical.consentLink}
              </Button>
            </Link>
          </div>
        }
      />

      <div className="mb-6 grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto]">
        <Card className="!p-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
            <div className="flex-1">
              <Select
                label={t.dental.selectPatient}
                value={selectedPatient}
                onChange={(e) => setSelectedPatient(e.target.value)}
                options={[
                  { value: "", label: t.dental.pickPatient },
                  ...patients.map((p) => ({ value: p.id, label: `${p.full_name} — #${p.file_number}` })),
                ]}
              />
            </div>
            {selectedPatientData && (
              <Link href={`/patients/${selectedPatientData.id}`}>
                <Button variant="ghost" size="sm">
                  <ExternalLink size={14} className="ml-1 inline" />
                  {t.dental.patientFile}
                </Button>
              </Link>
            )}
          </div>
        </Card>

        {selectedPatientData && (
          <Card className="!p-4 lg:min-w-[260px]" dark>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-500/20 text-cyan-300">
                <User size={22} />
              </div>
              <div>
                <p className="font-black text-white">{selectedPatientData.full_name}</p>
                <p className="text-xs text-slate-400">#{selectedPatientData.file_number}</p>
              </div>
            </div>
          </Card>
        )}
      </div>

      {!selectedPatient ? (
        <Card>
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-cyan-100 to-cyan-50 shadow-inner">
              <Smile size={44} className="text-cyan-600" />
            </div>
            <h3 className="text-xl font-black text-slate-800">{t.dental.startExam}</h3>
            <p className="mt-2 max-w-md text-sm text-slate-500">
              {t.dental.pickPatientHint}
            </p>
          </div>
        </Card>
      ) : loading ? (
        <Card>
          <div className="flex flex-col items-center justify-center py-24">
            <div className="mb-4 h-10 w-10 animate-spin rounded-full border-4 border-cyan-200 border-t-cyan-600" />
            <p className="text-sm font-medium text-slate-500">{t.dental.loadingChart}</p>
          </div>
        </Card>
      ) : (
        <>
        <ExamTemplates
          specialty="dental"
          onApply={(partial) => {
            const bits = [partial.diagnosis, partial.plan].filter(Boolean).join(" — ");
            if (bits) toast.success(locale === "ar" ? `قالب: ${bits}` : `Template: ${bits}`);
          }}
        />
        <DentalChart
          patientId={selectedPatient}
          patientName={selectedPatientData?.full_name}
          records={records}
          savedChart={savedChart}
          onSaveChart={async (payload) => {
            try {
              await handleSaveChart(payload);
            } catch (e) {
              console.error(e);
              toast.error(locale === "ar" ? "فشل حفظ المخطط" : "Failed to save chart");
              throw e;
            }
          }}
        />
        </>
      )}
    </div>
  );
}

export default function DentalChartPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-cyan-200 border-t-cyan-600" />
      </div>
    }>
      <DentalChartPageContent />
    </Suspense>
  );
}
