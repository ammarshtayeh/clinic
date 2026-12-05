"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useClinic } from "@/lib/hooks/use-clinic";
import {
  getSpecialty,
  specialtyPrimaryHref,
} from "@/lib/specialties/registry";
import { PageHeader, Card } from "@/components/ui/card";
import { Badge, StatusBadge } from "@/components/ui/status-badge";
import { Button } from "@/components/ui/button";
import type { Appointment, Invoice, Patient, Treatment } from "@/lib/types/database";
import { Calendar, FileText, Pill, Printer, Smile, Sparkles, Eye, Ear, Scan } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useLocale } from "@/lib/i18n/locale";

function chartIconFor(specialty: string): LucideIcon {
  switch (specialty) {
    case "cosmetic": return Sparkles;
    case "ophthalmology": return Eye;
    case "ent": return Ear;
    case "dermatology": return Scan;
    default: return Smile;
  }
}

export default function PatientDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { clinic } = useClinic();
  const { t, locale } = useLocale();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [treatments, setTreatments] = useState<Treatment[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const supabase = createClient();

  const spec = getSpecialty(clinic?.specialty);
  const clinicalHref = specialtyPrimaryHref(clinic?.specialty);
  const ChartIcon = chartIconFor(spec.id);

  useEffect(() => {
    if (!id) return;
    Promise.all([
      supabase.from("patients").select("*").eq("id", id).single(),
      supabase.from("appointments").select("*").eq("patient_id", id).order("appointment_date", { ascending: false }).limit(25),
      supabase.from("treatments").select("*, procedure:procedures(name_ar)").eq("patient_id", id).order("treatment_date", { ascending: false }).limit(25),
      supabase.from("invoices").select("*").eq("patient_id", id).order("created_at", { ascending: false }).limit(25),
    ]).then(([p, a, tr, inv]) => {
      setPatient(p.data);
      setAppointments(a.data ?? []);
      setTreatments((tr.data ?? []) as Treatment[]);
      setInvoices((inv.data ?? []) as Invoice[]);
    });
  }, [id, supabase]);

  if (!patient) {
    return <div className="py-12 text-center text-slate-400">{t.loading}</div>;
  }

  return (
    <div className="patient-summary space-y-6">
      <style>{`
        @media print {
          body * { visibility: hidden !important; }
          .patient-summary, .patient-summary * { visibility: visible !important; }
          .patient-summary { position: absolute; inset: 0; }
          .print\\:hidden { display: none !important; }
        }
      `}</style>
      <PageHeader
        title={patient.full_name}
        description={`${locale === "ar" ? "ملف" : "File"} #${patient.file_number}`}
        action={
          <div className="flex flex-wrap gap-2 print:hidden">
            <Button size="sm" variant="ghost" onClick={() => window.print()}>
              <Printer size={14} className="me-1 inline" />{t.print}
            </Button>
            <Link href={`${clinicalHref}?patient=${patient.id}`}>
              <Button variant="ghost" size="sm">
                <ChartIcon size={14} className="me-1 inline" />
                {spec.chartLabel}
              </Button>
            </Link>
            <Link href={`/appointments/new?patient=${patient.id}`}>
              <Button size="sm"><Calendar size={14} className="me-1 inline" />{locale === "ar" ? "موعد" : "Appt"}</Button>
            </Link>
            <Link href={`/invoices/new?patient=${patient.id}`}>
              <Button size="sm" variant="ghost"><FileText size={14} className="me-1 inline" />{locale === "ar" ? "فاتورة" : "Invoice"}</Button>
            </Link>
            <Link href={`/prescriptions?patient=${patient.id}`}>
              <Button size="sm" variant="ghost"><Pill size={14} className="me-1 inline" />{locale === "ar" ? "وصفة" : "Rx"}</Button>
            </Link>
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card title={locale === "ar" ? "المعلومات" : "Demographics"} className="lg:col-span-1">
          <dl className="space-y-3 text-sm">
            <div><dt className="text-slate-500">{locale === "ar" ? "الملف" : "File"}</dt><dd><Badge variant="cyan">{patient.file_number}</Badge></dd></div>
            <div><dt className="text-slate-500">{locale === "ar" ? "الهاتف" : "Phone"}</dt><dd className="font-bold" dir="ltr">{patient.phone ?? "—"}</dd></div>
            <div><dt className="text-slate-500">{locale === "ar" ? "تاريخ الميلاد" : "DOB"}</dt><dd className="font-bold">{patient.date_of_birth ?? "—"}</dd></div>
            {patient.allergies && <div><dt className="text-slate-500">{locale === "ar" ? "الحساسية" : "Allergies"}</dt><dd className="font-bold text-rose-600">{patient.allergies}</dd></div>}
            {patient.medical_notes && <div><dt className="text-slate-500">{locale === "ar" ? "ملاحظات" : "Notes"}</dt><dd>{patient.medical_notes}</dd></div>}
          </dl>
        </Card>

        <div className="space-y-6 lg:col-span-2">
          {/* Dentrix Ascend exit workflow checklist */}
          <Card title={locale === "ar" ? "قائمة خروج الزيارة" : "Visit exit checklist"}>
            <p className="mb-3 text-xs text-muted-brand">
              {locale === "ar"
                ? "قبل مغادرة المريض: جدولة المتابعة · التأكد من الهاتف · تحصيل الدفع"
                : "Before the patient leaves: schedule recare · confirm phone · collect payment"}
            </p>
            <div className="flex flex-wrap gap-2">
              <Link href={`/appointments/new?patient=${patient.id}`}>
                <Button size="sm" variant="ghost">{locale === "ar" ? "① موعد متابعة" : "① Recare"}</Button>
              </Link>
              <Button size="sm" variant="ghost" onClick={() => {
                const phone = window.prompt(locale === "ar" ? "هاتف المريض" : "Patient phone", patient.phone ?? "");
                if (phone != null) createClient().from("patients").update({ phone }).eq("id", patient.id).then(() => window.location.reload());
              }}>
                {locale === "ar" ? "② تحديث الهاتف" : "② Update phone"}
              </Button>
              <Link href={`/invoices/new?patient=${patient.id}`}>
                <Button size="sm">{locale === "ar" ? "③ تحصيل / فاتورة" : "③ Collect / bill"}</Button>
              </Link>
              <Link href={`/consent-forms?patient=${patient.id}`}>
                <Button size="sm" variant="ghost">{locale === "ar" ? "موافقة" : "Consent"}</Button>
              </Link>
              <Link href={`/privacy`}>
                <Button size="sm" variant="ghost">{locale === "ar" ? "خصوصية" : "Privacy"}</Button>
              </Link>
            </div>
          </Card>

          <Card title={locale === "ar" ? "الخط الزمني للمريض" : "Patient timeline"}>
            {(() => {
              const events = [
                ...appointments.map((a) => ({
                  id: `a-${a.id}`,
                  date: a.appointment_date,
                  label: locale === "ar" ? `موعد ${a.start_time?.slice(0, 5)}` : `Appt ${a.start_time?.slice(0, 5)}`,
                  kind: "appt" as const,
                })),
                ...treatments.map((tr) => ({
                  id: `t-${tr.id}`,
                  date: tr.treatment_date,
                  label: ((tr as Treatment & { procedure?: { name_ar?: string } }).procedure)?.name_ar ?? (locale === "ar" ? "علاج" : "Treatment"),
                  kind: "tx" as const,
                })),
                ...invoices.map((inv) => ({
                  id: `i-${inv.id}`,
                  date: (inv.created_at || "").slice(0, 10),
                  label: `${inv.invoice_number} · ${inv.total}₪`,
                  kind: "inv" as const,
                })),
              ].sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 12);
              if (!events.length) return <p className="py-4 text-center text-sm text-slate-400">{t.empty}</p>;
              return (
                <ol className="relative space-y-3 border-s-2 border-cyan-200 ps-4 dark:border-cyan-900">
                  {events.map((e) => (
                    <li key={e.id} className="relative">
                      <span className="absolute -start-[1.4rem] top-1.5 h-2.5 w-2.5 rounded-full bg-cyan-500" />
                      <p className="text-[10px] font-bold text-muted-brand" dir="ltr">{e.date}</p>
                      <p className="text-sm font-bold text-heading">{e.label}</p>
                    </li>
                  ))}
                </ol>
              );
            })()}
          </Card>

          <Card title={locale === "ar" ? "سجل المواعيد / الزيارات" : "Visit / appointment history"}>
            {appointments.length === 0 ? <p className="py-4 text-center text-sm text-slate-400">{t.empty}</p> : (
              <div className="space-y-2">
                {appointments.map((a) => (
                  <div key={a.id} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-sm dark:bg-slate-900/40">
                    <span>{a.appointment_date} — {a.start_time?.slice(0, 5)}</span>
                    <StatusBadge status={a.status} type="appointment" />
                  </div>
                ))}
              </div>
            )}
          </Card>
          <Card title={locale === "ar" ? "العلاجات" : "Treatments"}>
            {treatments.length === 0 ? <p className="py-4 text-center text-sm text-slate-400">{t.empty}</p> : (
              <div className="space-y-2">
                {treatments.map((tr) => (
                  <div key={tr.id} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-sm dark:bg-slate-900/40">
                    <span>{((tr as Treatment & { procedure?: { name_ar?: string } }).procedure)?.name_ar ?? tr.tooth_number ?? "—"} · {tr.treatment_date}</span>
                    <StatusBadge status={tr.status} type="treatment" />
                  </div>
                ))}
              </div>
            )}
          </Card>
          <Card title={locale === "ar" ? "الفواتير المرتبطة" : "Linked invoices"}>
            {invoices.length === 0 ? <p className="py-4 text-center text-sm text-slate-400">{t.empty}</p> : (
              <div className="space-y-2">
                {invoices.map((inv) => (
                  <Link key={inv.id} href={`/invoices/${inv.id}`} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-sm hover:bg-cyan-50 dark:bg-slate-900/40">
                    <span className="font-mono text-xs">{inv.invoice_number}</span>
                    <span className="font-bold" dir="ltr">{inv.paid_amount}/{inv.total} ₪</span>
                  </Link>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
