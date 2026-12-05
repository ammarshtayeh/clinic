"use client";

import { useEffect, useMemo, useState } from "react";
import { PageHeader, Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { loadLabDb, updateResult } from "@/lib/lab/store";
import type { LabPatient, LabResult } from "@/lib/lab/types";
import { RESULT_STATUS } from "@/lib/lab/labels";
import { useLocale } from "@/lib/i18n/locale";
import { toast } from "@/lib/toast-store";

export default function LabResultsPage() {
  const { locale } = useLocale();
  const [results, setResults] = useState<LabResult[]>([]);
  const [patients, setPatients] = useState<LabPatient[]>([]);
  const [editing, setEditing] = useState<Record<string, string>>({});

  const refresh = () => {
    const db = loadLabDb();
    setResults(db.results);
    setPatients(db.patients);
  };
  useEffect(() => { refresh(); }, []);

  const patientMap = useMemo(() => Object.fromEntries(patients.map((p) => [p.id, p])), [patients]);

  const setValue = (id: string, value: string) => {
    setEditing((e) => ({ ...e, [id]: value }));
  };

  const saveValue = (r: LabResult) => {
    const value = editing[r.id] ?? r.value;
    let flag: LabResult["flag"] = "normal";
    const num = Number(value);
    if (!Number.isNaN(num)) {
      if (r.test_code.includes("FBS") && num >= 126) flag = num >= 200 ? "critical" : "high";
      if (r.test_code.includes("HBA1C") && num >= 6.5) flag = num >= 8 ? "critical" : "high";
      if ((r.test_code.includes("HGB") || r.test_name_en === "Hemoglobin") && num < 12) flag = num < 8 ? "critical" : "low";
    }
    updateResult(r.id, { value, flag, status: "pending_qc", qc_passed: false });
    toast.success(locale === "ar" ? "تم حفظ القيمة — بانتظار QC" : "Value saved — pending QC");
    refresh();
  };

  const runQc = (r: LabResult, pass: boolean) => {
    if (pass) {
      updateResult(r.id, { qc_passed: true, status: "validated", validated_by: locale === "ar" ? "مشرف الجودة" : "QC supervisor" });
      toast.success(locale === "ar" ? "اجتاز ضبط الجودة" : "QC passed");
    } else {
      updateResult(r.id, { qc_passed: false, status: "rejected", notes: locale === "ar" ? "فشل QC — أعد التحليل" : "QC failed — retest" });
      toast.error(locale === "ar" ? "فشل ضبط الجودة" : "QC failed");
    }
    refresh();
  };

  const release = (r: LabResult) => {
    if (!r.qc_passed || r.status !== "validated") {
      toast.error(locale === "ar" ? "يجب اجتياز QC والاعتماد أولاً" : "QC + validation required first");
      return;
    }
    updateResult(r.id, { status: "released", released_at: new Date().toISOString() });
    toast.success(locale === "ar" ? "تم إصدار النتيجة" : "Result released");
    refresh();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={locale === "ar" ? "النتائج والتحقق" : "Results & validation"}
        description={locale === "ar" ? "إدخال القيم، ضبط الجودة، الاعتماد، والإصدار" : "Entry, QC checks, validation, and release"}
      />

      <div className="space-y-3">
        {results.map((r) => {
          const p = patientMap[r.patient_id];
          const st = RESULT_STATUS[r.status];
          return (
            <Card key={r.id} className="!p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-sm font-black text-heading">{locale === "ar" ? r.test_name_ar : r.test_name_en}</h3>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${st.tone}`}>{locale === "ar" ? st.ar : st.en}</span>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      r.flag === "normal" ? "bg-emerald-100 text-emerald-800" :
                      r.flag === "critical" ? "bg-rose-100 text-rose-800" : "bg-amber-100 text-amber-800"
                    }`}>{r.flag}</span>
                    {r.qc_passed ? (
                      <span className="rounded-full bg-teal-100 px-2 py-0.5 text-[10px] font-bold text-teal-800">QC ✓</span>
                    ) : (
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">QC —</span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-muted-brand">{p?.full_name} · {r.test_code} · ref {r.ref_range} {r.unit}</p>
                  {r.notes && <p className="mt-1 text-xs text-rose-600">{r.notes}</p>}
                </div>
                <div className="flex flex-wrap items-end gap-2">
                  {(r.status === "draft" || r.status === "pending_qc" || r.status === "rejected") && (
                    <>
                      <Input
                        label={locale === "ar" ? "القيمة" : "Value"}
                        dir="ltr"
                        value={editing[r.id] ?? r.value}
                        onChange={(e) => setValue(r.id, e.target.value)}
                        className="!w-28"
                      />
                      <Button size="sm" onClick={() => saveValue(r)}>{locale === "ar" ? "حفظ" : "Save"}</Button>
                    </>
                  )}
                  {(r.status === "pending_qc" || r.status === "draft") && (
                    <>
                      <Button size="sm" onClick={() => runQc(r, true)}>{locale === "ar" ? "QC ناجح" : "Pass QC"}</Button>
                      <Button size="sm" variant="danger" onClick={() => runQc(r, false)}>{locale === "ar" ? "QC فاشل" : "Fail QC"}</Button>
                    </>
                  )}
                  {r.status === "validated" && (
                    <Button size="sm" onClick={() => release(r)}>{locale === "ar" ? "إصدار النتيجة" : "Release"}</Button>
                  )}
                  {r.status === "released" && (
                    <p className="text-xs font-bold text-emerald-700" dir="ltr">{r.value} {r.unit}</p>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
