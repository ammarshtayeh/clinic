"use client";

import { useEffect, useMemo, useState } from "react";
import { Printer } from "lucide-react";
import { Card, PageHeader, StatCard } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { loadPharmDb, lowStockDrugs, profitSummary, todaySalesTotal } from "@/lib/pharmacy/store";
import { useLocale } from "@/lib/i18n/locale";

export default function PharmacyReportsPage() {
  const { locale } = useLocale();
  const ar = locale === "ar";
  const [tick, setTick] = useState(0);
  useEffect(() => { loadPharmDb(); setTick(1); }, []);

  const today = new Date().toISOString().slice(0, 10);
  const db = useMemo(() => loadPharmDb(), [tick]);
  const daySales = db.sales.filter((s) => s.sold_at.slice(0, 10) === today);
  const salesToday = todaySalesTotal();
  const profit = profitSummary();
  const low = lowStockDrugs();

  return (
    <div className="space-y-6">
      <PageHeader
        title={ar ? "التقارير" : "Reports"}
        description={ar ? "تقرير يومي بسيط + ربح شراء مقابل بيع" : "Simple daily report + purchase vs sale profit"}
        action={<Button size="sm" variant="ghost" onClick={() => window.print()}><Printer size={14} /> {ar ? "طباعة" : "Print"}</Button>}
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label={ar ? "مبيعات اليوم" : "Today sales"} value={`${salesToday.total.toFixed(2)} ₪`} icon={<Printer size={22} />} glow="#059669" />
        <StatCard label={ar ? "عدد الفواتير" : "Invoices"} value={salesToday.count} icon={<Printer size={22} />} glow="#10b981" />
        <StatCard label={ar ? "ربح تقريبي" : "Profit"} value={`${profit.profit.toFixed(2)} ₪`} icon={<Printer size={22} />} glow="#0B3D56" />
      </div>

      <Card title={ar ? `تقرير يوم ${today}` : `Daily report ${today}`}>
        {daySales.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-brand">{ar ? "لا مبيعات اليوم" : "No sales today"}</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-muted-brand">
                <th className="py-2 text-start">#</th>
                <th className="py-2 text-start">{ar ? "المراجع" : "Patient"}</th>
                <th className="py-2 text-start">{ar ? "أصناف" : "Items"}</th>
                <th className="py-2 text-start">{ar ? "الإجمالي" : "Total"}</th>
              </tr>
            </thead>
            <tbody>
              {daySales.map((s) => (
                <tr key={s.id} className="border-b border-slate-100">
                  <td className="py-2 font-mono text-xs">{s.invoice_number}</td>
                  <td className="py-2">{s.patient_name ?? "—"}</td>
                  <td className="py-2 text-xs">{s.lines.map((l) => `${l.drug_name}×${l.qty}`).join(", ")}</td>
                  <td className="py-2 font-bold">{s.total.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      <Card title={ar ? "ربح: سعر شراء مقابل بيع" : "Profit: buy vs sell"}>
        <p className="mb-3 text-sm text-muted-brand">
          {ar ? `إيراد ${profit.revenue.toFixed(2)} − تكلفة ${profit.cost.toFixed(2)} = ربح ${profit.profit.toFixed(2)} ₪` : `Revenue ${profit.revenue.toFixed(2)} − cost ${profit.cost.toFixed(2)} = profit ${profit.profit.toFixed(2)} ₪`}
        </p>
        <p className="text-xs font-bold text-amber-700">{ar ? `تنبيهات إعادة الطلب: ${low.length}` : `Reorder alerts: ${low.length}`}</p>
      </Card>
    </div>
  );
}
