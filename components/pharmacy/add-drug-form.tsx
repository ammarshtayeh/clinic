"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { uid, upsertDrug } from "@/lib/pharmacy/store";
import type { PharmDrug } from "@/lib/pharmacy/types";
import { toast } from "@/lib/toast-store";
import { useLocale } from "@/lib/i18n/locale";

const EMPTY = {
  barcode: "",
  name_ar: "",
  name_en: "",
  dosage: "",
  strength: "500mg",
  form: "tablet",
  unit: "علبة",
  qty: 20,
  reorder_at: 10,
  buy_price: 10,
  sell_price: 18,
  expiry_date: "",
  batch: "",
};

export function AddDrugForm({
  onSaved,
  compact = false,
}: {
  onSaved?: (drug: PharmDrug) => void;
  compact?: boolean;
}) {
  const { locale } = useLocale();
  const ar = locale === "ar";
  const [form, setForm] = useState(EMPTY);

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name_ar.trim()) {
      toast.error(ar ? "اسم الدواء مطلوب" : "Drug name is required");
      return;
    }
    const drug: PharmDrug = {
      id: uid("d"),
      barcode: form.barcode || `6281${Date.now().toString().slice(-9)}`,
      name_ar: form.name_ar.trim(),
      name_en: (form.name_en || form.name_ar).trim(),
      dosage: form.dosage,
      form: form.form,
      strength: form.strength,
      unit: form.unit,
      qty: Number(form.qty) || 0,
      reorder_at: Number(form.reorder_at) || 0,
      buy_price: Number(form.buy_price) || 0,
      sell_price: Number(form.sell_price) || 0,
      expiry_date: form.expiry_date || new Date(Date.now() + 365 * 86400000).toISOString().slice(0, 10),
      batch: form.batch || "NEW",
      supplier_id: null,
      interaction_tags: [],
      is_active: true,
    };
    upsertDrug(drug);
    toast.success(ar ? "تمت إضافة نوع الدواء" : "Drug type added");
    setForm(EMPTY);
    onSaved?.(drug);
  };

  return (
    <form onSubmit={add} className="grid gap-3 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <p className="nx-section-label mb-1">
          {ar ? "بيانات النوع" : "Drug identity"}
        </p>
      </div>
      <Input
        label={ar ? "الاسم عربي *" : "Name AR *"}
        value={form.name_ar}
        onChange={(e) => setForm((f) => ({ ...f, name_ar: e.target.value }))}
        required
      />
      <Input
        label="Name EN"
        value={form.name_en}
        onChange={(e) => setForm((f) => ({ ...f, name_en: e.target.value }))}
        dir="ltr"
      />
      <Input
        label="Barcode"
        value={form.barcode}
        onChange={(e) => setForm((f) => ({ ...f, barcode: e.target.value }))}
        dir="ltr"
        placeholder={ar ? "اختياري — يُولَّد تلقائياً" : "Optional — auto-generated"}
      />
      <Input
        label={ar ? "الجرعة / الشكل" : "Dosage / form"}
        value={form.dosage}
        onChange={(e) => setForm((f) => ({ ...f, dosage: e.target.value }))}
        placeholder={ar ? "مثال: قرص · شراب" : "e.g. tablet · syrup"}
      />
      {!compact && (
        <>
          <div className="sm:col-span-2 mt-1">
            <p className="nx-section-label mb-1">
              {ar ? "المخزون والتسعير" : "Stock & pricing"}
            </p>
          </div>
          <Input
            label={ar ? "الكمية" : "Qty"}
            type="number"
            value={form.qty}
            onChange={(e) => setForm((f) => ({ ...f, qty: Number(e.target.value) }))}
          />
          <Input
            label={ar ? "حد إعادة الطلب" : "Reorder at"}
            type="number"
            value={form.reorder_at}
            onChange={(e) => setForm((f) => ({ ...f, reorder_at: Number(e.target.value) }))}
          />
          <Input
            label={ar ? "سعر الشراء" : "Buy"}
            type="number"
            value={form.buy_price}
            onChange={(e) => setForm((f) => ({ ...f, buy_price: Number(e.target.value) }))}
          />
          <Input
            label={ar ? "سعر البيع" : "Sell"}
            type="number"
            value={form.sell_price}
            onChange={(e) => setForm((f) => ({ ...f, sell_price: Number(e.target.value) }))}
          />
          <Input
            label={ar ? "الصلاحية" : "Expiry"}
            type="date"
            value={form.expiry_date}
            onChange={(e) => setForm((f) => ({ ...f, expiry_date: e.target.value }))}
            dir="ltr"
          />
          <Input
            label="Batch"
            value={form.batch}
            onChange={(e) => setForm((f) => ({ ...f, batch: e.target.value }))}
            dir="ltr"
          />
        </>
      )}
      {compact && (
        <>
          <Input
            label={ar ? "الكمية الابتدائية" : "Initial qty"}
            type="number"
            value={form.qty}
            onChange={(e) => setForm((f) => ({ ...f, qty: Number(e.target.value) }))}
          />
          <Input
            label={ar ? "سعر البيع" : "Sell price"}
            type="number"
            value={form.sell_price}
            onChange={(e) => setForm((f) => ({ ...f, sell_price: Number(e.target.value) }))}
          />
        </>
      )}
      <div className="sm:col-span-2">
        <Button type="submit">{ar ? "حفظ نوع الدواء" : "Save drug type"}</Button>
      </div>
    </form>
  );
}
