"use client";

import { useEffect, useState } from "react";
import { Search, Plus } from "lucide-react";
import { Card, PageHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { loadPharmDb, searchDrugs, uid, upsertDrug } from "@/lib/pharmacy/store";
import type { PharmDrug } from "@/lib/pharmacy/types";
import { toast } from "@/lib/toast-store";
import { useLocale } from "@/lib/i18n/locale";

export default function PharmacyCatalogPage() {
  const { locale } = useLocale();
  const ar = locale === "ar";
  const [q, setQ] = useState("");
  const [rows, setRows] = useState<PharmDrug[]>([]);
  const [show, setShow] = useState(false);
  const [form, setForm] = useState({
    barcode: "", name_ar: "", name_en: "", dosage: "", strength: "500mg", form: "tablet",
    unit: "علبة", qty: 20, reorder_at: 10, buy_price: 10, sell_price: 18, expiry_date: "", batch: "",
  });

  const refresh = () => setRows(searchDrugs(q));
  useEffect(() => { loadPharmDb(); refresh(); }, [q]);

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    const drug: PharmDrug = {
      id: uid("d"),
      barcode: form.barcode || `6281${Date.now().toString().slice(-9)}`,
      name_ar: form.name_ar,
      name_en: form.name_en || form.name_ar,
      dosage: form.dosage,
      form: form.form,
      strength: form.strength,
      unit: form.unit,
      qty: Number(form.qty),
      reorder_at: Number(form.reorder_at),
      buy_price: Number(form.buy_price),
      sell_price: Number(form.sell_price),
      expiry_date: form.expiry_date || new Date(Date.now() + 365 * 86400000).toISOString().slice(0, 10),
      batch: form.batch || "NEW",
      supplier_id: null,
      interaction_tags: [],
      is_active: true,
    };
    upsertDrug(drug);
    toast.success(ar ? "تمت إضافة الدواء" : "Drug added");
    setShow(false);
    refresh();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={ar ? "الكتالوج والمخزون" : "Catalog & stock"}
        description={ar ? "بحث سريع بالباركود أو الاسم · صلاحية وجرعة" : "Fast search by barcode or name · expiry & dosage"}
        action={<Button size="sm" onClick={() => setShow((v) => !v)}><Plus size={14} /> {ar ? "دواء جديد" : "New drug"}</Button>}
      />

      <div className="relative">
        <Search size={16} className="absolute start-3 top-3.5 text-muted-brand" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={ar ? "ابحث: اسم، باركود، جرعة..." : "Search name, barcode, dosage..."}
          className="w-full rounded-2xl border-2 border-[color:var(--line)] bg-white py-3 pe-4 ps-10 text-sm shadow-sm dark:bg-slate-900"
        />
      </div>

      {show && (
        <Card title={ar ? "إضافة دواء" : "Add drug"}>
          <form onSubmit={add} className="grid gap-3 sm:grid-cols-2">
            <Input label={ar ? "الاسم عربي *" : "Name AR *"} value={form.name_ar} onChange={(e) => setForm((f) => ({ ...f, name_ar: e.target.value }))} required />
            <Input label="Name EN" value={form.name_en} onChange={(e) => setForm((f) => ({ ...f, name_en: e.target.value }))} dir="ltr" />
            <Input label="Barcode" value={form.barcode} onChange={(e) => setForm((f) => ({ ...f, barcode: e.target.value }))} dir="ltr" />
            <Input label={ar ? "الجرعة" : "Dosage"} value={form.dosage} onChange={(e) => setForm((f) => ({ ...f, dosage: e.target.value }))} />
            <Input label={ar ? "الكمية" : "Qty"} type="number" value={form.qty} onChange={(e) => setForm((f) => ({ ...f, qty: Number(e.target.value) }))} />
            <Input label={ar ? "حد إعادة الطلب" : "Reorder at"} type="number" value={form.reorder_at} onChange={(e) => setForm((f) => ({ ...f, reorder_at: Number(e.target.value) }))} />
            <Input label={ar ? "سعر الشراء" : "Buy"} type="number" value={form.buy_price} onChange={(e) => setForm((f) => ({ ...f, buy_price: Number(e.target.value) }))} />
            <Input label={ar ? "سعر البيع" : "Sell"} type="number" value={form.sell_price} onChange={(e) => setForm((f) => ({ ...f, sell_price: Number(e.target.value) }))} />
            <Input label={ar ? "الصلاحية" : "Expiry"} type="date" value={form.expiry_date} onChange={(e) => setForm((f) => ({ ...f, expiry_date: e.target.value }))} dir="ltr" />
            <Input label="Batch" value={form.batch} onChange={(e) => setForm((f) => ({ ...f, batch: e.target.value }))} dir="ltr" />
            <div className="sm:col-span-2"><Button type="submit">{ar ? "حفظ" : "Save"}</Button></div>
          </form>
        </Card>
      )}

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-muted-brand">
                <th className="py-2 pe-2 text-start">{ar ? "الدواء" : "Drug"}</th>
                <th className="py-2 pe-2 text-start">Barcode</th>
                <th className="py-2 pe-2 text-start">{ar ? "كمية" : "Qty"}</th>
                <th className="py-2 pe-2 text-start">{ar ? "بيع" : "Sell"}</th>
                <th className="py-2 pe-2 text-start">{ar ? "صلاحية" : "Expiry"}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((d) => (
                <tr key={d.id} className={`border-b border-slate-100 ${d.qty <= d.reorder_at ? "bg-amber-50/50" : ""}`}>
                  <td className="py-3 pe-2">
                    <p className="font-bold">{ar ? d.name_ar : d.name_en}</p>
                    <p className="text-[11px] text-muted-brand">{d.dosage} · {d.strength}</p>
                  </td>
                  <td className="py-3 pe-2 font-mono text-xs" dir="ltr">{d.barcode}</td>
                  <td className="py-3 pe-2 font-bold">{d.qty}</td>
                  <td className="py-3 pe-2">{d.sell_price} ₪</td>
                  <td className="py-3 pe-2" dir="ltr">{d.expiry_date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
