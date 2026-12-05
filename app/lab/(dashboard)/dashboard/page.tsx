"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { FlaskConical, FileCheck2, Users, Package, ArrowLeft, ArrowRight, AlertTriangle } from "lucide-react";
import { Card, PageHeader, StatCard } from "@/components/ui/card";
import { LAB_BRAND } from "@/lib/lab/brand";
import { LAB_NAV } from "@/lib/lab/registry";
import { getSession, loadLabDb, tatStatus, updateOrder } from "@/lib/lab/store";
import { HelpTip } from "@/components/ui/help-tip";
import { Button } from "@/components/ui/button";
import { toast } from "@/lib/toast-store";
import type { LabOrderStatus } from "@/lib/lab/types";
import { canAccessModule } from "@/lib/lab/permissions";
import { ORDER_STATUS, STOCK_STATUS } from "@/lib/lab/labels";
import { useLocale } from "@/lib/i18n/locale";

export default function LabDashboardPage() {
  const { locale } = useLocale();
  const Arrow = locale === "ar" ? ArrowLeft : ArrowRight;
  const [tick, setTick] = useState(0);

  useEffect(() => {
    loadLabDb();
    setTick(1);
  }, []);

  const db = useMemo(() => loadLabDb(), [tick]);
  const session = useMemo(() => getSession(), [tick]);
  const today = new Date().toISOString().slice(0, 10);
  const ordersToday = db.orders.filter((o) => o.ordered_at.startsWith(today) || o.ordered_at === today).length;
  const resultsReady = db.results.filter((r) => r.status === "validated" || r.status === "signed_off" || r.status === "released").length;
  const newPatients = db.patients.length;
  const stockAlerts = db.inventory.filter((i) => i.status === "low" || i.status === "expired").length;
  const tatRisk = db.orders.filter((o) => tatStatus(o) !== "ok").length;
  const pendingSamples = db.samples.filter((s) => s.status === "pending_collection" || s.status === "collected").length;

  const stats = [
    { label: locale === "ar" ? "طلبات اليوم" : "Orders today", value: ordersToday || db.orders.length, icon: <FlaskConical size={22} />, glow: "#0d9488" },
    { label: locale === "ar" ? "نتائج جاهزة" : "Results ready", value: resultsReady, icon: <FileCheck2 size={22} />, glow: "#14b8a6" },
    { label: locale === "ar" ? "المراجعون" : "Patients", value: newPatients, icon: <Users size={22} />, glow: "#00C2CB" },
    { label: locale === "ar" ? `TAT ${tatRisk} · عينات ${pendingSamples}` : `TAT ${tatRisk} · samples ${pendingSamples}`, value: stockAlerts, icon: <Package size={22} />, glow: "#f59e0b" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={locale === "ar" ? "لوحة المختبر" : "Lab dashboard"}
        description={locale === "ar" ? LAB_BRAND.description : LAB_BRAND.descriptionEn}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <StatCard key={s.label} label={s.label} value={s.value} icon={s.icon} glow={s.glow} />
        ))}
      </div>

      {/* Orchard Harvest–style worklist: advance order with one click */}
      <Card
        title={locale === "ar" ? "قائمة العمل — مسار الطلب" : "Worklist — order pipeline"}
        action={
          <HelpTip
            tipAr="اضغط «تقديم» لنقل الطلب للخطوة التالية: طلب → جمع → استلام → معالجة → تحقق → مكتمل."
            tipEn="Tap Advance to move the order: ordered → collected → accessioned → processing → validation → done."
          />
        }
      >
        <div className="space-y-2">
          {db.orders.filter((o) => o.status !== "completed" && o.status !== "cancelled").slice(0, 6).map((o) => {
            const p = db.patients.find((x) => x.id === o.patient_id);
            const st = ORDER_STATUS[o.status];
            const pipeline: LabOrderStatus[] = ["ordered", "collected", "accessioned", "processing", "awaiting_validation", "completed"];
            const idx = pipeline.indexOf(o.status);
            const next = idx >= 0 && idx < pipeline.length - 1 ? pipeline[idx + 1] : null;
            return (
              <div key={o.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[color:var(--line)] px-3 py-2 text-sm">
                <div>
                  <p className="font-bold text-heading">{p?.full_name}</p>
                  <p className="font-mono text-[11px] text-muted-brand">{o.order_number} · {locale === "ar" ? st.ar : st.en}</p>
                </div>
                {next && (
                  <Button
                    size="sm"
                    onClick={() => {
                      updateOrder(o.id, { status: next });
                      toast.success(locale === "ar" ? `→ ${ORDER_STATUS[next].ar}` : `→ ${ORDER_STATUS[next].en}`);
                      setTick((n) => n + 1);
                    }}
                  >
                    {locale === "ar" ? "تقديم" : "Advance"}
                  </Button>
                )}
              </div>
            );
          })}
          {db.orders.every((o) => o.status === "completed" || o.status === "cancelled") && (
            <p className="py-4 text-center text-sm text-muted-brand">{locale === "ar" ? "لا طلبات مفتوحة" : "No open orders"}</p>
          )}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href="/lab/orders"><Button size="sm" variant="ghost">{locale === "ar" ? "طلب جديد" : "New order"}</Button></Link>
          <Link href="/lab/results"><Button size="sm" variant="ghost">{locale === "ar" ? "النتائج" : "Results"}</Button></Link>
          <Link href="/lab/samples"><Button size="sm" variant="ghost">{locale === "ar" ? "العينات" : "Samples"}</Button></Link>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title={locale === "ar" ? "آخر الطلبات" : "Latest orders"}>
          <ul className="space-y-2">
            {db.orders.slice(0, 4).map((o) => {
              const p = db.patients.find((x) => x.id === o.patient_id);
              const st = ORDER_STATUS[o.status];
              return (
                <li key={o.id} className="flex items-center justify-between rounded-xl border border-[color:var(--line)] px-3 py-2 text-sm">
                  <div>
                    <p className="font-bold text-heading">{p?.full_name}</p>
                    <p className="font-mono text-[11px] text-muted-brand">{o.order_number}</p>
                  </div>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${st.tone}`}>
                    {locale === "ar" ? st.ar : st.en}
                  </span>
                </li>
              );
            })}
          </ul>
          <Link href="/lab/orders" className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-teal-700 dark:text-teal-300">
            {locale === "ar" ? "كل الطلبات" : "All orders"} <Arrow size={12} />
          </Link>
        </Card>

        <Card title={locale === "ar" ? "تنبيهات المخزون" : "Inventory alerts"}>
          <ul className="space-y-2">
            {db.inventory.filter((i) => i.status !== "ok").slice(0, 4).map((i) => {
              const st = STOCK_STATUS[i.status];
              return (
                <li key={i.id} className="flex items-center justify-between rounded-xl border border-[color:var(--line)] px-3 py-2 text-sm">
                  <div className="flex items-center gap-2">
                    <AlertTriangle size={14} className="text-amber-500" />
                    <span className="font-bold text-heading">{locale === "ar" ? i.name_ar : i.name_en}</span>
                  </div>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${st.tone}`}>
                    {locale === "ar" ? st.ar : st.en}
                  </span>
                </li>
              );
            })}
            {db.inventory.every((i) => i.status === "ok") && (
              <li className="text-sm text-muted-brand">{locale === "ar" ? "لا تنبيهات" : "No alerts"}</li>
            )}
          </ul>
          <Link href="/lab/inventory" className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-teal-700 dark:text-teal-300">
            {locale === "ar" ? "إدارة المخزون" : "Manage inventory"} <Arrow size={12} />
          </Link>
        </Card>
      </div>

      <Card title={locale === "ar" ? "الوحدات" : "Modules"}>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {LAB_NAV.filter((n) => n.id !== "dashboard" && canAccessModule(session.role, n.id)).map(({ href, labelAr, labelEn, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="group flex items-center gap-3 rounded-2xl border-2 border-[color:var(--line)] bg-[var(--surface)] p-4 transition hover:border-teal-400/50 hover:shadow-md"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/10 text-teal-700 dark:text-teal-300">
                <Icon size={18} />
              </span>
              <span className="flex-1 text-sm font-bold text-heading">{locale === "ar" ? labelAr : labelEn}</span>
              <Arrow size={14} className="text-muted-brand group-hover:text-teal-600" />
            </Link>
          ))}
        </div>
      </Card>
    </div>
  );
}
