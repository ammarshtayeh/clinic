"use client";

import { useEffect, useState } from "react";
import { Card, PageHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { createSale, getPharmSession, loadPharmDb, searchDrugs } from "@/lib/pharmacy/store";
import { toast } from "@/lib/toast-store";
import { useLocale } from "@/lib/i18n/locale";

export default function PharmacyPosPage() {
  const { locale } = useLocale();
  const ar = locale === "ar";
  const [drugId, setDrugId] = useState("");
  const [qty, setQty] = useState(1);
  const [discount, setDiscount] = useState(0);
  const [pay, setPay] = useState<"cash" | "card" | "mixed">("cash");
  const [cart, setCart] = useState<{ drug_id: string; qty: number }[]>([]);

  useEffect(() => {
    loadPharmDb();
    const drugs = searchDrugs("");
    if (drugs[0]) setDrugId(drugs[0].id);
  }, []);

  const db = loadPharmDb();
  const drugs = searchDrugs("");
  const subtotal = cart.reduce((s, l) => {
    const d = db.drugs.find((x) => x.id === l.drug_id);
    return s + (d ? d.sell_price * l.qty : 0);
  }, 0);
  const after = Math.max(0, subtotal - discount);
  const tax = Math.round(after * db.settings.tax_rate * 100) / 100;
  const total = after + tax;

  const checkout = () => {
    if (!cart.length) return;
    try {
      const session = getPharmSession();
      const { sale, warnings } = createSale({
        patient_id: null,
        patient_name: null,
        national_id: null,
        has_prescription: false,
        prescription_ref: null,
        lines: cart,
        discount,
        payment_method: pay,
        sold_by: session?.full_name ?? "POS",
      });
      if (warnings.length) toast.info(warnings[0]);
      toast.success(`${sale.invoice_number} · ${sale.total.toFixed(2)} ₪`);
      setCart([]);
      setDiscount(0);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Error");
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={ar ? "نقطة البيع (POS)" : "Point of sale"}
        description={ar ? "ضريبة + خصم · نقداً أو بطاقة" : "Tax + discount · cash or card"}
      />
      <Card>
        <div className="grid gap-3 sm:grid-cols-4">
          <Select
            label={ar ? "الدواء" : "Drug"}
            value={drugId}
            onChange={(e) => setDrugId(e.target.value)}
            options={drugs.map((d) => ({ value: d.id, label: `${ar ? d.name_ar : d.name_en} (${d.sell_price}₪)` }))}
          />
          <Input label={ar ? "الكمية" : "Qty"} type="number" min={1} value={qty} onChange={(e) => setQty(Number(e.target.value))} />
          <div className="flex items-end">
            <Button type="button" onClick={() => {
              if (!drugId) return;
              setCart((c) => {
                const hit = c.find((x) => x.drug_id === drugId);
                if (hit) return c.map((x) => x.drug_id === drugId ? { ...x, qty: x.qty + qty } : x);
                return [...c, { drug_id: drugId, qty }];
              });
            }}>{ar ? "إضافة" : "Add"}</Button>
          </div>
          <Select
            label={ar ? "الدفع" : "Payment"}
            value={pay}
            onChange={(e) => setPay(e.target.value as typeof pay)}
            options={[
              { value: "cash", label: ar ? "نقداً" : "Cash" },
              { value: "card", label: ar ? "بطاقة" : "Card" },
              { value: "mixed", label: ar ? "مختلط" : "Mixed" },
            ]}
          />
        </div>
        <ul className="mt-4 space-y-2">
          {cart.map((l) => {
            const d = db.drugs.find((x) => x.id === l.drug_id);
            return (
              <li key={l.drug_id} className="flex justify-between rounded-xl border px-3 py-2 text-sm">
                <span className="font-bold">{d ? (ar ? d.name_ar : d.name_en) : l.drug_id} ×{l.qty}</span>
                <span>{d ? (d.sell_price * l.qty).toFixed(2) : "—"} ₪</span>
              </li>
            );
          })}
        </ul>
        <div className="mt-4 grid gap-3 sm:grid-cols-4">
          <Input label={ar ? "خصم" : "Discount"} type="number" value={discount} onChange={(e) => setDiscount(Number(e.target.value))} />
          <div className="rounded-xl bg-slate-50 p-3 text-sm dark:bg-slate-900"><p className="text-muted-brand">{ar ? "قبل الضريبة" : "Pre-tax"}</p><p className="font-bold">{after.toFixed(2)}</p></div>
          <div className="rounded-xl bg-slate-50 p-3 text-sm dark:bg-slate-900"><p className="text-muted-brand">{ar ? "ضريبة" : "Tax"}</p><p className="font-bold">{tax.toFixed(2)}</p></div>
          <div className="rounded-xl bg-emerald-50 p-3 text-sm dark:bg-emerald-950/30"><p className="text-emerald-800">{ar ? "الإجمالي" : "Total"}</p><p className="text-lg font-black">{total.toFixed(2)} ₪</p></div>
        </div>
        <div className="mt-4"><Button onClick={checkout} disabled={!cart.length}>{ar ? "إتمام البيع" : "Complete sale"}</Button></div>
      </Card>
    </div>
  );
}
