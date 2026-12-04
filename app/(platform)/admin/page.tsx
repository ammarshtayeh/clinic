"use client";

import { useMemo } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { ar, enUS } from "date-fns/locale";
import { PageHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/status-badge";
import { TableSkeleton } from "@/components/ui/dialog";
import { Donut, MiniBars, Sparkline, TrendBadge } from "@/components/ui/charts";
import { AdminCard, AdminKpi, PlanPill } from "@/components/layout/admin-ui";
import { useClinics } from "@/lib/admin/use-clinics";
import {
  computeMetrics, planDistribution, revenueByPlan, specialtyDistribution, STATUS_STYLES, daysUntil, fmtMoney, fmtDate,
} from "@/lib/admin/metrics";
import { PLANS } from "@/lib/types/database";
import type { SubscriptionStatus } from "@/lib/types/database";
import { getSpecialty } from "@/lib/specialties/registry";
import { BRAND } from "@/lib/brand";
import { useLocale } from "@/lib/i18n/locale";
import type { Messages } from "@/lib/i18n/messages";
import {
  Building2, Wallet, Users, AlertTriangle, Clock, ArrowLeft, TrendingUp, Stethoscope,
} from "lucide-react";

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

export default function AdminDashboardPage() {
  const { t, locale } = useLocale();
  const { clinics, loading } = useClinics();
  const dateLocale = locale === "ar" ? ar : enUS;

  const m = useMemo(() => computeMetrics(clinics), [clinics]);
  const plans = useMemo(() => planDistribution(clinics), [clinics]);
  const revPlan = useMemo(() => revenueByPlan(clinics), [clinics]);
  const bySpecialty = useMemo(
    () =>
      specialtyDistribution(clinics)
        .filter((s) => s.value > 0)
        .map((s) => ({
          ...s,
          label: locale === "ar" ? getSpecialty(s.code).short_ar : getSpecialty(s.code).label_en,
        })),
    [clinics, locale],
  );

  const signups = useMemo(() => {
    const now = new Date();
    const buckets: { label: string; value: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const next = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
      const count = clinics.filter((c) => {
        const created = new Date(c.created_at);
        return created >= d && created < next;
      }).length;
      buckets.push({ label: format(d, "MMM", { locale: dateLocale }), value: count });
    }
    return buckets;
  }, [clinics, dateLocale]);

  const revenueTrend = useMemo(() => {
    let base = Math.max(400, m.mrr * 0.55);
    return Array.from({ length: 8 }, () => {
      base *= 1 + (0.06 + Math.random() * 0.05);
      return Math.round(base);
    }).concat(m.mrr);
  }, [m.mrr]);

  const attention = useMemo(() => {
    const list: { clinic: typeof clinics[number]; reason: string; tone: string }[] = [];
    clinics.forEach((c) => {
      if (c.subscription_status === "past_due") list.push({ clinic: c, reason: t.admin.pastDueReason, tone: "text-amber-400" });
      else if (c.subscription_status === "suspended") list.push({ clinic: c, reason: t.admin.suspendedReason, tone: "text-rose-400" });
      else if (c.subscription_status === "trialing") {
        const d = daysUntil(c.trial_ends_at);
        if (d !== null) list.push({ clinic: c, reason: tpl(t.admin.trialEndsIn, { days: d }), tone: "text-cyan-400" });
      }
    });
    return list;
  }, [clinics, t.admin]);

  const topClinics = useMemo(
    () => [...clinics].sort((a, b) => b.monthly_fee - a.monthly_fee).slice(0, 5),
    [clinics],
  );

  return (
    <div>
      <PageHeader
        title={t.admin.navDashboard}
        description={tpl(t.admin.overviewDesc, { brand: BRAND.name })}
        badge={<Badge variant="gold">{t.admin.platformConsole}</Badge>}
        dark
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <AdminKpi
          label={t.admin.totalClinics}
          value={m.total}
          icon={Building2}
          color="#f59e0b"
          hint={tpl(t.admin.activeHint, { active: m.active, trialing: m.trialing })}
          trend={<TrendBadge value={12} />}
        />
        <AdminKpi
          label={t.admin.mrr}
          value={fmtMoney(m.mrr)}
          icon={Wallet}
          color="#10b981"
          hint={tpl(t.admin.yearly, { amount: fmtMoney(m.arr) })}
          trend={<TrendBadge value={8} />}
        />
        <AdminKpi
          label={t.admin.seatsSold}
          value={m.seatsSold.toLocaleString(locale === "ar" ? "ar" : "en-US")}
          icon={Users}
          color="#06b6d4"
          hint={tpl(t.admin.patientsHint, {
            users: m.seatsUsed.toLocaleString(locale === "ar" ? "ar" : "en-US"),
            patients: m.totalPatients.toLocaleString(locale === "ar" ? "ar" : "en-US"),
          })}
        />
        <AdminKpi
          label={t.admin.activeSpecialties}
          value={bySpecialty.length}
          icon={Stethoscope}
          color="#8b5cf6"
          hint={tpl(t.admin.appts30d, { count: m.appointments30d.toLocaleString(locale === "ar" ? "ar" : "en-US") })}
        />
      </div>

      <div className="mb-6 grid gap-4 lg:grid-cols-3">
        <AdminCard title={t.admin.revenueGrowth} subtitle={t.admin.lastMonths} icon={TrendingUp} className="lg:col-span-2">
          <div className="mb-4 flex items-end gap-3">
            <p className="text-3xl font-black text-white">{fmtMoney(m.mrr)}</p>
            <TrendBadge value={8} />
          </div>
          <Sparkline data={revenueTrend} color="#10b981" height={70} />
          <div className="mt-5 border-t border-white/5 pt-4">
            <p className="mb-3 text-xs font-bold text-slate-500">{t.admin.newClinicsMonthly}</p>
            <MiniBars data={signups} color="#f59e0b" height={110} dark />
          </div>
        </AdminCard>

        <AdminCard title={t.admin.specialtyDist} subtitle={t.admin.specialtyDistSub}>
          <Donut
            segments={bySpecialty}
            centerValue={m.total}
            centerLabel={t.admin.clinicUnit}
            dark
          />
          <div className="mt-5 border-t border-white/5 pt-4">
            <p className="mb-3 text-xs font-bold text-slate-500">{t.admin.plansRevenue}</p>
            <div className="space-y-2">
              {revPlan.map((r) => (
                <div key={r.label} className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-slate-300">
                    <span className="h-2 w-2 rounded-full" style={{ background: r.color }} />
                    {r.label}
                  </span>
                  <span className="font-bold text-white">{fmtMoney(r.value)}</span>
                </div>
              ))}
              {plans.filter((p) => p.value > 0).length === 0 && (
                <p className="text-xs text-slate-500">{t.admin.noDataYet}</p>
              )}
            </div>
          </div>
        </AdminCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <AdminCard
          title={t.admin.needsAttention}
          subtitle={tpl(t.admin.attentionClinics, { count: attention.length })}
          icon={AlertTriangle}
          action={<Link href="/admin/clinics" className="text-xs font-bold text-amber-400 hover:underline">{t.admin.viewAll}</Link>}
        >
          {loading ? <TableSkeleton rows={3} /> : attention.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">{t.admin.allOk}</p>
          ) : (
            <div className="space-y-2">
              {attention.map(({ clinic, reason, tone }) => (
                <Link
                  key={clinic.id}
                  href="/admin/clinics"
                  className="flex items-center justify-between rounded-2xl border border-white/5 bg-white/[0.02] px-4 py-3 transition hover:bg-white/[0.05]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-white">{clinic.name}</p>
                    <p className="text-xs text-slate-500">{clinic.city}</p>
                  </div>
                  <span className={`flex items-center gap-1 text-xs font-semibold ${tone}`}>
                    <Clock size={12} />
                    {reason}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </AdminCard>

        <AdminCard
          title={t.admin.topRevenueClinics}
          icon={Building2}
          className="lg:col-span-2"
          action={<Link href="/admin/clinics" className="text-xs font-bold text-amber-400 hover:underline">{t.admin.manageClinics}</Link>}
        >
          {loading ? <TableSkeleton rows={5} /> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/5 text-start text-xs text-slate-500">
                    <th className="px-3 py-2 font-semibold">{t.admin.clinicCol}</th>
                    <th className="px-3 py-2 font-semibold">{t.admin.planCol}</th>
                    <th className="px-3 py-2 font-semibold">{t.admin.patients}</th>
                    <th className="px-3 py-2 font-semibold">{t.admin.statusCol}</th>
                    <th className="px-3 py-2 font-semibold">{t.admin.revenueCol}</th>
                  </tr>
                </thead>
                <tbody>
                  {topClinics.map((c) => (
                    <tr key={c.id} className="border-b border-white/5 hover:bg-white/[0.02]">
                      <td className="px-3 py-3">
                        <p className="font-bold text-white">{c.name}</p>
                        <p className="text-xs text-slate-500">
                          {c.city} · {locale === "ar" ? getSpecialty(c.specialty).short_ar : getSpecialty(c.specialty).label_en}
                        </p>
                      </td>
                      <td className="px-3 py-3"><PlanPill label={PLANS[c.plan].label} color={PLANS[c.plan].color} /></td>
                      <td className="px-3 py-3 text-slate-400">{c.patients_count}</td>
                      <td className="px-3 py-3">
                        <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${STATUS_STYLES[c.subscription_status]}`}>
                          {subscriptionStatusLabel(c.subscription_status, t.admin)}
                        </span>
                      </td>
                      <td className="px-3 py-3 font-bold text-emerald-400">{fmtMoney(c.monthly_fee)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <Link
            href="/admin/subscriptions"
            className="mt-4 flex items-center justify-center gap-2 rounded-2xl border border-white/5 py-2.5 text-sm font-semibold text-slate-300 transition hover:bg-white/5"
          >
            {t.admin.billingDetails} <ArrowLeft size={16} className={locale === "en" ? "rotate-180" : undefined} />
          </Link>
        </AdminCard>
      </div>

      <p className="mt-6 text-xs text-slate-600">
        {tpl(t.admin.lastUpdated, { date: fmtDate(new Date().toISOString()) })} · {t.admin.demoDataFooter}
      </p>
    </div>
  );
}