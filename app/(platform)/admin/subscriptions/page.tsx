"use client";

import { useMemo } from "react";
import { PageHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/status-badge";
import { TableSkeleton } from "@/components/ui/dialog";
import { AdminCard, AdminKpi, PlanPill } from "@/components/layout/admin-ui";
import { ProgressBar, TrendBadge } from "@/components/ui/charts";
import { useClinics } from "@/lib/admin/use-clinics";
import { computeMetrics, STATUS_STYLES, fmtMoney, fmtDate } from "@/lib/admin/metrics";
import { PLANS } from "@/lib/types/database";
import type { PlanTier, SubscriptionStatus } from "@/lib/types/database";
import { useLocale } from "@/lib/i18n/locale";
import type { Messages } from "@/lib/i18n/messages";
import { Wallet, TrendingUp, AlertCircle, Users } from "lucide-react";

function tpl(s: string, vars: Record<string, string | number>) {
  return Object.entries(vars).reduce((acc, [k, v]) => acc.replaceAll(`{${k}}`, String(v)), s);
}

function subscriptionStatusLabel(status: SubscriptionStatus, t: Messages["admin"]) {
  const map: Record<SubscriptionStatus, string> = {
    active: t.active,
    trialing: t.trialing,
    past_due: t.pastDue,
    suspended: t.suspended,
    cancelled: t.cancelled,
  };
  return map[status];
}

export default function SubscriptionsPage() {
  const { t, locale } = useLocale();
  const { clinics, loading } = useClinics();
  const m = useMemo(() => computeMetrics(clinics), [clinics]);

  const planRows = useMemo(
    () =>
      (Object.keys(PLANS) as PlanTier[]).map((tier) => {
        const list = clinics.filter((c) => c.plan === tier);
        const paying = list.filter((c) => c.subscription_status === "active" || c.subscription_status === "past_due");
        return {
          tier,
          count: list.length,
          mrr: paying.reduce((s, c) => s + c.monthly_fee, 0),
        };
      }),
    [clinics],
  );

  const pastDue = useMemo(() => clinics.filter((c) => c.subscription_status === "past_due"), [clinics]);
  const billing = useMemo(
    () => [...clinics].sort((a, b) => b.monthly_fee - a.monthly_fee),
    [clinics],
  );

  return (
    <div>
      <PageHeader
        title={t.admin.subsTitle}
        description={t.admin.subsDesc}
        badge={<Badge variant="gold">{fmtMoney(m.mrr)}{t.admin.perMonth}</Badge>}
        dark
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <AdminKpi label={t.admin.monthlyRevenue} value={fmtMoney(m.mrr)} icon={Wallet} color="#10b981" trend={<TrendBadge value={8} />} />
        <AdminKpi label={t.admin.yearlyRevenue} value={fmtMoney(m.arr)} icon={TrendingUp} color="#06b6d4" hint={t.admin.mrrTimes12} />
        <AdminKpi
          label={t.admin.pastDueCount}
          value={pastDue.length}
          icon={AlertCircle}
          color="#f59e0b"
          hint={fmtMoney(pastDue.reduce((s, c) => s + c.monthly_fee, 0))}
        />
        <AdminKpi
          label={t.admin.seatsSold}
          value={m.seatsSold}
          icon={Users}
          color="#8b5cf6"
          hint={tpl(t.admin.activeUsers, { count: m.seatsUsed })}
        />
      </div>

      <div className="mb-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {planRows.map((p) => (
          <div key={p.tier} className="rounded-3xl border border-white/[0.06] bg-white/[0.03] p-5">
            <div className="mb-3 flex items-center justify-between">
              <PlanPill label={PLANS[p.tier].label} color={PLANS[p.tier].color} />
              <span className="text-xs text-slate-500">{tpl(t.admin.clinicCount, { count: p.count })}</span>
            </div>
            <p className="text-2xl font-black text-white">{fmtMoney(p.mrr)}</p>
            <p className="mb-3 text-xs text-slate-500">{PLANS[p.tier].price}{t.admin.perClinic}</p>
            <ProgressBar value={p.mrr} max={m.mrr || 1} color={PLANS[p.tier].color} dark />
            <ul className="mt-4 space-y-1">
              {PLANS[p.tier].features.slice(0, 3).map((f) => (
                <li key={f} className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <span className="h-1 w-1 rounded-full" style={{ background: PLANS[p.tier].color }} /> {f}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {pastDue.length > 0 && (
        <AdminCard title={t.admin.pastDueFollowup} icon={AlertCircle} className="mb-6 !border-amber-500/20 !bg-amber-500/[0.04]">
          <div className="space-y-2">
            {pastDue.map((c) => (
              <div key={c.id} className="flex items-center justify-between rounded-2xl border border-amber-500/10 bg-white/[0.02] px-4 py-3">
                <div>
                  <p className="font-bold text-white">{c.name}</p>
                  <p className="text-xs text-slate-500">{c.owner_name} · {c.city}</p>
                </div>
                <div className={locale === "ar" ? "text-left" : "text-right"}>
                  <p className="font-bold text-amber-400">{fmtMoney(c.monthly_fee)}</p>
                  <p className="text-xs text-slate-500">{tpl(t.admin.dueOn, { date: fmtDate(c.next_billing_date) })}</p>
                </div>
              </div>
            ))}
          </div>
        </AdminCard>
      )}

      <AdminCard title={t.admin.billingLog} icon={Wallet}>
        {loading ? <TableSkeleton /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5 text-start text-xs text-slate-500">
                  <th className="px-3 py-2 font-semibold">{t.admin.clinicCol}</th>
                  <th className="px-3 py-2 font-semibold">{t.admin.planCol}</th>
                  <th className="px-3 py-2 font-semibold">{t.admin.monthlyFeeCol}</th>
                  <th className="px-3 py-2 font-semibold">{t.admin.statusCol}</th>
                  <th className="px-3 py-2 font-semibold">{t.admin.nextBillingCol}</th>
                </tr>
              </thead>
              <tbody>
                {billing.map((c) => (
                  <tr key={c.id} className="border-b border-white/5 hover:bg-white/[0.02]">
                    <td className="px-3 py-3">
                      <p className="font-bold text-white">{c.name}</p>
                      <p className="text-xs text-slate-500">{c.city}</p>
                    </td>
                    <td className="px-3 py-3"><PlanPill label={PLANS[c.plan].label} color={PLANS[c.plan].color} /></td>
                    <td className="px-3 py-3 font-bold text-emerald-400">{fmtMoney(c.monthly_fee)}</td>
                    <td className="px-3 py-3">
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${STATUS_STYLES[c.subscription_status]}`}>
                        {subscriptionStatusLabel(c.subscription_status, t.admin)}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-xs text-slate-400">{fmtDate(c.next_billing_date)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>
    </div>
  );
}