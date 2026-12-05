"use client";

import { useMemo } from "react";
import { PageHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/status-badge";
import { TableSkeleton } from "@/components/ui/dialog";
import { AdminCard } from "@/components/layout/admin-ui";
import { useClinics } from "@/lib/admin/use-clinics";
import { fmtDate } from "@/lib/admin/metrics";
import { PLANS } from "@/lib/types/database";
import type { Clinic } from "@/lib/types/database";
import { useLocale } from "@/lib/i18n/locale";
import type { Messages } from "@/lib/i18n/messages";
import {
  Building2, CreditCard, PowerOff, Clock, UserPlus, Wallet, type LucideIcon,
} from "lucide-react";
import { AuditLogPanel } from "@/components/srs/audit-log-panel";

interface Event {
  id: string;
  icon: LucideIcon;
  color: string;
  title: string;
  meta: string;
  at: string;
}

function tpl(s: string, vars: Record<string, string | number>) {
  return Object.entries(vars).reduce((acc, [k, v]) => acc.replaceAll(`{${k}}`, String(v)), s);
}

function buildEvents(clinics: Clinic[], t: Messages["admin"]): Event[] {
  const events: Event[] = [];
  clinics.forEach((c) => {
    events.push({
      id: `${c.id}-signup`,
      icon: UserPlus,
      color: "#06b6d4",
      title: tpl(t.eventNewClinic, { name: c.name }),
      meta: `${c.owner_name ?? "—"} · ${c.city} · ${tpl(t.eventMetaPlan, { plan: PLANS[c.plan].label })}`,
      at: c.created_at,
    });
    if (c.subscription_status === "active" && c.plan !== "trial") {
      events.push({
        id: `${c.id}-pay`,
        icon: Wallet,
        color: "#10b981",
        title: tpl(t.eventPayment, { name: c.name }),
        meta: `${PLANS[c.plan].price}₪ · ${tpl(t.eventMetaPlan, { plan: PLANS[c.plan].label })}`,
        at: c.last_active_at ?? c.created_at,
      });
    }
    if (c.subscription_status === "past_due") {
      events.push({
        id: `${c.id}-due`,
        icon: CreditCard,
        color: "#f59e0b",
        title: tpl(t.eventRenewalFailed, { name: c.name }),
        meta: tpl(t.eventDue, { amount: PLANS[c.plan].price }),
        at: c.next_billing_date ?? c.created_at,
      });
    }
    if (c.subscription_status === "suspended") {
      events.push({
        id: `${c.id}-susp`,
        icon: PowerOff,
        color: "#f43f5e",
        title: tpl(t.eventSuspended, { name: c.name }),
        meta: `${c.city} · ${tpl(t.eventLastActive, { date: fmtDate(c.last_active_at) })}`,
        at: c.last_active_at ?? c.created_at,
      });
    }
  });
  return events.sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());
}

export default function ActivityPage() {
  const { t } = useLocale();
  const { clinics, loading } = useClinics();
  const events = useMemo(() => buildEvents(clinics, t.admin), [clinics, t.admin]);

  return (
    <div>
      <PageHeader
        title={t.admin.activityTitle}
        description={t.admin.activityDesc}
        badge={<Badge variant="gold">{tpl(t.admin.eventsCount, { count: events.length })}</Badge>}
        dark
      />

      <AdminCard title={t.admin.recentEvents} icon={Clock}>
        {loading ? <TableSkeleton /> : (
          <div className="relative space-y-1">
            <span className="absolute bottom-2 right-[19px] top-2 w-px bg-white/5" />
            {events.map((e) => {
              const Icon = e.icon;
              return (
                <div key={e.id} className="relative flex items-start gap-4 rounded-2xl px-2 py-3 transition hover:bg-white/[0.02]">
                  <span
                    className="z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-4 border-[#0a0f18]"
                    style={{ background: `${e.color}22`, color: e.color }}
                  >
                    <Icon size={16} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-white">{e.title}</p>
                    <p className="text-xs text-slate-500">{e.meta}</p>
                  </div>
                  <span className="shrink-0 text-xs text-slate-600">{fmtDate(e.at)}</span>
                </div>
              );
            })}
          </div>
        )}
      </AdminCard>

      <p className="mt-4 flex items-center gap-2 text-xs text-slate-600">
        <Building2 size={13} /> {t.admin.activityMockNote}
      </p>

      <div className="mt-6">
        <AuditLogPanel />
      </div>
    </div>
  );
}