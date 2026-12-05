"use client";

import { useEffect, useMemo, useState } from "react";
import { PageHeader, Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RequireLabModule } from "@/components/lab/auth/require-lab-module";
import {
  amendResult, enterResultValue, loadLabDb, releaseResult, runQc, signOffResult,
} from "@/lib/lab/store";
import { canSignOffResults, canValidateQc } from "@/lib/lab/permissions";
import { filterLabResultsForRole } from "@/lib/lab/result-visibility";
import type { LabPatient, LabResult, LabSession } from "@/lib/lab/types";
import { RESULT_STATUS } from "@/lib/lab/labels";
import { useLocale } from "@/lib/i18n/locale";
import { toast } from "@/lib/toast-store";
import { appendAuditLog } from "@/lib/srs/audit";

export default function LabResultsPage() {
  const { locale } = useLocale();
  const [results, setResults] = useState<LabResult[]>([]);
  const [patients, setPatients] = useState<LabPatient[]>([]);
  const [session, setSession] = useState<LabSession | null>(null);
  const [editing, setEditing] = useState<Record<string, string>>({});
  const [amendId, setAmendId] = useState<string | null>(null);
  const [amendValue, setAmendValue] = useState("");
  const [amendReason, setAmendReason] = useState("");

  const refresh = () => {
    const db = loadLabDb();
    setSession(db.session);
    setPatients(db.patients);
    setResults(filterLabResultsForRole(db.results, db.session?.role));
  };
  useEffect(() => { refresh(); }, []);

  const patientMap = useMemo(() => Object.fromEntries(patients.map((p) => [p.id, p])), [patients]);
  const canQc = session ? canValidateQc(session.role) : false;
  const canSign = session ? canSignOffResults(session.role) : false;
  const internalView = session ? canValidateQc(session.role) || canSignOffResults(session.role) : false;

  const saveValue = (r: LabResult) => {
    const value = editing[r.id] ?? r.value;
    if (!value.trim()) {
      toast.error(locale === "ar" ? "أدخل قيمة" : "Enter a value");
      return;
    }
    const saved = enterResultValue(r.id, value);
    if (saved?.flag === "critical") {
      toast.error(locale === "ar" ? "قيمة حرجة — أُنشئ تنبيه إبلاغ" : "Critical value — notification created");
    } else if (saved?.delta_flag === "delta") {
      toast.error(locale === "ar" ? "تنبيه دلتا — تغيّر كبير عن النتيجة السابقة" : "Delta check — large change vs prior");
    } else {
      toast.success(locale === "ar" ? "حُفظت القيمة مع العلم التلقائي — بانتظار QC" : "Saved with auto-flag — pending QC");
    }
    refresh();
  };

  const onQc = (r: LabResult, pass: boolean) => {
    if (!canQc) {
      toast.error(locale === "ar" ? "لا صلاحية لضبط الجودة" : "No QC permission");
      return;
    }
    runQc(r.id, pass);
    toast[pass ? "success" : "error"](pass
      ? (locale === "ar" ? "اجتاز QC" : "QC passed")
      : (locale === "ar" ? "فشل QC" : "QC failed"));
    refresh();
  };

  const onSign = (r: LabResult) => {
    if (!canSign) {
      toast.error(locale === "ar" ? "التوقيع الطبي للأخصائي/المدير فقط" : "Sign-off is pathologist/manager only");
      return;
    }
    let ok: LabResult | null = null;
    try {
      ok = signOffResult(r.id);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "";
      if (msg.startsWith("FOUR_EYES")) {
        toast.error(
          locale === "ar"
            ? "مبدأ العيون الأربع: لا يعتمد من أدخل النتيجة (فعّل الدمج من الإعدادات للمنشآت الصغيرة)"
            : "Four-eyes: enterer cannot approve (enable same-user approve in settings for small labs)",
        );
        return;
      }
      throw e;
    }
    if (!ok) {
      toast.error(locale === "ar" ? "يلزم اجتياز QC أولاً" : "QC validation required first");
      return;
    }
    appendAuditLog({
      organization_id: "lab",
      actor_id: session?.staff_id ?? null,
      actor_label: session?.full_name ?? "lab",
      action: "lab.result_approve",
      resource_type: "lab_result",
      resource_id: r.id,
      summary_ar: "توقيع طبي على نتيجة",
      summary_en: "Clinical sign-off on result",
    });
    toast.success(locale === "ar" ? "تم التوقيع الطبي" : "Clinically signed off");
    refresh();
  };

  const onRelease = (r: LabResult) => {
    const ok = releaseResult(r.id);
    if (!ok) {
      toast.error(locale === "ar" ? "يلزم التوقيع الطبي قبل الإصدار" : "Doctor sign-off required before release");
      return;
    }
    appendAuditLog({
      organization_id: "lab",
      actor_id: session?.staff_id ?? null,
      actor_label: session?.full_name ?? "lab",
      action: "lab.result_approve",
      resource_type: "lab_result",
      resource_id: r.id,
      summary_ar: "إصدار نتيجة للمخولين",
      summary_en: "Result released to authorized parties",
    });
    toast.success(locale === "ar" ? "أُصدرت النتيجة" : "Result released");
    refresh();
  };

  const onAmend = () => {
    if (!amendId || !amendValue.trim() || !amendReason.trim()) return;
    amendResult(amendId, amendValue, amendReason);
    toast.success(locale === "ar" ? "أُضيف تعديل للنتيجة — أعد QC" : "Amendment logged — re-run QC");
    setAmendId(null);
    setAmendValue("");
    setAmendReason("");
    refresh();
  };

  return (
    <RequireLabModule module="results">
      <div className="space-y-6">
        <PageHeader
          title={locale === "ar" ? "النتائج والتحقق" : "Results & validation"}
          description={locale === "ar"
            ? "نطاقات مرجعية، أعلام تلقائية، QC، توقيع طبي، وتاريخ التعديلات"
            : "Reference ranges, auto-flags, QC, doctor sign-off, amendment history"}
        />

        {!internalView && (
          <p className="rounded-xl border border-[color:var(--line)] bg-[color:var(--step-idle-bg)] px-4 py-3 text-xs font-semibold text-muted-brand">
            {locale === "ar"
              ? "تظهر فقط النتائج المعتمدة/المُصدَرة — النتائج غير المعتمدة مخفية حسب صلاحياتك."
              : "Only signed-off/released results are shown — unapproved results are hidden for your role."}
          </p>
        )}

        <div className="space-y-3">
          {results.map((r) => {
            const p = patientMap[r.patient_id];
            const st = RESULT_STATUS[r.status];
            return (
              <Card key={r.id} className="!p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-heading">{locale === "ar" ? r.test_name_ar : r.test_name_en}</span>
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${st.tone}`}>
                        {locale === "ar" ? st.ar : st.en}
                      </span>
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-black uppercase ${
                        r.flag === "normal" ? "bg-emerald-100 text-emerald-800"
                          : r.flag === "critical" ? "bg-rose-200 text-rose-900"
                            : "bg-amber-100 text-amber-900"
                      }`}>{r.flag}</span>
                    </div>
                    <p className="mt-1 text-sm">{p?.full_name}</p>
                    <p className="text-xs text-muted-brand">
                      {locale === "ar" ? "المرجع" : "Ref"}: {r.ref_range} {r.unit ? `· ${r.unit}` : ""}
                    </p>
                    {r.delta_flag === "delta" && (
                      <p className="mt-1 text-xs font-bold text-amber-700 dark:text-amber-300">
                        Δ {r.delta_percent}% {locale === "ar" ? "مقابل" : "vs"} {r.previous_value}
                        {" — "}{locale === "ar" ? "تجاوز حد الدلتا 20%" : "delta check exceeded 20%"}
                      </p>
                    )}
                    {r.flag === "critical" && (
                      <p className="mt-1 text-xs font-bold text-rose-700">
                        {locale === "ar" ? "قيمة حرجة — راجع تنبيهات الجودة" : "Critical — see QC alerts"}
                      </p>
                    )}
                    {r.amendments.length > 0 && (
                      <div className="mt-2 rounded-lg bg-orange-50 px-3 py-2 text-[11px] dark:bg-orange-950/30">
                        <p className="font-bold text-orange-800 dark:text-orange-300">
                          {locale === "ar" ? "سجل التعديلات" : "Amendment history"}
                        </p>
                        {r.amendments.map((a, i) => (
                          <p key={i} className="mt-1 text-orange-900/80 dark:text-orange-200/80">
                            {a.at.slice(0, 16)} · {a.by}: {a.from_value} → {a.to_value} ({a.reason})
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex w-full max-w-sm flex-col gap-2 sm:w-auto">
                    <div className="flex gap-2">
                      <Input
                        value={editing[r.id] ?? r.value}
                        onChange={(e) => setEditing((x) => ({ ...x, [r.id]: e.target.value }))}
                        className="font-mono"
                        dir="ltr"
                      />
                      <Button size="sm" onClick={() => saveValue(r)}>{locale === "ar" ? "حفظ" : "Save"}</Button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {canQc && r.status === "pending_qc" && (
                        <>
                          <Button size="sm" onClick={() => onQc(r, true)}>{locale === "ar" ? "QC ✓" : "QC pass"}</Button>
                          <Button size="sm" variant="ghost" className="!text-rose-600" onClick={() => onQc(r, false)}>{locale === "ar" ? "QC ✗" : "QC fail"}</Button>
                        </>
                      )}
                      {canSign && (r.status === "validated" || r.status === "amended") && r.qc_passed && (
                        <Button size="sm" onClick={() => onSign(r)}>{locale === "ar" ? "توقيع طبي" : "Sign off"}</Button>
                      )}
                      {r.status === "signed_off" && (
                        <Button size="sm" onClick={() => onRelease(r)}>{locale === "ar" ? "إصدار" : "Release"}</Button>
                      )}
                      {(r.status === "released" || r.status === "signed_off" || r.status === "validated") && (
                        <Button size="sm" variant="ghost" onClick={() => { setAmendId(r.id); setAmendValue(r.value); }}>
                          {locale === "ar" ? "تعديل" : "Amend"}
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {amendId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <Card className="w-full max-w-md !p-5 space-y-3">
              <h3 className="font-display font-black">{locale === "ar" ? "تعديل نتيجة" : "Amend result"}</h3>
              <Input label={locale === "ar" ? "القيمة الجديدة" : "New value"} value={amendValue} onChange={(e) => setAmendValue(e.target.value)} dir="ltr" />
              <Input label={locale === "ar" ? "سبب التعديل" : "Reason"} value={amendReason} onChange={(e) => setAmendReason(e.target.value)} />
              <div className="flex gap-2">
                <Button className="flex-1" onClick={onAmend}>{locale === "ar" ? "حفظ التعديل" : "Save amendment"}</Button>
                <Button variant="ghost" onClick={() => setAmendId(null)}>{locale === "ar" ? "إلغاء" : "Cancel"}</Button>
              </div>
            </Card>
          </div>
        )}
      </div>
    </RequireLabModule>
  );
}
