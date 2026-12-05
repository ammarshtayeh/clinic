"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useClinic } from "@/lib/hooks/use-clinic";
import { PageHeader, Card } from "@/components/ui/card";
import { Input, Textarea, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { Patient, Procedure } from "@/lib/types/database";
import { useLocale } from "@/lib/i18n/locale";
import { toast } from "@/lib/toast-store";

function NewTreatmentForm() {
  const { clinic } = useClinic();
  const { t, locale } = useLocale();
  const ar = locale === "ar";
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [procedures, setProcedures] = useState<Procedure[]>([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    patient_id: searchParams.get("patient") ?? "",
    procedure_id: "",
    tooth_number: "",
    treatment_date: new Date().toISOString().slice(0, 10),
    cost: "",
    notes: "",
    status: "planned",
  });

  useEffect(() => {
    if (!clinic) return;
    Promise.all([
      supabase.from("patients").select("id, full_name, file_number").eq("clinic_id", clinic.id).eq("is_active", true),
      supabase.from("procedures").select("*").eq("clinic_id", clinic.id).eq("is_active", true),
    ]).then(([p, pr]) => {
      setPatients((p.data ?? []) as Patient[]);
      setProcedures((pr.data ?? []) as Procedure[]);
    });
  }, [clinic, supabase]);

  const handleProcedureChange = (id: string) => {
    const proc = procedures.find((p) => p.id === id);
    setForm((f) => ({ ...f, procedure_id: id, cost: proc ? String(proc.price) : f.cost }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clinic) return;
    if (!form.patient_id) {
      toast.error(ar ? "اختر المريض" : "Select a patient");
      return;
    }
    setLoading(true);

    const { error } = await supabase.from("treatments").insert({
      clinic_id: clinic.id,
      patient_id: form.patient_id,
      procedure_id: form.procedure_id || null,
      tooth_number: form.tooth_number ? parseInt(form.tooth_number, 10) : null,
      treatment_date: form.treatment_date,
      cost: parseFloat(form.cost) || 0,
      notes: form.notes || null,
      status: form.status as "planned",
    });

    if (error) {
      toast.error(error.message);
      setLoading(false);
      return;
    }

    toast.success(ar ? "تم حفظ العلاج" : "Treatment saved");
    router.push("/treatments");
  };

  return (
    <div>
      <PageHeader title={t.treatments.new} />
      <Card>
        <form onSubmit={handleSubmit} className="mx-auto max-w-2xl space-y-4">
          <Select
            label={ar ? "المريض *" : "Patient *"}
            value={form.patient_id}
            onChange={(e) => setForm((f) => ({ ...f, patient_id: e.target.value }))}
            options={[
              { value: "", label: ar ? "اختر المريض..." : "Select patient..." },
              ...patients.map((p) => ({ value: p.id, label: `${p.full_name} (#${p.file_number})` })),
            ]}
          />
          <Select
            label={ar ? "الإجراء" : "Procedure"}
            value={form.procedure_id}
            onChange={(e) => handleProcedureChange(e.target.value)}
            options={[
              { value: "", label: ar ? "اختر..." : "Select..." },
              ...procedures.map((p) => ({ value: p.id, label: `${p.name_ar} — ${p.price} ₪` })),
            ]}
          />
          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label={ar ? "رقم السن (FDI)" : "Tooth (FDI)"}
              value={form.tooth_number}
              onChange={(e) => setForm((f) => ({ ...f, tooth_number: e.target.value }))}
              placeholder={ar ? "مثال: 16" : "e.g. 16"}
              dir="ltr"
            />
            <Input
              label={ar ? "التاريخ" : "Date"}
              type="date"
              value={form.treatment_date}
              onChange={(e) => setForm((f) => ({ ...f, treatment_date: e.target.value }))}
              dir="ltr"
            />
            <Input
              label={ar ? "التكلفة (₪)" : "Cost (₪)"}
              type="number"
              value={form.cost}
              onChange={(e) => setForm((f) => ({ ...f, cost: e.target.value }))}
              dir="ltr"
            />
          </div>
          <Textarea
            label={ar ? "ملاحظات" : "Notes"}
            value={form.notes}
            onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
          />
          <div className="flex gap-3">
            <Button type="submit" loading={loading}>
              {ar ? "حفظ العلاج" : "Save treatment"}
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

export default function NewTreatmentPage() {
  const { t } = useLocale();
  return (
    <Suspense fallback={<div className="nx-label py-12 text-center">{t.loading}</div>}>
      <NewTreatmentForm />
    </Suspense>
  );
}
