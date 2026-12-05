"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Package } from "lucide-react";
import { PageHeader, Card, StatCard } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RequireLabModule } from "@/components/lab/auth/require-lab-module";
import { loadLabDb, updateInventory } from "@/lib/lab/store";
import { canManageInventory } from "@/lib/lab/permissions";
import type { LabInventoryItem, LabSession } from "@/lib/lab/types";
import { STOCK_STATUS } from "@/lib/lab/labels";
import { useLocale } from "@/lib/i18n/locale";
import { toast } from "@/lib/toast-store";

export default function LabInventoryPage() {
  const { locale } = useLocale();
  const [items, setItems] = useState<LabInventoryItem[]>([]);
  const [session, setSession] = useState<LabSession | null>(null);

  const refresh = () => {
    const db = loadLabDb();
    setItems(db.inventory);
    setSession(db.session);
  };
  useEffect(() => { refresh(); }, []);

  const canManage = session ? canManageInventory(session.role) : false;
  const low = items.filter((i) => i.status === "low" || i.status === "ordered").length;
  const expired = items.filter((i) => i.status === "expired").length;

  const restock = (item: LabInventoryItem, qty: number) => {
    if (!canManage) {
      toast.error(locale === "ar" ? "لا صلاحية للمخزون" : "No inventory permission");
      return;
    }
    updateInventory(item.id, { quantity: item.quantity + qty });
    toast.success(locale === "ar" ? "تم التوريد" : "Restocked");
    refresh();
  };

  return (
    <RequireLabModule module="inventory">
      <div className="space-y-6">
        <PageHeader
          title={locale === "ar" ? "المخزون والكواشف" : "Inventory & reagents"}
          description={locale === "ar"
            ? "تواريخ الانتهاء، تنبيهات النقص، واستهلاك لكل تحليل"
            : "Expiry dates, low-stock alerts, and per-test consumption"}
        />

        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard label={locale === "ar" ? "أصناف" : "SKUs"} value={items.length} icon={<Package size={22} />} glow="#0d9488" />
          <StatCard label={locale === "ar" ? "منخفض" : "Low stock"} value={low} icon={<AlertTriangle size={22} />} glow="#f59e0b" />
          <StatCard label={locale === "ar" ? "منتهي" : "Expired"} value={expired} icon={<AlertTriangle size={22} />} glow="#f43f5e" />
        </div>

        {(low > 0 || expired > 0) && (
          <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
            <AlertTriangle className="mt-0.5 shrink-0" size={18} />
            <p>
              {locale === "ar"
                ? `${low} صنف منخفض المخزون · ${expired} منتهي الصلاحية — راجع قبل تشغيل التحاليل.`
                : `${low} low-stock · ${expired} expired — review before running assays.`}
            </p>
          </div>
        )}

        <div className="space-y-3">
          {items.map((item) => {
            const st = STOCK_STATUS[item.status];
            const daysToExpiry = Math.ceil((new Date(item.expiry_date).getTime() - Date.now()) / 86400000);
            return (
              <Card key={item.id} className="!p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-teal-700">{item.sku}</span>
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${st.tone}`}>
                        {locale === "ar" ? st.ar : st.en}
                      </span>
                    </div>
                    <p className="mt-1 font-bold text-heading">{locale === "ar" ? item.name_ar : item.name_en}</p>
                    <p className="text-xs text-muted-brand">
                      {item.category} · {item.supplier} · lot <span className="font-mono">{item.lot_number || "—"}</span>
                      {" · "}{locale === "ar" ? "ينتهي" : "Expires"} {item.expiry_date}
                      {daysToExpiry < 60 && daysToExpiry >= 0 && (
                        <span className="ms-1 font-bold text-amber-700">({daysToExpiry}d)</span>
                      )}
                      {daysToExpiry < 0 && <span className="ms-1 font-bold text-rose-600">({locale === "ar" ? "منتهي" : "expired"})</span>}
                    </p>
                    <p className="mt-1 text-sm">
                      <strong>{item.quantity}</strong> {item.unit}
                      <span className="ms-2 text-xs text-slate-500">
                        {locale === "ar" ? "حد إعادة الطلب" : "Reorder at"} {item.reorder_at}
                      </span>
                    </p>
                    {item.consumption_log.length > 0 && (
                      <div className="mt-2 text-[11px] text-slate-500">
                        <p className="font-bold">{locale === "ar" ? "آخر استهلاك" : "Recent consumption"}</p>
                        {item.consumption_log.slice(0, 3).map((c, i) => (
                          <p key={i}>{c.at.slice(0, 16)} · −{c.qty} · {c.order_id}</p>
                        ))}
                      </div>
                    )}
                  </div>
                  {canManage && (
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => restock(item, 10)}>+10</Button>
                      <Button size="sm" variant="ghost" onClick={() => {
                        const v = window.prompt(locale === "ar" ? "الكمية الجديدة" : "New quantity", String(item.quantity));
                        if (v == null) return;
                        const n = Number(v);
                        if (Number.isNaN(n)) return;
                        updateInventory(item.id, { quantity: n });
                        refresh();
                      }}>{locale === "ar" ? "تعديل" : "Edit"}</Button>
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </RequireLabModule>
  );
}
