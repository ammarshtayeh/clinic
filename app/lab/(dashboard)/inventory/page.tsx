"use client";

import { useEffect, useState } from "react";
import { PageHeader, Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { loadLabDb, updateInventory } from "@/lib/lab/store";
import type { LabInventoryItem } from "@/lib/lab/types";
import { STOCK_STATUS } from "@/lib/lab/labels";
import { useLocale } from "@/lib/i18n/locale";
import { toast } from "@/lib/toast-store";

export default function LabInventoryPage() {
  const { locale } = useLocale();
  const [items, setItems] = useState<LabInventoryItem[]>([]);

  const refresh = () => setItems(loadLabDb().inventory);
  useEffect(() => { refresh(); }, []);

  const adjust = (id: string, delta: number) => {
    const item = items.find((x) => x.id === id);
    if (!item) return;
    updateInventory(id, { quantity: Math.max(0, item.quantity + delta) });
    toast.success(locale === "ar" ? "تم تحديث المخزون" : "Stock updated");
    refresh();
  };

  const restock = (id: string) => {
    const item = items.find((x) => x.id === id);
    if (!item) return;
    updateInventory(id, { quantity: item.reorder_at * 3, status: "ok" });
    toast.success(locale === "ar" ? "تم طلب/تعبئة المخزون" : "Restocked");
    refresh();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={locale === "ar" ? "المخزون والكواشف" : "Inventory & reagents"}
        description={locale === "ar" ? "الكميات، حد الطلب، والصلاحية" : "Quantities, reorder thresholds, and expiry"}
      />
      <Card>
        <div className="table-shell overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-slate-50 dark:bg-slate-800">
                <th className="px-4 py-3 text-start font-bold">SKU</th>
                <th className="px-4 py-3 text-start font-bold">{locale === "ar" ? "الصنف" : "Item"}</th>
                <th className="px-4 py-3 text-start font-bold">{locale === "ar" ? "الكمية" : "Qty"}</th>
                <th className="px-4 py-3 text-start font-bold">{locale === "ar" ? "الصلاحية" : "Expiry"}</th>
                <th className="px-4 py-3 text-start font-bold">{locale === "ar" ? "الحالة" : "Status"}</th>
                <th className="px-4 py-3 text-start font-bold">{locale === "ar" ? "إجراء" : "Actions"}</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const st = STOCK_STATUS[item.status];
                return (
                  <tr key={item.id} className="border-b border-slate-100 dark:border-slate-800">
                    <td className="px-4 py-3 font-mono text-xs">{item.sku}</td>
                    <td className="px-4 py-3">
                      <p className="font-bold text-heading">{locale === "ar" ? item.name_ar : item.name_en}</p>
                      <p className="text-[11px] text-muted-brand">{item.category} · {item.supplier}</p>
                    </td>
                    <td className="px-4 py-3 font-bold" dir="ltr">{item.quantity} {item.unit}</td>
                    <td className="px-4 py-3" dir="ltr">{item.expiry_date}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${st.tone}`}>
                        {locale === "ar" ? st.ar : st.en}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        <Button size="sm" variant="ghost" onClick={() => adjust(item.id, -1)}>-1</Button>
                        <Button size="sm" variant="ghost" onClick={() => adjust(item.id, 1)}>+1</Button>
                        {(item.status === "low" || item.status === "expired" || item.status === "ordered") && (
                          <Button size="sm" onClick={() => restock(item.id)}>
                            {locale === "ar" ? "تعبئة" : "Restock"}
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
