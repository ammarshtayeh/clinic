"use client";

import { useEffect, useMemo, useState } from "react";
import { PageHeader, Card, StatCard } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { loadLabDb, updateInvoice } from "@/lib/lab/store";
import type { LabInvoice, LabPatient } from "@/lib/lab/types";
import { INVOICE_STATUS } from "@/lib/lab/labels";
import { useLocale } from "@/lib/i18n/locale";
import { toast } from "@/lib/toast-store";
import { Receipt, ShieldCheck, Wallet } from "lucide-react";

export default function LabBillingPage() {
  const { locale } = useLocale();
  const [invoices, setInvoices] = useState<LabInvoice[]>([]);
  const [patients, setPatients] = useState<LabPatient[]>([]);

  const refresh = () => {
    const db = loadLabDb();
    setInvoices(db.invoices);
    setPatients(db.patients);
  };
  useEffect(() => { refresh(); }, []);

  const patientMap = useMemo(() => Object.fromEntries(patients.map((p) => [p.id, p])), [patients]);
  const totals = useMemo(() => ({
    due: invoices.reduce((s, i) => s + i.patient_due, 0),
    insurance: invoices.reduce((s, i) => s + i.insurance_cover, 0),
    paid: invoices.filter((i) => i.status === "paid").reduce((s, i) => s + i.subtotal, 0),
  }), [invoices]);

  const markPaid = (id: string) => {
    updateInvoice(id, { status: "paid", patient_due: 0 });
    toast.success(locale === "ar" ? "تم تسجيل الدفع" : "Marked as paid");
    refresh();
  };

  const approveInsurance = (id: string) => {
    const inv = invoices.find((i) => i.id === id);
    if (!inv) return;
    updateInvoice(id, {
      status: inv.patient_due > 0 ? "partial" : "paid",
    });
    toast.success(locale === "ar" ? "تم اعتماد مطالبة التأمين" : "Insurance claim approved");
    refresh();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={locale === "ar" ? "الفوترة والتأمين" : "Billing & insurance"}
        description={locale === "ar" ? "فواتير الطلبات والمدفوعات والجهات المؤمّنة" : "Order invoices, payments, and payers"}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label={locale === "ar" ? "مستحق على المريض" : "Patient due"} value={`${totals.due} ₪`} icon={<Wallet size={22} />} glow="#f59e0b" />
        <StatCard label={locale === "ar" ? "تغطية تأمين" : "Insurance cover"} value={`${totals.insurance} ₪`} icon={<ShieldCheck size={22} />} glow="#8b5cf6" />
        <StatCard label={locale === "ar" ? "محصّل" : "Collected"} value={`${totals.paid} ₪`} icon={<Receipt size={22} />} glow="#0d9488" />
      </div>

      <Card>
        <div className="space-y-3">
          {invoices.map((inv) => {
            const p = patientMap[inv.patient_id];
            const st = INVOICE_STATUS[inv.status];
            return (
              <div key={inv.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[color:var(--line)] p-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-bold">{inv.invoice_number}</span>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${st.tone}`}>{locale === "ar" ? st.ar : st.en}</span>
                  </div>
                  <p className="mt-1 text-sm font-bold text-heading">{p?.full_name}</p>
                  <p className="text-xs text-muted-brand">{inv.payer} · {inv.issued_at}</p>
                </div>
                <div className="text-end">
                  <p className="text-xs text-muted-brand">{locale === "ar" ? "الإجمالي" : "Subtotal"} <span dir="ltr">{inv.subtotal} ₪</span></p>
                  <p className="text-xs text-muted-brand">{locale === "ar" ? "تأمين" : "Insurance"} <span dir="ltr">{inv.insurance_cover} ₪</span></p>
                  <p className="font-display text-lg font-black text-heading" dir="ltr">{inv.patient_due} ₪</p>
                  <div className="mt-2 flex justify-end gap-2">
                    {inv.status === "insurance_pending" && (
                      <Button size="sm" variant="ghost" onClick={() => approveInsurance(inv.id)}>
                        {locale === "ar" ? "اعتماد تأمين" : "Approve insurance"}
                      </Button>
                    )}
                    {inv.status !== "paid" && inv.patient_due > 0 && (
                      <Button size="sm" onClick={() => markPaid(inv.id)}>
                        {locale === "ar" ? "تسجيل دفع" : "Record payment"}
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
