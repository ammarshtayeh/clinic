"use client";

import { useEffect, useMemo, useState } from "react";
import { Printer } from "lucide-react";
import { PageHeader, Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RequireLabModule } from "@/components/lab/auth/require-lab-module";
import { loadLabDb } from "@/lib/lab/store";
import type { LabDb, LabOrder, LabPatient, LabResult } from "@/lib/lab/types";
import { RESULT_STATUS } from "@/lib/lab/labels";
import { useLocale } from "@/lib/i18n/locale";

export default function LabReportsPage() {
  const { locale, dir } = useLocale();
  const [db, setDb] = useState<LabDb | null>(null);
  const [orderId, setOrderId] = useState("");

  useEffect(() => {
    const data = loadLabDb();
    setDb(data);
    const released = data.orders.find((o) =>
      data.results.some((r) => r.order_id === o.id && r.status === "released"),
    );
    setOrderId(released?.id ?? data.orders[0]?.id ?? "");
  }, []);

  const order = useMemo(() => db?.orders.find((o) => o.id === orderId) ?? null, [db, orderId]);
  const patient = useMemo(
    () => (order && db ? db.patients.find((p) => p.id === order.patient_id) ?? null : null),
    [db, order],
  );
  const results = useMemo(
    () => (db && order ? db.results.filter((r) => r.order_id === order.id) : []),
    [db, order],
  );
  const signer = useMemo(() => {
    const signed = results.find((r) => r.signed_off_by);
    if (!signed || !db) return null;
    return db.staff.find((s) => s.id === signed.signed_off_by) ?? null;
  }, [db, results]);

  const printableOrders = useMemo(() => {
    if (!db) return [];
    return db.orders.filter((o) => db.results.some((r) => r.order_id === o.id && (r.status === "released" || r.status === "signed_off")));
  }, [db]);

  const printReport = () => window.print();

  if (!db) {
    return <div className="py-12 text-center text-sm text-slate-400">{locale === "ar" ? "جاري التحميل..." : "Loading..."}</div>;
  }

  return (
    <RequireLabModule module="reports">
      <div className="space-y-6">
        <PageHeader
          title={locale === "ar" ? "تقارير النتائج" : "Result reports"}
          description={locale === "ar"
            ? "تقرير PDF قابل للطباعة — ترويسة المختبر، بيانات المريض، جدول النتائج، التوقيع"
            : "Printable PDF report — lab header, patient info, results table, signature"}
          action={
            <Button onClick={printReport} disabled={!order}>
              <Printer size={16} /> {locale === "ar" ? "طباعة / PDF" : "Print / PDF"}
            </Button>
          }
        />

        <Card className="print:hidden !p-4">
          <label className="block text-sm font-semibold">
            {locale === "ar" ? "اختر طلباً للتقرير" : "Select order for report"}
            <select
              className="mt-1 w-full rounded-xl border px-3 py-2 text-sm"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
            >
              {db.orders.map((o) => {
                const p = db.patients.find((x) => x.id === o.patient_id);
                return (
                  <option key={o.id} value={o.id}>
                    {o.order_number} — {p?.full_name ?? "—"} ({o.barcode})
                  </option>
                );
              })}
            </select>
          </label>
          {printableOrders.length === 0 && (
            <p className="mt-2 text-xs text-amber-700">
              {locale === "ar" ? "لا توجد نتائج مُصدرة بعد — أصدر نتائج من وحدة النتائج أولاً." : "No released results yet — release from Results first."}
            </p>
          )}
        </Card>

        {order && patient && (
          <LabReportDocument
            settings={db.settings}
            order={order}
            patient={patient}
            results={results}
            signerName={signer?.full_name}
            locale={locale}
            dir={dir}
          />
        )}
      </div>
    </RequireLabModule>
  );
}

