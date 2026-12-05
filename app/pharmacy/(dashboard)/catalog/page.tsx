"use client";

import { useEffect, useState } from "react";
import { Search, Plus } from "lucide-react";
import { Card, PageHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AddDrugForm } from "@/components/pharmacy/add-drug-form";
import { loadPharmDb, searchDrugs } from "@/lib/pharmacy/store";
import type { PharmDrug } from "@/lib/pharmacy/types";
import { useLocale } from "@/lib/i18n/locale";

export default function PharmacyCatalogPage() {
  const { locale } = useLocale();
  const ar = locale === "ar";
  const [q, setQ] = useState("");
  const [rows, setRows] = useState<PharmDrug[]>([]);
  const [show, setShow] = useState(false);

  const refresh = () => setRows(searchDrugs(q));
  useEffect(() => { loadPharmDb(); refresh(); }, [q]);

  return (
    <div className="space-y-6">
      <PageHeader
        title={ar ? "الكتالوج والمخزون" : "Catalog & stock"}
        description={ar ? "أضف نوع دواء جديد مباشرة من هنا · بحث بالباركود أو الاسم" : "Add a new drug type here · search by barcode or name"}
        action={
          <Button size="sm" onClick={() => setShow((v) => !v)}>
            <Plus size={14} /> {ar ? "نوع دواء جديد" : "New drug type"}
          </Button>
        }
      />

      <div className="relative">
        <Search size={16} className="absolute start-3 top-3.5 text-muted-brand" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={ar ? "ابحث: اسم، باركود، جرعة..." : "Search name, barcode, dosage..."}
          className="w-full rounded-2xl border-2 border-[color:var(--line)] bg-white py-3 pe-4 ps-10 text-sm font-semibold text-heading shadow-sm dark:bg-slate-900"
        />
      </div>

      {show && (
        <Card title={ar ? "إضافة نوع دواء" : "Add drug type"}>
          <p className="mb-4 text-sm font-semibold text-muted-brand">
            {ar
              ? "الاسم العربي مطلوب فقط — باقي الحقول اختيارية أو تُملأ تلقائياً."
              : "Arabic name is required — other fields are optional or auto-filled."}
          </p>
          <AddDrugForm
            onSaved={() => {
              setShow(false);
              refresh();
            }}
          />
        </Card>
      )}

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-muted-brand">
                <th className="py-2 pe-2 text-start font-bold">{ar ? "الدواء" : "Drug"}</th>
                <th className="py-2 pe-2 text-start font-bold">Barcode</th>
                <th className="py-2 pe-2 text-start font-bold">{ar ? "كمية" : "Qty"}</th>
                <th className="py-2 pe-2 text-start font-bold">{ar ? "بيع" : "Sell"}</th>
                <th className="py-2 pe-2 text-start font-bold">{ar ? "صلاحية" : "Expiry"}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((d) => (
                <tr key={d.id} className={`border-b border-slate-100 ${d.qty <= d.reorder_at ? "bg-amber-50/50" : ""}`}>
                  <td className="py-3 pe-2">
                    <p className="font-bold text-heading">{ar ? d.name_ar : d.name_en}</p>
                    <p className="text-[11px] font-semibold text-muted-brand">{d.dosage} · {d.strength}</p>
                  </td>
                  <td className="py-3 pe-2 font-mono text-xs font-semibold" dir="ltr">{d.barcode}</td>
                  <td className="py-3 pe-2 font-bold text-heading">{d.qty}</td>
                  <td className="py-3 pe-2 font-semibold">{d.sell_price} ₪</td>
                  <td className="py-3 pe-2 font-semibold" dir="ltr">{d.expiry_date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
