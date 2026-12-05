"use client";

import { useEffect, useMemo, useState } from "react";
import { Printer, CheckCircle2, XCircle, ClipboardCheck } from "lucide-react";
import { PageHeader, Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RequireLabModule } from "@/components/lab/auth/require-lab-module";
import {
  accessionSample, collectSample, loadLabDb, markLabelPrinted, rejectSample,
} from "@/lib/lab/store";
import type { LabPatient, LabRejectionReason, LabSample } from "@/lib/lab/types";
import { REJECTION_REASON, SAMPLE_STATUS } from "@/lib/lab/labels";
import { useLocale } from "@/lib/i18n/locale";
import { toast } from "@/lib/toast-store";

const REASONS = Object.keys(REJECTION_REASON) as LabRejectionReason[];

function LabelPrint({ sample, patientName }: { sample: LabSample; patientName: string }) {
  return (
    <div className="lab-label rounded border border-dashed border-slate-400 bg-white p-3 font-mono text-[11px] text-black" dir="ltr">
      <div className="text-sm font-black tracking-widest">{sample.barcode}</div>
      <div className="mt-1">{patientName}</div>
      <div>{sample.specimen_type}</div>
      <div className="text-[10px] text-slate-600">{sample.id}</div>
      <div className="mt-2 h-8 bg-[repeating-linear-gradient(90deg,#000_0_2px,transparent_2px_4px)] opacity-80" />
    </div>
  );
}

export default function LabSamplesPage() {
  const { locale } = useLocale();
  const [samples, setSamples] = useState<LabSample[]>([]);
  const [patients, setPatients] = useState<LabPatient[]>([]);
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [reason, setReason] = useState<LabRejectionReason>("hemolyzed");
  const [notes, setNotes] = useState("");

  const refresh = () => {
    const db = loadLabDb();
    setSamples(db.samples);
    setPatients(db.patients);
  };
  useEffect(() => { refresh(); }, []);

  const patientMap = useMemo(() => Object.fromEntries(patients.map((p) => [p.id, p])), [patients]);

  const printLabel = (s: LabSample) => {
    markLabelPrinted(s.id);
    const name = patientMap[s.patient_id]?.full_name ?? "";
    const w = window.open("", "_blank", "width=420,height=320");
    if (w) {
      w.document.write(`<!doctype html><html><head><title>${s.barcode}</title>
        <style>body{font-family:monospace;padding:16px} .b{font-size:18px;font-weight:900;letter-spacing:.12em}
        .bars{height:36px;background:repeating-linear-gradient(90deg,#000 0 2px,transparent 2px 4px);margin-top:8px}</style></head>
        <body onload="print()"><div class="b">${s.barcode}</div><div>${name}</div><div>${s.specimen_type}</div>
        <div class="bars"></div></body></html>`);
      w.document.close();
    }
    toast.success(locale === "ar" ? "تمت طباعة الملصق" : "Label printed");
    refresh();
  };

  const onCollect = (id: string) => {
    collectSample(id);
    toast.success(locale === "ar" ? "تم تسجيل السحب" : "Collection recorded");
    refresh();
  };

  const onAccession = (id: string) => {
    accessionSample(id);
    toast.success(locale === "ar" ? "تم إدخال العينة — خُصم المخزون" : "Accessioned — inventory consumed");
    refresh();
  };

  const onReject = () => {
    if (!rejectId) return;
    rejectSample(rejectId, reason, notes);
    toast.error(locale === "ar" ? "تم رفض العينة" : "Sample rejected");
    setRejectId(null);
    setNotes("");
    refresh();
  };

  return (
    <RequireLabModule module="samples">
      <div className="space-y-6">
        <PageHeader
          title={locale === "ar" ? "دورة حياة العينات" : "Sample lifecycle"}
          description={locale === "ar"
            ? "ملصقات الباركود، السحب، الإدخال، وأسباب الرفض"
            : "Barcode labels, collection, accessioning, and rejection reasons"}
        />

        <div className="space-y-3">
          {samples.map((s) => {
            const p = patientMap[s.patient_id];
            const st = SAMPLE_STATUS[s.status];
            return (
              <Card key={s.id} className="!p-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-black tracking-wider text-teal-800 dark:text-teal-300">{s.barcode}</span>
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${st.tone}`}>
                        {locale === "ar" ? st.ar : st.en}
                      </span>
                      {s.label_printed && (
                        <span className="text-[11px] font-semibold text-slate-500">
                          {locale === "ar" ? "ملصق مطبوع" : "Label printed"}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm font-bold text-heading">{p?.full_name ?? "—"}</p>
                    <p className="text-xs text-muted-brand">{s.specimen_type}</p>
                    {s.status === "rejected" && s.rejection_reason && (
                      <p className="mt-2 text-xs font-semibold text-rose-600">
                        {locale === "ar" ? REJECTION_REASON[s.rejection_reason].ar : REJECTION_REASON[s.rejection_reason].en}
                        {s.rejection_notes ? ` — ${s.rejection_notes}` : ""}
                      </p>
                    )}
                    <div className="mt-3 max-w-[200px] print:block">
                      <LabelPrint sample={s} patientName={p?.full_name ?? ""} />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="ghost" onClick={() => printLabel(s)}>
                      <Printer size={14} /> {locale === "ar" ? "ملصق" : "Label"}
                    </Button>
                    {s.status === "pending_collection" && (
                      <Button size="sm" onClick={() => onCollect(s.id)}>
                        <CheckCircle2 size={14} /> {locale === "ar" ? "تسجيل سحب" : "Collect"}
                      </Button>
                    )}
                    {(s.status === "collected" || s.status === "pending_collection") && (
                      <Button size="sm" onClick={() => onAccession(s.id)}>
                        <ClipboardCheck size={14} /> {locale === "ar" ? "إدخال" : "Accession"}
                      </Button>
                    )}
                    {s.status !== "rejected" && s.status !== "done" && (
                      <Button size="sm" variant="ghost" className="!text-rose-600" onClick={() => setRejectId(s.id)}>
                        <XCircle size={14} /> {locale === "ar" ? "رفض" : "Reject"}
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {rejectId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <Card className="w-full max-w-md !p-5">
              <h3 className="font-display text-base font-black">
                {locale === "ar" ? "سبب رفض العينة" : "Rejection reason"}
              </h3>
              <select
                className="mt-3 w-full rounded-xl border px-3 py-2 text-sm"
                value={reason}
                onChange={(e) => setReason(e.target.value as LabRejectionReason)}
              >
                {REASONS.map((r) => (
                  <option key={r} value={r}>{locale === "ar" ? REJECTION_REASON[r].ar : REJECTION_REASON[r].en}</option>
                ))}
              </select>
              <textarea
                className="mt-3 w-full rounded-xl border px-3 py-2 text-sm"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={locale === "ar" ? "ملاحظات إضافية" : "Additional notes"}
              />
              <div className="mt-4 flex gap-2">
                <Button className="flex-1" onClick={onReject}>{locale === "ar" ? "تأكيد الرفض" : "Confirm reject"}</Button>
                <Button variant="ghost" onClick={() => setRejectId(null)}>{locale === "ar" ? "إلغاء" : "Cancel"}</Button>
              </div>
            </Card>
          </div>
        )}
      </div>
    </RequireLabModule>
  );
}