function LabReportDocument({
  settings, order, patient, results, signerName, locale, dir,
}: {
  settings: LabDb["settings"];
  order: LabOrder;
  patient: LabPatient;
  results: LabResult[];
  signerName?: string;
  locale: string;
  dir: string;
}) {
  return (
    <Card className="lab-report !p-0 overflow-hidden">
      <style>{`
        @media print {
          body * { visibility: hidden !important; }
          .lab-report, .lab-report * { visibility: visible !important; }
          .lab-report { position: absolute; inset: 0; border: none !important; box-shadow: none !important; }
          .print\\:hidden { display: none !important; }
        }
      `}</style>
      <div className="border-b-2 border-teal-800 bg-gradient-to-br from-teal-950 to-slate-900 px-8 py-6 text-white" dir={dir}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-display text-2xl font-black">
              {locale === "ar" ? settings.facility_name_ar : settings.facility_name_en}
            </p>
            <p className="mt-1 text-xs text-teal-200/80">{settings.address}</p>
            <p className="text-xs text-teal-200/80" dir="ltr">{settings.phone} · {settings.email}</p>
          </div>
          <div className="text-end text-xs">
            <p className="font-bold">{locale === "ar" ? "رخصة" : "License"}: {settings.license_number}</p>
            <p className="mt-1 font-mono tracking-wider">{order.barcode}</p>
            <p>{order.order_number}</p>
          </div>
        </div>
      </div>

      <div className="px-8 py-6" dir={dir}>
        <h2 className="font-display text-lg font-black text-heading">
          {locale === "ar" ? "تقرير نتائج مخبرية" : "Laboratory results report"}
        </h2>
        <div className="mt-4 grid gap-3 rounded-xl bg-slate-50 p-4 text-sm dark:bg-slate-900/50 sm:grid-cols-2">
          <div><span className="text-slate-500">{locale === "ar" ? "المريض" : "Patient"}:</span> <strong>{patient.full_name}</strong></div>
          <div><span className="text-slate-500">{locale === "ar" ? "رقم الملف" : "File #"}:</span> <strong>{patient.file_number}</strong></div>
          <div><span className="text-slate-500">{locale === "ar" ? "الجنس / الميلاد" : "Gender / DOB"}:</span> <strong>{patient.gender} · {patient.date_of_birth}</strong></div>
          <div><span className="text-slate-500">{locale === "ar" ? "الطبيب المحوّل" : "Referring doctor"}:</span> <strong>{patient.referring_doctor ?? "—"}</strong></div>
          <div><span className="text-slate-500">{locale === "ar" ? "العينة" : "Specimen"}:</span> <strong>{order.specimen_type}</strong></div>
          <div><span className="text-slate-500">{locale === "ar" ? "تاريخ الطلب" : "Ordered"}:</span> <strong>{order.ordered_at.slice(0, 10)}</strong></div>
        </div>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-sm">
            <thead>
              <tr className="border-b-2 border-teal-800 text-start text-xs uppercase tracking-wide text-teal-900 dark:text-teal-300">
                <th className="py-2 pe-3">{locale === "ar" ? "التحليل" : "Test"}</th>
                <th className="py-2 pe-3">{locale === "ar" ? "النتيجة" : "Result"}</th>
                <th className="py-2 pe-3">{locale === "ar" ? "الوحدة" : "Unit"}</th>
                <th className="py-2 pe-3">{locale === "ar" ? "المرجع" : "Reference"}</th>
                <th className="py-2 pe-3">{locale === "ar" ? "العلم" : "Flag"}</th>
                <th className="py-2">{locale === "ar" ? "الحالة" : "Status"}</th>
              </tr>
            </thead>
            <tbody>
              {results.map((r) => (
                <tr key={r.id} className="border-b border-slate-200 dark:border-slate-800">
                  <td className="py-2.5 pe-3 font-semibold">{locale === "ar" ? r.test_name_ar : r.test_name_en}</td>
                  <td className={`py-2.5 pe-3 font-mono font-bold ${r.flag !== "normal" ? "text-rose-600" : ""}`}>{r.value || "—"}</td>
                  <td className="py-2.5 pe-3">{r.unit}</td>
                  <td className="py-2.5 pe-3 text-slate-500">{r.ref_range}</td>
                  <td className="py-2.5 pe-3 uppercase text-xs font-bold">{r.flag}</td>
                  <td className="py-2.5 text-xs font-semibold">
                    {locale === "ar" ? RESULT_STATUS[r.status].ar : RESULT_STATUS[r.status].en}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-10 grid gap-8 sm:grid-cols-2">
          <div>
            <p className="text-xs text-slate-500">{locale === "ar" ? "توقيع الطبيب / الأخصائي" : "Pathologist signature"}</p>
            <div className="mt-6 border-b border-slate-400 pb-1 font-display text-base font-bold">
              {signerName ?? "________________"}
            </div>
            <p className="mt-1 text-[11px] text-slate-500">
              {results.find((r) => r.signed_off_at)?.signed_off_at?.slice(0, 16) ?? ""}
            </p>
          </div>
          <div className="text-xs leading-relaxed text-slate-500">
            {locale === "ar" ? settings.report_footer_ar : settings.report_footer_en}
          </div>
        </div>
      </div>
    </Card>
  );
}
