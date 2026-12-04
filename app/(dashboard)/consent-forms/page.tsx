"use client";

import { useEffect, useMemo, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useClinic } from "@/lib/hooks/use-clinic";
import { getSpecialty, type SpecialtyCode } from "@/lib/specialties/registry";
import { consentKindForSpecialty, emptySimpleConsent, type SpecialtyFormKind } from "@/lib/consent/specialty-forms";
import { emptyAestheticConsent } from "@/lib/consent/aesthetic-form";
import { AestheticConsentForm } from "@/components/consent/aesthetic-consent-form";
import { SimpleConsentForm } from "@/components/consent/simple-consent-form";
import { PageHeader, Card } from "@/components/ui/card";
import { Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { Patient } from "@/lib/types/database";
import { toast } from "@/lib/toast-store";
import { FileSignature, Plus } from "lucide-react";
import { useLocale } from "@/lib/i18n/locale";

interface ConsentFormRow {
  id: string;
  clinic_id: string;
  patient_id: string | null;
  form_kind: SpecialtyFormKind;
  title: string;
  data: Record<string, unknown>;
  signed_at: string | null;
  created_at: string;
}

function ConsentFormsContent() {
  const { t, locale } = useLocale();
  const { clinic, membership, profile, loading: clinicLoading } = useClinic();
  const searchParams = useSearchParams();
  const supabase = createClient();
  const specialty = (clinic?.specialty ?? "dental") as SpecialtyCode;
  const spec = getSpecialty(specialty);
  const formKind = consentKindForSpecialty(specialty);

  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState(searchParams.get("patient") ?? "");
  const [forms, setForms] = useState<ConsentFormRow[]>([]);
  const [mode, setMode] = useState<"list" | "new">("list");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (clinicLoading || !clinic) return;
    supabase
      .from("patients")
      .select("*")
      .eq("clinic_id", clinic.id)
      .eq("is_active", true)
      .order("full_name")
      .then(({ data }) => setPatients((data ?? []) as Patient[]));
  }, [clinic, clinicLoading, supabase]);

  const loadForms = async () => {
    if (!clinic) return;
    setLoading(true);
    let q = supabase
      .from("consent_forms")
      .select("*")
      .eq("clinic_id", clinic.id)
      .eq("form_kind", formKind)
      .order("created_at", { ascending: false });
    if (selectedPatient) q = q.eq("patient_id", selectedPatient);
    const { data } = await q;
    setForms((data ?? []) as ConsentFormRow[]);
    setLoading(false);
  };

  useEffect(() => {
    if (!clinic) return;
    loadForms();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clinic?.id, selectedPatient, formKind]);

  const patient = useMemo(
    () => patients.find((p) => p.id === selectedPatient),
    [patients, selectedPatient],
  );

  const aestheticInitial = useMemo(() => {
    const base = emptyAestheticConsent(clinic?.name ?? "", profile?.full_name ?? "");
    if (!patient) return base;
    return {
      ...base,
      full_name: patient.full_name,
      phone: patient.phone ?? "",
      date_of_birth: patient.date_of_birth ?? "",
    };
  }, [clinic?.name, profile?.full_name, patient]);

  const simpleInitial = useMemo(() => {
    const base = emptySimpleConsent(clinic?.name ?? "", profile?.full_name ?? "");
    if (!patient) return base;
    return {
      ...base,
      full_name: patient.full_name,
      phone: patient.phone ?? "",
      date_of_birth: patient.date_of_birth ?? "",
    };
  }, [clinic?.name, profile?.full_name, patient]);

  const specialtyLabel = locale === "ar" ? spec.label_ar : spec.label_en;

  const consentKindTitle =
    formKind === "aesthetic"
      ? t.consent.aestheticKind
      : formKind === "dental"
        ? t.consent.dentalKind
        : formKind === "ophthalmology"
          ? t.consent.eyeKind
          : formKind === "ent"
            ? t.consent.entKind
            : t.consent.medicalKind;

  const saveForm = async (data: Record<string, unknown>) => {
    if (!clinic) return;
    setSaving(true);
    const now = new Date().toISOString();
    const title = consentKindTitle;

    const { error } = await supabase.from("consent_forms").insert({
      clinic_id: clinic.id,
      patient_id: selectedPatient || null,
      doctor_id: membership?.user_id ?? null,
      form_kind: formKind,
      title,
      data,
      signed_at: data.consent_acknowledged ? now : null,
      created_at: now,
    });
    setSaving(false);
    if (error) {
      toast.error(t.consent.saveFail);
      return;
    }
    toast.success(t.consent.saveOk);
    setMode("list");
    await loadForms();
  };

  if (clinicLoading) {
    return <div className="p-8 text-center text-slate-400">{t.loading}</div>;
  }

  if (mode === "new") {
    return (
      <div>
        <PageHeader
          title={t.consent.newTitle}
          description={specialtyLabel}
          action={
            <Button variant="ghost" size="sm" onClick={() => setMode("list")}>
              {t.consent.backList}
            </Button>
          }
        />
        {(formKind === "aesthetic") ? (
          <AestheticConsentForm
            initial={aestheticInitial}
            saving={saving}
            onSave={async (d) => saveForm(d as unknown as Record<string, unknown>)}
          />
        ) : (
          <SimpleConsentForm
            kind={formKind}
            initial={simpleInitial}
            accent={spec.theme.accent}
            saving={saving}
            onSave={async (d) => saveForm(d as unknown as Record<string, unknown>)}
          />
        )}
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={t.consent.title}
        description={`${t.consent.title} — ${specialtyLabel}`}
        badge={
          <span
            className="rounded-full px-3 py-1 text-xs font-black"
            style={{ background: spec.theme.badgeBg, color: spec.theme.badgeText }}
          >
            {formKind}
          </span>
        }
        action={
          <Button onClick={() => setMode("new")} style={{ background: spec.theme.accent }}>
            <Plus size={16} /> {t.consent.new}
          </Button>
        }
      />

      <Card className="mb-4 !p-4">
        <div className="max-w-md">
          <Select
            label={t.consent.filterPatient}
            value={selectedPatient}
            onChange={(e) => setSelectedPatient(e.target.value)}
            options={[
              { value: "", label: t.consent.allPatients },
              ...patients.map((p) => ({ value: p.id, label: `${p.full_name} (#${p.file_number})` })),
            ]}
          />
        </div>
      </Card>

      {loading ? (
        <Card className="py-12 text-center text-slate-400">{t.loading}</Card>
      ) : forms.length === 0 ? (
        <Card className="py-16 text-center">
          <FileSignature size={40} className="mx-auto mb-3 text-slate-300" />
          <p className="font-bold text-slate-700">{t.consent.empty}</p>
          <p className="mt-1 text-sm text-slate-500">{t.consent.create}</p>
          <Button className="mt-4" onClick={() => setMode("new")} style={{ background: spec.theme.accent }}>
            {t.consent.new}
          </Button>
        </Card>
      ) : (
        <Card className="!p-0 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-slate-50">
                <th className="px-4 py-3 text-start font-bold text-slate-600">{t.consent.colTitle}</th>
                <th className="px-4 py-3 text-start font-bold text-slate-600">{t.consent.colPatient}</th>
                <th className="px-4 py-3 text-start font-bold text-slate-600">{t.consent.colDate}</th>
                <th className="px-4 py-3 text-start font-bold text-slate-600">{t.consent.colStatus}</th>
              </tr>
            </thead>
            <tbody>
              {forms.map((f) => {
                const pname =
                  patients.find((p) => p.id === f.patient_id)?.full_name ??
                  (f.data?.full_name as string) ??
                  "—";
                return (
                  <tr key={f.id} className="border-b border-slate-50">
                    <td className="px-4 py-3 font-bold">{f.title}</td>
                    <td className="px-4 py-3">{pname}</td>
                    <td className="px-4 py-3" dir="ltr">
                      {f.created_at?.slice(0, 10)}
                    </td>
                    <td className="px-4 py-3">
                      {f.signed_at ? (
                        <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700">
                          {t.consent.signed}
                        </span>
                      ) : (
                        <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-700">
                          {t.consent.draft}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}

function ConsentFormsFallback() {
  const { t } = useLocale();
  return <div className="p-8 text-center text-slate-400">{t.loading}</div>;
}

export default function ConsentFormsPage() {
  return (
    <Suspense fallback={<ConsentFormsFallback />}>
      <ConsentFormsContent />
    </Suspense>
  );
}
