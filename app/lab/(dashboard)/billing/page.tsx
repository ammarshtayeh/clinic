"use client";

import { useEffect, useMemo, useState } from "react";
import { Printer, Banknote } from "lucide-react";
import { PageHeader, Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RequireLabModule } from "@/components/lab/auth/require-lab-module";
import { loadLabDb, recordPayment } from "@/lib/lab/store";
import { canManageBilling } from "@/lib/lab/permissions";
import type { LabInvoice, LabPatient, LabSession } from "@/lib/lab/types";
import { INVOICE_STATUS } from "@/lib/lab/labels";
import { useLocale } from "@/lib/i18n/locale";
import { toast } from "@/lib/toast-store";

export default function LabBillingPage() {
  const { locale, dir } = useLocale();
  const [invoices, setInvoices] = useState<LabInvoice[]>([]);
  const [patients, setPatients] = useState<LabPatient[]>([]);
  const [session, setSession] = useState<LabSession | null>(null);
  const [payId, setPayId] = useState<string | null>(null);
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<"cash" | "card" | "transfer" | "insurance">("cash");
  const [receipt, setReceipt] = useState<LabInvoice | null>(null);

  const refresh = () => {
    const db = loadLabDb();
    setInvoices(db.invoices);
    setPatients(db.patients);
    setSession(db.session);
  };
  useEffect(() => { refresh(); }, []);

  const patientMap = useMemo(() => Object.fromEntries(patients.map((p) => [p.id, p])), [patients]);
  const canBill = session ? canManageBilling(session.role) : false;

  const openPay = (inv: LabInvoice) => {
    if (!canBill) {
      toast.error(locale === "ar" ? "لا صلاحية للفوترة" : "No billing permission");
      return;
    }
    setPayId(inv.id);
    setAmount(String(Math.max(0, inv.patient_due - inv.paid_amount)));
  };

  const submitPay = () => {
    if (!payId) return;
    const n = Number(amount);
    if (!n || n <= 0) {
      toast.error(locale === "ar" ? "مبلغ غير صالح" : "Invalid amount");
      return;
    }
    const res = recordPayment(payId, n, method);
    if (!res) return;
    toast.success(locale === "ar"
      ? `إيصال ${res.payment.receipt_number}`
      : `Receipt ${res.payment.receipt_number}`);
    setReceipt(res.invoice);
    setPayId(null);
    refresh();
  };

  const printReceipt = (inv: LabInvoice) => {
    setReceipt(inv);
    setTimeout(() => window.print(), 100);
  };

  return (
    <RequireLabModule module="billing">
      <div className="space-y-6">
        <PageHeader
          title={locale === "ar" ? "الفوترة والإيصالات" : "Billing & receipts"}
          description={locale === "ar"
            ? "تسعير لكل تحليل، حالة الدفع، وطباعة الإيصال"
            : "Per-test pricing, payment status, and printable receipts"}
        />

        <div className="space-y-3 print:hidden">
          {invoices.map((inv) => {
            const p = patientMap[inv.patient_id];
            const st = INVOICE_STATUS[inv.status];
            const remaining = Math.max(0, inv.patient_due - inv.paid_amount);
            return (
              <Card key={inv.id} className="!p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold">{inv.invoice_number}</span>
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${st.tone}`}>
                        {locale === "ar" ? st.ar : st.en}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-semibold">{p?.full_name}</p>
                    <ul className="mt-2 space-y-0.5 text-xs text-slate-600 dark:text-slate-300">
                      {inv.lines.map((l) => (
                        <li key={l.code} className="flex justify-between gap-6">
                          <span>{locale === "ar" ? l.name_ar : l.name_en}</span>
                          <span className="font-mono">{l.price} ₪</span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-2 text-sm">
                      <span className="text-slate-500">{locale === "ar" ? "الإجمالي" : "Subtotal"}:</span>{" "}
                      <strong>{inv.subtotal} ₪</strong>
                      {" · "}
                      <span className="text-slate-500">{locale === "ar" ? "تأمين" : "Insurance"}:</span>{" "}
                      {inv.insurance_cover} ₪
                      {" · "}
                      <span className="text-slate-500">{locale === "ar" ? "المتبقي" : "Due"}:</span>{" "}
                      <strong className={remaining > 0 ? "text-amber-700" : "text-emerald-700"}>{remaining} ₪</strong>
                    </p>
                    {inv.payments.length > 0 && (
                      <p className="mt-1 text-[11px] text-slate-500">
                        {inv.payments.map((pay) => `${pay.receipt_number} ${pay.amount}₪`).join(" · ")}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {remaining > 0 && canBill && (
                      <Button size="sm" onClick={() => openPay(inv)}>
                        <Banknote size={14} /> {locale === "ar" ? "تسجيل دفع" : "Take payment"}
                      </Button>
                    )}
                    <Button size="sm" variant="ghost" onClick={() => printReceipt(inv)}>
                      <Printer size={14} /> {locale === "ar" ? "إيصال" : "Receipt"}
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {payId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 print:hidden">
            <Card className="w-full max-w-md !p-5 space-y-3">
              <h3 className="font-display font-black">{locale === "ar" ? "تسجيل دفعة" : "Record payment"}</h3>
              <Input label={locale === "ar" ? "المبلغ" : "Amount"} value={amount} onChange={(e) => setAmount(e.target.value)} dir="ltr" />
              <label className="block text-sm font-semibold">
                {locale === "ar" ? "الطريقة" : "Method"}
                <select className="mt-1 w-full rounded-xl border px-3 py-2" value={method} onChange={(e) => setMethod(e.target.value as typeof method)}>
                  <option value="cash">{locale === "ar" ? "نقداً" : "Cash"}</option>
                  <option value="card">{locale === "ar" ? "بطاقة" : "Card"}</option>
                  <option value="transfer">{locale === "ar" ? "تحويل" : "Transfer"}</option>
                  <option value="insurance">{locale === "ar" ? "تأمين" : "Insurance"}</option>
                </select>
              </label>
              <div className="flex gap-2">
                <Button className="flex-1" onClick={submitPay}>{locale === "ar" ? "تأكيد" : "Confirm"}</Button>
                <Button variant="ghost" onClick={() => setPayId(null)}>{locale === "ar" ? "إلغاء" : "Cancel"}</Button>
              </div>
            </Card>
          </div>
        )}

        {receipt && (
          <Card className="lab-receipt mx-auto max-w-md !p-6">
            <div dir={dir}>
            <style>{`
              @media print {
                body * { visibility: hidden !important; }
                .lab-receipt, .lab-receipt * { visibility: visible !important; }
                .lab-receipt { position: absolute; inset: 0; }
                .print\\:hidden { display: none !important; }
              }
            `}</style>
            <h2 className="font-display text-center text-lg font-black">
              {locale === "ar" ? "إيصال دفع مختبري" : "Lab payment receipt"}
            </h2>
            <p className="mt-1 text-center text-xs text-slate-500">{receipt.invoice_number}</p>
            <p className="mt-3 text-sm font-bold">{patientMap[receipt.patient_id]?.full_name}</p>
            <ul className="mt-3 space-y-1 border-y py-3 text-sm">
              {receipt.lines.map((l) => (
                <li key={l.code} className="flex justify-between">
                  <span>{locale === "ar" ? l.name_ar : l.name_en}</span>
                  <span>{l.price} ₪</span>
                </li>
              ))}
            </ul>
            <div className="mt-3 space-y-1 text-sm">
              <div className="flex justify-between"><span>{locale === "ar" ? "الإجمالي" : "Total"}</span><strong>{receipt.subtotal} ₪</strong></div>
              <div className="flex justify-between"><span>{locale === "ar" ? "مدفوع" : "Paid"}</span><strong>{receipt.paid_amount} ₪</strong></div>
            </div>
            {receipt.payments[0] && (
              <p className="mt-4 text-center font-mono text-xs">
                {receipt.payments[0].receipt_number} · {receipt.payments[0].method}
              </p>
            )}
            <div className="mt-4 print:hidden text-center">
              <Button size="sm" onClick={() => window.print()}><Printer size={14} /> {locale === "ar" ? "طباعة" : "Print"}</Button>
              <Button size="sm" variant="ghost" className="ms-2" onClick={() => setReceipt(null)}>{locale === "ar" ? "إغلاق" : "Close"}</Button>
            </div>
            </div>
          </Card>
        )}
      </div>
    </RequireLabModule>
  );
}
