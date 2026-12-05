"use client";

import { useEffect, useState } from "react";
import { Card, PageHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { addPurchase, addSupplier, loadPharmDb, searchDrugs } from "@/lib/pharmacy/store";
import type { PharmPurchase, PharmSupplier } from "@/lib/pharmacy/types";
import { toast } from "@/lib/toast-store";
import { useLocale } from "@/lib/i18n/locale";

export default function PharmacySuppliersPage() {
  const { locale } = useLocale();
  const ar = locale === "ar";
  const [suppliers, setSuppliers] = useState<PharmSupplier[]>([]);
  const [purchases, setPurchases] = useState<PharmPurchase[]>([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [purchase, setPurchase] = useState({
    supplier_id: "", invoice_ref: "", purchase_date: new Date().toISOString().slice(0, 10),
    drug_id: "", qty: 10, unit_cost: 10, expiry_date: "", batch: "B1",
  });

  const refresh = () => {
    const db = loadPharmDb();
    setSuppliers(db.suppliers);
    setPurchases(db.purchases);
    if (!purchase.supplier_id && db.suppliers[0]) setPurchase((p) => ({ ...p, supplier_id: db.suppliers[0].id }));
    if (!purchase.drug_id && db.drugs[0]) setPurchase((p) => ({ ...p, drug_id: db.drugs[0].id }));
  };
  useEffect(() => { loadPharmDb(); refresh(); }, []);

  const drugs = searchDrugs("");

  return (
    <div className="space-y-6">
      <PageHeader
        title={ar ? "الموردون والمشتريات" : "Suppliers & purchases"}
        description={ar ? "فواتير مورد بتاريخ وسعر لكل صنف · يغذي المخزون" : "Supplier invoices with date & per-item cost · restocks inventory"}
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title={ar ? "مورد جديد" : "New supplier"}>
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              addSupplier({ name, phone: phone || null, city: null, notes: null, is_active: true });
              toast.success(ar ? "تمت الإضافة" : "Added");
              setName(""); setPhone("");
              refresh();
            }}
          >
            <Input label={ar ? "الاسم" : "Name"} value={name} onChange={(e) => setName(e.target.value)} required />
            <Input label={ar ? "هاتف" : "Phone"} value={phone} onChange={(e) => setPhone(e.target.value)} dir="ltr" />
            <Button type="submit">{ar ? "حفظ" : "Save"}</Button>
          </form>
          <ul className="mt-4 space-y-2">
            {suppliers.map((s) => (
              <li key={s.id} className="rounded-xl border px-3 py-2 text-sm font-bold">{s.name}</li>
            ))}
          </ul>
        </Card>

        <Card title={ar ? "تسجيل فاتورة شراء" : "Record purchase invoice"}>
          <form
            className="grid gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              try {
                addPurchase({
                  supplier_id: purchase.supplier_id,
                  invoice_ref: purchase.invoice_ref || `SUP-${Date.now()}`,
                  purchase_date: purchase.purchase_date,
                  notes: null,
                  lines: [{
                    drug_id: purchase.drug_id,
                    qty: Number(purchase.qty),
                    unit_cost: Number(purchase.unit_cost),
                    expiry_date: purchase.expiry_date || new Date(Date.now() + 365 * 86400000).toISOString().slice(0, 10),
                    batch: purchase.batch,
                  }],
                });
                toast.success(ar ? "تم تسجيل الشراء وتحديث المخزون" : "Purchase recorded & stock updated");
                refresh();
              } catch (err) {
                toast.error(err instanceof Error ? err.message : "Error");
              }
            }}
          >
            <Select label={ar ? "المورد" : "Supplier"} value={purchase.supplier_id} onChange={(e) => setPurchase((p) => ({ ...p, supplier_id: e.target.value }))} options={suppliers.map((s) => ({ value: s.id, label: s.name }))} />
            <Input label={ar ? "مرجع الفاتورة" : "Invoice ref"} value={purchase.invoice_ref} onChange={(e) => setPurchase((p) => ({ ...p, invoice_ref: e.target.value }))} />
            <Input label={ar ? "التاريخ" : "Date"} type="date" value={purchase.purchase_date} onChange={(e) => setPurchase((p) => ({ ...p, purchase_date: e.target.value }))} dir="ltr" />
            <Select label={ar ? "الصنف" : "Item"} value={purchase.drug_id} onChange={(e) => setPurchase((p) => ({ ...p, drug_id: e.target.value }))} options={drugs.map((d) => ({ value: d.id, label: ar ? d.name_ar : d.name_en }))} />
            <div className="grid grid-cols-2 gap-2">
              <Input label={ar ? "كمية" : "Qty"} type="number" value={purchase.qty} onChange={(e) => setPurchase((p) => ({ ...p, qty: Number(e.target.value) }))} />
              <Input label={ar ? "سعر الوحدة" : "Unit cost"} type="number" value={purchase.unit_cost} onChange={(e) => setPurchase((p) => ({ ...p, unit_cost: Number(e.target.value) }))} />
            </div>
            <Input label={ar ? "صلاحية الدفعة" : "Batch expiry"} type="date" value={purchase.expiry_date} onChange={(e) => setPurchase((p) => ({ ...p, expiry_date: e.target.value }))} dir="ltr" />
            <Button type="submit">{ar ? "حفظ الفاتورة" : "Save invoice"}</Button>
          </form>
        </Card>
      </div>

      <Card title={ar ? "سجل فواتير الموردين" : "Supplier invoice ledger"}>
        <ul className="space-y-2">
          {purchases.map((p) => (
            <li key={p.id} className="rounded-xl border px-3 py-2 text-sm">
              <div className="flex justify-between font-bold">
                <span>{p.invoice_ref} · {p.supplier_name}</span>
                <span>{p.total.toFixed(2)} ₪</span>
              </div>
              <p className="text-[11px] text-muted-brand" dir="ltr">{p.purchase_date}</p>
              <p className="text-[11px] text-muted-brand">{p.lines.map((l) => `${l.drug_name}×${l.qty}@${l.unit_cost}`).join(" · ")}</p>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
