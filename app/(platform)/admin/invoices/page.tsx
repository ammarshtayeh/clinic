"use client";

import { useEffect, useState } from "react";
import { FileText, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useLocale } from "@/lib/i18n/locale";
import { PageHeader, Card, StatCard } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { HelpTip } from "@/components/ui/help-tip";
import { toast } from "@/lib/toast-store";
import { uid } from "@/lib/mock/seed";
import { monthPeriod } from "@/lib/ops/performance";
import { fmtMoney } from "@/lib/admin/metrics";
import type { Clinic } from "@/lib/types/database";
import type { PlatformInvoice } from "@/lib/types/ops";

export default function AdminPlatformInvoicesPage() {
  const { locale } = useLocale();
  const ar = locale === "ar";
  const supabase = createClient();
  const [invoices, setInvoices] = useState<PlatformInvoice[]>([]);
  const [clinics, setClinics] = useState<Clinic[]>([]);

  const load = () => {
    Promise.all([
      supabase.from("platform_invoices").select("*").order("created_at", { ascending: false }),
      supabase.from("clinics").select("*"),
    ]).then(([inv, c]) => {
      setInvoices((inv.data ?? []) as PlatformInvoice[]);
      setClinics((c.data ?? []) as Clinic[]);
    });
  };
  useEffect(load, [supabase]);

  const generateMonth = async () => {
    const period = monthPeriod();
    const billable = clinics.filter((c) => c.subscription_status === "active" || c.subscription_status === "past_due");
    let n = 0;
    for (const c of billable) {
      const exists = invoices.some((i) => i.clinic_id === c.id && i.period === period);
      if (exists) continue;
      await supabase.from("platform_invoices").insert({
        id: uid("pinv"),
        clinic_id: c.id,
        clinic_name: c.name,
        invoice_number: `NX-${period.replace("-", "")}-${String(++n).padStart(4, "0")}`,
        period,
        plan: c.plan,
        seats: c.seats_total,
        amount: c.monthly_fee,
        status: "issued",
        issued_at: new Date().toISOString(),
        due_at: new Date(Date.now() + 14 * 86400000).toISOString(),
        paid_at: null,
        notes: ar ? "فاتورة اشتراك شهرية" : "Monthly subscription invoice",
        created_at: new Date().toISOString(),
      } satisfies PlatformInvoice);
    }
    toast.success(ar ? "تم إصدار فواتير الشهر" : "Monthly invoices issued");
    load();
  };

  const markPaid = async (id: string) => {
    await supabase.from("platform_invoices").update({ status: "paid", paid_at: new Date().toISOString() }).eq("id", id);
    load();
  };

  const outstanding = invoices.filter((i) => i.status === "issued" || i.status === "overdue").reduce((s, i) => s + i.amount, 0);
  const paid = invoices.filter((i) => i.status === "paid").reduce((s, i) => s + i.amount, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        dark
        title={ar ? "فواتير اشتراك العيادات" : "Clinic subscription invoices"}
        description={ar ? "إصدار وتحصيل فواتير المنصة ← العيادة" : "Issue & collect platform → clinic invoices"}
        action={
          <div className="flex gap-2">
            <HelpTip
              tipAr="ولّد فواتير الشهر لكل العيادات النشطة بنقرة واحدة — مثل أنظمة SaaS للعيادات."
              tipEn="Generate this month’s invoices for all active clinics in one click."
            />
            <Button size="sm" onClick={generateMonth}><Plus size={14} /> {ar ? "إصدار الشهر" : "Issue month"}</Button>
          </div>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard label={ar ? "محصّل" : "Collected"} value={fmtMoney(paid)} icon={<FileText size={22} />} glow="#10b981" />
        <StatCard label={ar ? "مستحق" : "Outstanding"} value={fmtMoney(outstanding)} icon={<FileText size={22} />} glow="#f59e0b" />
      </div>
      <Card dark title={ar ? "الفواتير" : "Invoices"}>
        <div className="space-y-2">
          {invoices.map((inv) => (
            <div key={inv.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/5 p-3">
              <div>
                <p className="font-bold text-white">{inv.invoice_number} · {inv.clinic_name}</p>
                <p className="text-xs text-slate-400">{inv.period} · {inv.plan} · {inv.amount} ₪ · {inv.status}</p>
              </div>
              {(inv.status === "issued" || inv.status === "overdue") && (
                <Button size="sm" onClick={() => markPaid(inv.id)}>{ar ? "تسجيل دفع" : "Mark paid"}</Button>
              )}
            </div>
          ))}
          {invoices.length === 0 && <p className="py-8 text-center text-sm text-slate-500">{ar ? "لا فواتير" : "No invoices"}</p>}
        </div>
      </Card>
    </div>
  );
}
