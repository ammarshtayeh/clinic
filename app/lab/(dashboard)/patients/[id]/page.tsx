"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { PageHeader, Card } from "@/components/ui/card";
import { loadLabDb, upsertPatient } from "@/lib/lab/store";
import type { LabPatient } from "@/lib/lab/types";
import { INVOICE_STATUS, ORDER_STATUS, RESULT_STATUS, SAMPLE_STATUS } from "@/lib/lab/labels";
import { useLocale } from "@/lib/i18n/locale";
import { toast } from "@/lib/toast-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RequireLabModule } from "@/components/lab/auth/require-lab-module";
import { filterLabResultsForRole } from "@/lib/lab/result-visibility";

export default function LabPatientDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { locale } = useLocale();
  const Arrow = locale === "ar" ? ArrowLeft : ArrowRight;
  const [patient, setPatient] = useState<LabPatient | null>(null);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    const db = loadLabDb();
    const p = db.patients.find((x) => x.id === id) ?? null;
    setPatient(p);
    setNotes(p?.notes ?? "");
  }, [id]);

  const related = useMemo(() => {
    const db = loadLabDb();
    return {
      orders: db.orders.filter((o) => o.patient_id === id),
      samples: db.samples.filter((s) => s.patient_id === id),
      results: filterLabResultsForRole(
        db.results.filter((r) => r.patient_id === id),
        db.session?.role,
      ),
      invoices: db.invoices.filter((i) => i.patient_id === id),
    };
  }, [id, patient]);

  if (!patient) {
    return (
      <RequireLabModule module="patients">
        <Card>
          <p className="text-sm text-muted-brand">{locale === "ar" ? "الملف غير موجود" : "Record not found"}</p>
          <Link href="/lab/patients" className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-teal-700">
            <Arrow size={14} /> {locale === "ar" ? "العودة" : "Back"}
          </Link>
        </Card>
      </RequireLabModule>
    );
  }

  const saveNotes = () => {
    const next = { ...patient, notes };
    upsertPatient(next);
    setPatient(next);
    toast.success(locale === "ar" ? "تم حفظ الملاحظات" : "Notes saved");
  };

  return (
    <RequireLabModule module="patients">
    <div className="space-y-6">
      <PageHeader
        title={patient.full_name}
        description={`${patient.file_number} · ${patient.phone}`}
        action={
          <Link href="/lab/patients">
            <Button variant="ghost"><Arrow size={14} /> {locale === "ar" ? "كل المراجعين" : "All patients"}</Button>
          </Link>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card title={locale === "ar" ? "البيانات الأساسية" : "Demographics"} className="lg:col-span-1">
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between gap-2"><dt className="text-muted-brand">{locale === "ar" ? "الجنس" : "Gender"}</dt><dd className="font-semibold">{patient.gender === "female" ? (locale === "ar" ? "أنثى" : "Female") : (locale === "ar" ? "ذكر" : "Male")}</dd></div>
            <div className="flex justify-between gap-2"><dt className="text-muted-brand">{locale === "ar" ? "الميلاد" : "DOB"}</dt><dd className="font-semibold" dir="ltr">{patient.date_of_birth}</dd></div>
            <div className="flex justify-between gap-2"><dt className="text-muted-brand">{locale === "ar" ? "فصيلة الدم" : "Blood"}</dt><dd className="font-semibold">{patient.blood_type ?? "—"}</dd></div>
            <div className="flex justify-between gap-2"><dt className="text-muted-brand">{locale === "ar" ? "هوية" : "ID"}</dt><dd className="font-semibold" dir="ltr">{patient.national_id ?? "—"}</dd></div>
            <div className="flex justify-between gap-2"><dt className="text-muted-brand">{locale === "ar" ? "محوّل من" : "Referred by"}</dt><dd className="font-semibold">{patient.referring_doctor ?? "—"}</dd></div>
          </dl>
        </Card>

        <Card title={locale === "ar" ? "التاريخ الطبي" : "Medical history"} className="lg:col-span-2">
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <p className="mb-2 text-xs font-black uppercase tracking-wide text-rose-600">{locale === "ar" ? "حساسية" : "Allergies"}</p>
              <div className="flex flex-wrap gap-1.5">
                {patient.allergies.length ? patient.allergies.map((a) => <span key={a} className="rounded-full bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700 dark:bg-rose-950/40 dark:text-rose-200">{a}</span>) : <span className="text-xs text-muted-brand">—</span>}
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-black uppercase tracking-wide text-amber-700">{locale === "ar" ? "أمراض مزمنة" : "Chronic"}</p>
              <div className="flex flex-wrap gap-1.5">
                {patient.chronic_conditions.length ? patient.chronic_conditions.map((a) => <span key={a} className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800 dark:bg-amber-950/40 dark:text-amber-200">{a}</span>) : <span className="text-xs text-muted-brand">—</span>}
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-black uppercase tracking-wide text-teal-700">{locale === "ar" ? "أدوية" : "Medications"}</p>
              <div className="flex flex-wrap gap-1.5">
                {patient.medications.length ? patient.medications.map((a) => <span key={a} className="rounded-full bg-teal-50 px-2.5 py-1 text-xs font-bold text-teal-800 dark:bg-teal-950/40 dark:text-teal-200">{a}</span>) : <span className="text-xs text-muted-brand">—</span>}
              </div>
            </div>
          </div>
          <div className="mt-5">
            <Input label={locale === "ar" ? "ملاحظات سريرية" : "Clinical notes"} value={notes} onChange={(e) => setNotes(e.target.value)} />
            <Button className="mt-3" onClick={saveNotes}>{locale === "ar" ? "حفظ الملاحظات" : "Save notes"}</Button>
          </div>
        </Card>
      </div>

      <Card title={locale === "ar" ? "سجل الزيارات / العينات" : "Visit / sample history"}>
        <ul className="space-y-2 text-sm">
          {related.samples.length === 0 && <li className="text-muted-brand">—</li>}
          {related.samples.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[color:var(--line)] px-3 py-2">
              <div>
                <span className="font-mono text-xs font-bold">{s.barcode}</span>
                <span className="ms-2 text-xs text-muted-brand">{s.specimen_type}</span>
              </div>
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${SAMPLE_STATUS[s.status].tone}`}>
                {locale === "ar" ? SAMPLE_STATUS[s.status].ar : SAMPLE_STATUS[s.status].en}
              </span>
            </li>
          ))}
        </ul>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card title={locale === "ar" ? "الطلبات" : "Orders"}>
          <ul className="space-y-2 text-sm">
            {related.orders.length === 0 && <li className="text-muted-brand">—</li>}
            {related.orders.map((o) => (
              <li key={o.id} className="rounded-xl border border-[color:var(--line)] px-3 py-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs">{o.order_number}</span>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${ORDER_STATUS[o.status].tone}`}>
                    {locale === "ar" ? ORDER_STATUS[o.status].ar : ORDER_STATUS[o.status].en}
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted-brand">{o.items.map((i) => locale === "ar" ? i.name_ar : i.name_en).join(" · ")}</p>
              </li>
            ))}
          </ul>
        </Card>
        <Card title={locale === "ar" ? "النتائج" : "Results"}>
          <ul className="space-y-2 text-sm">
            {related.results.length === 0 && <li className="text-muted-brand">—</li>}
            {related.results.map((r) => (
              <li key={r.id} className="rounded-xl border border-[color:var(--line)] px-3 py-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold">{locale === "ar" ? r.test_name_ar : r.test_name_en}</span>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${RESULT_STATUS[r.status].tone}`}>
                    {locale === "ar" ? RESULT_STATUS[r.status].ar : RESULT_STATUS[r.status].en}
                  </span>
                </div>
                <p className="mt-1 font-mono text-xs" dir="ltr">{r.value} {r.unit} <span className="text-muted-brand">({r.ref_range})</span></p>
              </li>
            ))}
          </ul>
        </Card>
        <Card title={locale === "ar" ? "الفواتير" : "Invoices"}>
          <ul className="space-y-2 text-sm">
            {related.invoices.length === 0 && <li className="text-muted-brand">—</li>}
            {related.invoices.map((inv) => (
              <li key={inv.id} className="rounded-xl border border-[color:var(--line)] px-3 py-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs">{inv.invoice_number}</span>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${INVOICE_STATUS[inv.status].tone}`}>
                    {locale === "ar" ? INVOICE_STATUS[inv.status].ar : INVOICE_STATUS[inv.status].en}
                  </span>
                </div>
                <p className="mt-1 text-xs" dir="ltr">{inv.paid_amount}/{inv.patient_due} ₪</p>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
    </RequireLabModule>
  );
}
