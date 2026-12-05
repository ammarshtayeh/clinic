"use client";

import { useEffect, useState } from "react";
import { ShieldCheck, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useClinic } from "@/lib/hooks/use-clinic";
import { useLocale } from "@/lib/i18n/locale";
import { PageHeader, Card, EmptyState } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { HelpTip } from "@/components/ui/help-tip";
import { toast } from "@/lib/toast-store";
import { uid } from "@/lib/mock/seed";
import type { PatientPrivacyConsent, PrivacyPolicy } from "@/lib/types/ops";
import type { Patient } from "@/lib/types/database";

export default function PrivacyPage() {
  const { clinic } = useClinic();
  const { locale } = useLocale();
  const ar = locale === "ar";
  const supabase = createClient();
  const [policies, setPolicies] = useState<PrivacyPolicy[]>([]);
  const [consents, setConsents] = useState<PatientPrivacyConsent[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [patientId, setPatientId] = useState("");

  const load = () => {
    if (!clinic) return;
    Promise.all([
      supabase.from("privacy_policies").select("*").eq("clinic_id", clinic.id).order("created_at", { ascending: false }),
      supabase.from("patient_privacy_consents").select("*").eq("clinic_id", clinic.id).order("created_at", { ascending: false }),
      supabase.from("patients").select("*").eq("clinic_id", clinic.id).eq("is_active", true).order("full_name"),
    ]).then(([p, c, pts]) => {
      setPolicies((p.data ?? []) as PrivacyPolicy[]);
      setConsents((c.data ?? []) as PatientPrivacyConsent[]);
      setPatients((pts.data ?? []) as Patient[]);
      if (!patientId && pts.data?.[0]) setPatientId((pts.data[0] as Patient).id);
    });
  };
  useEffect(load, [clinic, supabase]);

  const active = policies.find((p) => p.is_active) ?? policies[0];

  const requestConsent = async () => {
    if (!clinic || !patientId || !active) return;
    const patient = patients.find((p) => p.id === patientId);
    await supabase.from("patient_privacy_consents").insert({
      id: uid("pcons"),
      clinic_id: clinic.id,
      patient_id: patientId,
      policy_id: active.id,
      policy_version: active.version,
      status: "pending",
      signed_at: null,
      signed_by_name: null,
      channel: "in_clinic",
      notes: null,
      created_at: new Date().toISOString(),
    } satisfies PatientPrivacyConsent);
    toast.success(ar ? `طلب موافقة لـ ${patient?.full_name}` : `Consent requested for ${patient?.full_name}`);
    load();
  };

  const accept = async (c: PatientPrivacyConsent) => {
    const patient = patients.find((p) => p.id === c.patient_id);
    await supabase.from("patient_privacy_consents").update({
      status: "accepted",
      signed_at: new Date().toISOString(),
      signed_by_name: patient?.full_name ?? "Patient",
    }).eq("id", c.id);
    toast.success(ar ? "تم تسجيل الموافقة" : "Consent recorded");
    load();
  };

  const withdraw = async (c: PatientPrivacyConsent) => {
    await supabase.from("patient_privacy_consents").update({ status: "withdrawn" }).eq("id", c.id);
    load();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={ar ? "الخصوصية وموافقة المريض" : "Privacy & patient consent"}
        description={ar ? "سياسات رقمية وسير موافقة قابلة للتوقيع" : "Digital policies and signable consent workflow"}
        action={
          <HelpTip
            tipAr="اطلب الموافقة عند أول زيارة. يمكن سحبها لاحقاً من نفس الشاشة."
            tipEn="Request consent on the first visit. Patients can withdraw later from this screen."
          />
        }
      />

      <Card title={ar ? "السياسة النشطة" : "Active policy"}>
        {!active ? (
          <EmptyState icon={<ShieldCheck size={40} />} title={ar ? "لا سياسة" : "No policy"} />
        ) : (
          <div>
            <p className="font-display text-lg font-bold text-heading">{ar ? active.title_ar : active.title_en}</p>
            <p className="mt-1 text-xs text-muted-brand">v{active.version}</p>
            <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-body">
              {ar ? active.body_ar : active.body_en}
            </p>
          </div>
        )}
      </Card>

      <Card title={ar ? "طلب موافقة جديدة" : "Request consent"}>
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-[220px] flex-1">
            <Select
              label={ar ? "المريض" : "Patient"}
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
              options={patients.map((p) => ({ value: p.id, label: `${p.full_name} (#${p.file_number})` }))}
            />
          </div>
          <Button onClick={requestConsent} disabled={!active}><Plus size={14} /> {ar ? "طلب موافقة" : "Request"}</Button>
        </div>
      </Card>

      <Card title={ar ? "سجل الموافقات" : "Consent log"}>
        {consents.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-brand">{ar ? "لا موافقات بعد" : "No consents yet"}</p>
        ) : (
          <div className="space-y-2">
            {consents.map((c) => {
              const p = patients.find((x) => x.id === c.patient_id);
              return (
                <div key={c.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 p-3">
                  <div>
                    <p className="font-bold text-heading">{p?.full_name ?? c.patient_id}</p>
                    <p className="text-xs text-muted-brand">
                      v{c.policy_version} · {c.status}
                      {c.signed_at ? ` · ${new Date(c.signed_at).toLocaleDateString(ar ? "ar" : "en")}` : ""}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {c.status === "pending" && (
                      <Button size="sm" onClick={() => accept(c)}>{ar ? "توقيع / قبول" : "Accept"}</Button>
                    )}
                    {c.status === "accepted" && (
                      <Button size="sm" variant="ghost" onClick={() => withdraw(c)}>{ar ? "سحب" : "Withdraw"}</Button>
                    )}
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
