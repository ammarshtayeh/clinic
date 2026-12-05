"use client";

import { useEffect, useState } from "react";
import { CreditCard, Printer } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useClinic } from "@/lib/hooks/use-clinic";
import { useLocale } from "@/lib/i18n/locale";
import { PageHeader, Card, StatCard } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { HelpTip } from "@/components/ui/help-tip";
import { getPlanLimits, planLabel, daysLeftInTrial } from "@/lib/subscriptions/service";
import { PLANS } from "@/lib/types/database";
import type { PlatformInvoice } from "@/lib/types/ops";
import { toast } from "@/lib/toast-store";

export default function SubscriptionPage() {
  const { clinic, refresh } = useClinic();
  const { locale } = useLocale();
  const ar = locale === "ar";
  const supabase = createClient();
  const [invoices, setInvoices] = useState<PlatformInvoice[]>([]);

  const load = () => {
    if (!clinic) return;
    supabase.from("platform_invoices").select("*").eq("clinic_id", clinic.id).order("created_at", { ascending: false })
      .then(({ data }) => setInvoices((data ?? []) as PlatformInvoice[]));
  };
  useEffect(load, [clinic, supabase]);

  if (!clinic) return <div className="py-16 text-center text-muted-brand">{ar ? "جاري التحميل..." : "Loading..."}</div>;

  const limits = getPlanLimits(clinic.plan);
  const trialDays = daysLeftInTrial(clinic);

  const pay = async (inv: PlatformInvoice) => {
    await supabase.from("platform_invoices").update({ status: "paid", paid_at: new Date().toISOString() }).eq("id", inv.id);
    toast.success(ar ? "تم تسجيل الدفع (تجريبي)" : "Payment recorded (demo)");
    load();
    refresh();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={ar ? "اشتراك العيادة مع المنصة" : "Clinic ↔ platform subscription"}
        description={ar ? "فواتير NEXCLIN الشهرية والحدود" : "NEXCLIN monthly invoices and plan limits"}
        action={
          <HelpTip
            tipAr="هذه فواتير الاشتراك بين عيادتك ومنصة NEXCLIN — منفصلة عن فواتير المرضى."
            tipEn="These are subscription invoices between your clinic and NEXCLIN — separate from patient invoices."
          />
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={ar ? "الخطة" : "Plan"} value={planLabel(clinic.plan)} icon={<CreditCard size={22} />} glow="#0B3D56" />
        <StatCard label={ar ? "الرسوم الشهرية" : "Monthly fee"} value={`${clinic.monthly_fee} ₪`} icon={<CreditCard size={22} />} glow="#00C2CB" />
        <StatCard label={ar ? "المقاعد" : "Seats"} value={`${clinic.seats_used}/${clinic.seats_total}`} icon={<CreditCard size={22} />} glow="#8b5cf6" />
        <StatCard
          label={ar ? "الحالة" : "Status"}
          value={clinic.subscription_status}
          icon={<CreditCard size={22} />}
          glow={clinic.subscription_status === "past_due" ? "#f59e0b" : "#10b981"}
        />
      </div>

      <Card title={ar ? "حدود الخطة" : "Plan limits"}>
        <ul className="grid gap-2 text-sm sm:grid-cols-2">
          <li className="rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-900">{ar ? "مقاعد" : "Seats"}: <strong>{limits.seats}</strong></li>
          <li className="rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-900">{ar ? "مرضى" : "Patients"}: <strong>{limits.patients ?? (ar ? "غير محدود" : "Unlimited")}</strong></li>
          <li className="rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-900">Storage: <strong>{limits.storageMb} MB</strong></li>
          {trialDays != null && (
            <li className="rounded-xl bg-amber-50 px-3 py-2 text-amber-900">{ar ? `التجربة: ${trialDays} يوم` : `Trial: ${trialDays} days left`}</li>
          )}
        </ul>
        <div className="mt-4 flex flex-wrap gap-2">
          {(Object.keys(PLANS) as (keyof typeof PLANS)[]).filter((p) => p !== "trial").map((tier) => (
            <button
              key={tier}
              type="button"
              className={`rounded-xl border px-3 py-2 text-xs font-bold ${clinic.plan === tier ? "border-cyan-500 bg-cyan-50 text-cyan-900" : "border-slate-200"}`}
              onClick={async () => {
                await supabase.from("clinics").update({
                  plan: tier,
                  monthly_fee: PLANS[tier].price,
                  seats_total: PLANS[tier].seats,
                  subscription_status: "active",
                }).eq("id", clinic.id);
                toast.success(ar ? `تم الترقية إلى ${PLANS[tier].label}` : `Upgraded to ${PLANS[tier].label}`);
                refresh();
              }}
            >
              {PLANS[tier].label} · {PLANS[tier].price}₪
            </button>
          ))}
        </div>
      </Card>

      <Card
        title={ar ? "فواتير المنصة" : "Platform invoices"}
        action={<Button size="sm" variant="ghost" onClick={() => window.print()}><Printer size={14} /></Button>}
      >
        {invoices.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-brand">{ar ? "لا فواتير بعد" : "No invoices yet"}</p>
        ) : (
          <div className="space-y-2">
            {invoices.map((inv) => (
              <div key={inv.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 p-3">
                <div>
                  <p className="font-bold text-heading">{inv.invoice_number}</p>
                  <p className="text-xs text-muted-brand">{inv.period} · {inv.plan} · {inv.amount} ₪ · {inv.status}</p>
                </div>
                {inv.status !== "paid" && inv.status !== "void" && (
                  <Button size="sm" onClick={() => pay(inv)}>{ar ? "دفع" : "Pay"}</Button>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
