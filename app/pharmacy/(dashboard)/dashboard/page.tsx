"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Pill, Package, AlertTriangle, TrendingUp } from "lucide-react";
import { Card, PageHeader, StatCard } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { HelpTip } from "@/components/ui/help-tip";
import {
  expiringSoon, loadPharmDb, lowStockDrugs, todaySalesTotal, profitSummary,
} from "@/lib/pharmacy/store";
import { useLocale } from "@/lib/i18n/locale";

export default function PharmacyDashboardPage() {
  const { locale } = useLocale();
  const ar = locale === "ar";
  const [tick, setTick] = useState(0);

  useEffect(() => {
    loadPharmDb();
    setTick(1);
  }, []);

  const sales = todaySalesTotal();
  const low = lowStockDrugs();
  const exp = expiringSoon(90);
  const profit = profitSummary();
  const db = loadPharmDb();

  return (
    <div className="space-y-6" key={tick}>
      <PageHeader
        title={ar ? "لوحة الصيدلية" : "Pharmacy dashboard"}
        description={ar ? "مبيعات اليوم · المخزون · تنبيهات إعادة الطلب" : "Today’s sales · stock · reorder alerts"}
        action={
          <div className="flex gap-2">
            <HelpTip
              tipAr="ابدأ من الصرف أو نقطة البيع. تنبيهات النقص والصلاحية تظهر هنا يومياً."
              tipEn="Start from Dispense or POS. Low stock and expiry alerts show here daily."
            />
            <Link href="/pharmacy/dispense"><Button size="sm">{ar ? "صرف سريع" : "Quick dispense"}</Button></Link>
            <Link href="/pharmacy/pos"><Button size="sm" variant="ghost">{ar ? "نقطة بيع" : "POS"}</Button></Link>
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label={ar ? "مبيعات اليوم" : "Sales today"} value={`${sales.total.toFixed(2)} ₪`} icon={<TrendingUp size={22} />} glow="#059669" />
        <StatCard label={ar ? "فواتير اليوم" : "Invoices today"} value={sales.count} icon={<Pill size={22} />} glow="#10b981" />
        <StatCard label={ar ? "نقص مخزون" : "Low stock"} value={low.length} icon={<Package size={22} />} glow="#f59e0b" />
        <StatCard label={ar ? "قرب انتهاء الصلاحية" : "Expiring soon"} value={exp.length} icon={<AlertTriangle size={22} />} glow="#ef4444" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title={ar ? "تنبيهات إعادة الطلب" : "Reorder alerts"}>
          {low.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-brand">{ar ? "المخزون جيد" : "Stock looks good"}</p>
          ) : (
            <ul className="space-y-2">
              {low.map((d) => (
                <li key={d.id} className="nx-list-row border-amber-200/80 bg-amber-50/70 dark:border-amber-500/30 dark:bg-amber-950/30">
                  <span className="font-bold text-heading">{ar ? d.name_ar : d.name_en}</span>
                  <span className="font-mono text-amber-800 dark:text-amber-200">{d.qty} / {d.reorder_at}</span>
                </li>
              ))}
            </ul>
          )}
          <Link href="/pharmacy/catalog" className="mt-3 inline-block text-xs font-bold text-emerald-700">{ar ? "فتح الكتالوج" : "Open catalog"}</Link>
        </Card>

        <Card title={ar ? "آخر المبيعات" : "Latest sales"}>
          <ul className="space-y-2">
            {db.sales.slice(0, 5).map((s) => (
              <li key={s.id} className="nx-list-row">
                <div>
                  <p className="font-bold text-heading">{s.invoice_number}</p>
                  <p className="nx-caption">{s.patient_name ?? (ar ? "بدون مراجع" : "Walk-in")}</p>
                </div>
                <span className="font-bold text-heading">{s.total.toFixed(2)} ₪</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card title={ar ? "ملخص الربح (كل الفترات)" : "Profit overview (all time)"}>
        <div className="grid gap-3 sm:grid-cols-3 text-sm">
          <div className="nx-metric-tile"><p className="nx-caption">{ar ? "إيراد" : "Revenue"}</p><p className="nx-title mt-1 !text-xl">{profit.revenue.toFixed(2)} ₪</p></div>
          <div className="nx-metric-tile"><p className="nx-caption">{ar ? "تكلفة شراء" : "Cost"}</p><p className="nx-title mt-1 !text-xl">{profit.cost.toFixed(2)} ₪</p></div>
          <div className="nx-metric-tile !border-emerald-300/60 !bg-emerald-50/80 dark:!border-emerald-500/30 dark:!bg-emerald-950/40"><p className="nx-caption !text-emerald-800 dark:!text-emerald-200">{ar ? "ربح تقريبي" : "Approx. profit"}</p><p className="nx-title mt-1 !text-xl !text-emerald-900 dark:!text-emerald-200">{profit.profit.toFixed(2)} ₪</p></div>
        </div>
      </Card>
    </div>
  );
}
