"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Plus, Trash2 } from "lucide-react";
import { Card, PageHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { HelpTip } from "@/components/ui/help-tip";
import { AddDrugForm } from "@/components/pharmacy/add-drug-form";
import {
  createSale, findPatientByNationalId, getPharmSession, loadPharmDb, searchDrugs, upsertPatient,
} from "@/lib/pharmacy/store";
import { toast } from "@/lib/toast-store";
import { useLocale } from "@/lib/i18n/locale";
import { appendAuditLog } from "@/lib/srs/audit";

type CartLine = { drug_id: string; qty: number };

export default function DispensePage() {
  const { locale } = useLocale();
  const ar = locale === "ar";
  const [nid, setNid] = useState("");
  const [patientName, setPatientName] = useState("");
  const [patientId, setPatientId] = useState<string | null>(null);
  const [allergies, setAllergies] = useState("");
  const [hasRx, setHasRx] = useState(true);
  const [rxRef, setRxRef] = useState("");
  const [query, setQuery] = useState("");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [discount, setDiscount] = useState(0);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [showNewDrug, setShowNewDrug] = useState(false);
  const [drugTick, setDrugTick] = useState(0);

  useEffect(() => { loadPharmDb(); }, []);

  const drugs = useMemo(() => searchDrugs(query).slice(0, 8), [query, drugTick]);
  const db = loadPharmDb();
  const tax = db.settings.tax_rate;

  const lookupNid = () => {
    if (!nid.trim()) {
      toast.info(ar ? "أدخل رقم الهوية للبحث (اختياري)" : "Enter national ID to look up (optional)");
      return;
    }
    const p = findPatientByNationalId(nid);
    if (p) {
      setPatientId(p.id);
      setPatientName(p.full_name);
      setAllergies(p.allergies.join(", "));
      toast.success(ar ? "وُجد المراجع بالهوية" : "Patient found by national ID");
    } else {
      setPatientId(null);
      toast.info(ar ? "مريض جديد — الحقول اختيارية ويمكن الصرف بدونها" : "New patient — fields optional; can dispense without them");
    }
  };

  const addDrug = (id: string) => {
    setCart((c) => {
      const hit = c.find((x) => x.drug_id === id);
      if (hit) return c.map((x) => (x.drug_id === id ? { ...x, qty: x.qty + 1 } : x));
      return [...c, { drug_id: id, qty: 1 }];
    });
  };

  const subtotal = cart.reduce((s, l) => {
    const d = db.drugs.find((x) => x.id === l.drug_id);
    return s + (d ? d.sell_price * l.qty : 0);
  }, 0);
  const after = Math.max(0, subtotal - discount);
  const taxAmt = Math.round(after * tax * 100) / 100;
  const total = after + taxAmt;

  const submit = () => {
    if (cart.length === 0) {
      toast.error(ar ? "أضف دواءً أولاً" : "Add a drug first");
      return;
    }
    try {
      let pid = patientId;
      // Patient fields are all optional — save only when something was entered.
      if (nid.trim() || patientName.trim() || allergies.trim()) {
        const p = upsertPatient({
          national_id: nid.trim(),
          full_name: patientName.trim(),
          phone: null,
          gender: null,
          date_of_birth: null,
          allergies: allergies.split(",").map((a) => a.trim()).filter(Boolean),
          notes: null,
        });
        pid = p.id;
        setPatientId(p.id);
      }
      const session = getPharmSession();
      const { sale, warnings: w } = createSale({
        patient_id: pid,
        patient_name: patientName || null,
        national_id: nid || null,
        has_prescription: hasRx,
        prescription_ref: hasRx ? (rxRef || null) : null,
        lines: cart,
        discount,
        payment_method: "cash",
        sold_by: session?.full_name ?? "Pharmacist",
      });
      setWarnings(w);
      appendAuditLog({
        organization_id: session?.pharmacy_id ?? "pharmacy",
        actor_id: session?.user_id ?? null,
        actor_label: session?.full_name ?? "Pharmacist",
        action: "pharmacy.dispense",
        resource_type: "sale",
        resource_id: sale.id,
        summary_ar: `صرف ${sale.invoice_number}`,
        summary_en: `Dispense ${sale.invoice_number}`,
      });
      if (w.length) toast.info(ar ? "تنبيهات تفاعل — راجع قبل التسليم" : "Interaction alerts — review before handoff");
      else toast.success(ar ? `تم الصرف ${sale.invoice_number}` : `Dispensed ${sale.invoice_number}`);
      setCart([]);
      setDiscount(0);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Error";
      if (msg.startsWith("INSUFFICIENT_STOCK")) {
        toast.error(ar ? `مخزون غير كافٍ — ${msg.replace("INSUFFICIENT_STOCK: ", "")}` : msg);
      } else {
        toast.error(msg);
      }
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={ar ? "صرف الأدوية" : "Dispense"}
        description={ar ? "بيانات المراجع اختيارية · أضف نوع دواء جديداً من هنا مباشرة" : "Patient fields optional · add a new drug type right here"}
        action={
          <HelpTip
            tipAr="المريض يمكنه الحضور بدون هوية أو اسم أو حساسية. يمكنك إضافة نوع دواء جديد دون مغادرة شاشة الصرف."
            tipEn="Patients can arrive without ID, name, or allergies. Add a new drug type without leaving dispense."
          />
        }
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title={ar ? "المراجع (اختياري)" : "Patient (optional)"}>
          <p className="mb-3 text-sm font-semibold text-muted-brand">
            {ar
              ? "رقم الهوية والاسم والحساسية اختيارية — يمكن الصرف لراجع بلا بيانات."
              : "National ID, name, and allergies are optional — walk-in dispense is allowed."}
          </p>
          <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
            <Input
              label={ar ? "رقم الهوية (اختياري)" : "National ID (optional)"}
              value={nid}
              onChange={(e) => setNid(e.target.value)}
              dir="ltr"
            />
            <div className="flex items-end">
              <Button type="button" variant="ghost" onClick={lookupNid}>
                {ar ? "بحث" : "Lookup"}
              </Button>
            </div>
          </div>
          <div className="mt-3 grid gap-3">
            <Input
              label={ar ? "الاسم (اختياري)" : "Name (optional)"}
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
            />
            <Input
              label={ar ? "الحساسية (اختياري — مفصولة بفاصلة)" : "Allergies (optional, comma)"}
              value={allergies}
              onChange={(e) => setAllergies(e.target.value)}
            />
            <label className="flex items-center gap-2 text-sm font-bold text-heading">
              <input type="checkbox" checked={hasRx} onChange={(e) => setHasRx(e.target.checked)} />
              {ar ? "بصرف بوصفة طبية" : "Dispense with prescription"}
            </label>
            {hasRx && (
              <Input
                label={ar ? "رقم الوصفة (اختياري)" : "Rx ref (optional)"}
                value={rxRef}
                onChange={(e) => setRxRef(e.target.value)}
              />
            )}
          </div>
        </Card>

        <Card
          title={ar ? "إضافة أدوية" : "Add drugs"}
          action={
            <Button size="sm" variant="ghost" onClick={() => setShowNewDrug((v) => !v)}>
              <Plus size={14} />
              {ar ? (showNewDrug ? "إخفاء النموذج" : "نوع دواء جديد") : (showNewDrug ? "Hide form" : "New drug type")}
            </Button>
          }
        >
          {showNewDrug && (
            <div className="mb-4 rounded-2xl border-2 border-emerald-200/80 bg-emerald-50/50 p-4 dark:border-emerald-800 dark:bg-emerald-950/30">
              <p className="mb-3 text-sm font-bold text-heading">
                {ar ? "إضافة نوع دواء مباشرة" : "Add drug type inline"}
              </p>
              <AddDrugForm
                compact
                onSaved={(drug) => {
                  setDrugTick((n) => n + 1);
                  setShowNewDrug(false);
                  addDrug(drug.id);
                  setQuery(ar ? drug.name_ar : drug.name_en);
                }}
              />
            </div>
          )}
          <Input
            label={ar ? "بحث في الكتالوج" : "Search catalog"}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="barcode / name"
          />
          <ul className="mt-3 max-h-56 space-y-1 overflow-y-auto">
            {drugs.map((d) => (
              <li key={d.id}>
                <button
                  type="button"
                  onClick={() => addDrug(d.id)}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-start text-sm font-semibold text-heading hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                >
                  <span>
                    <span className="font-bold">{ar ? d.name_ar : d.name_en}</span>{" "}
                    <span className="text-[10px] font-semibold text-muted-brand">×{d.qty}</span>
                  </span>
                  <Plus size={14} />
                </button>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card title={ar ? "سلة الصرف" : "Dispense cart"}>
        {cart.length === 0 ? (
          <p className="py-6 text-center text-sm font-semibold text-muted-brand">
            {ar ? "السلة فارغة" : "Cart empty"}
          </p>
        ) : (
          <ul className="space-y-2">
            {cart.map((l) => {
              const d = db.drugs.find((x) => x.id === l.drug_id);
              return (
                <li key={l.drug_id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2 text-sm">
                  <span className="font-bold text-heading">{d ? (ar ? d.name_ar : d.name_en) : l.drug_id}</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={1}
                      value={l.qty}
                      className="w-16 rounded-lg border px-2 py-1 font-semibold"
                      onChange={(e) =>
                        setCart((c) =>
                          c.map((x) => (x.drug_id === l.drug_id ? { ...x, qty: Number(e.target.value) } : x)),
                        )
                      }
                    />
                    <span className="font-semibold">{d ? (d.sell_price * l.qty).toFixed(2) : "—"} ₪</span>
                    <button type="button" onClick={() => setCart((c) => c.filter((x) => x.drug_id !== l.drug_id))}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <Input
            label={ar ? "خصم" : "Discount"}
            type="number"
            value={discount}
            onChange={(e) => setDiscount(Number(e.target.value))}
          />
          <div className="rounded-xl bg-slate-50 p-3 text-sm dark:bg-slate-900">
            <p className="font-semibold text-muted-brand">
              {ar ? "ضريبة" : "Tax"} {(tax * 100).toFixed(0)}%
            </p>
            <p className="font-bold text-heading">{taxAmt.toFixed(2)} ₪</p>
          </div>
          <div className="rounded-xl bg-emerald-50 p-3 text-sm dark:bg-emerald-950/30">
            <p className="font-semibold text-emerald-900 dark:text-emerald-200">{ar ? "الإجمالي" : "Total"}</p>
            <p className="text-lg font-black text-heading">{total.toFixed(2)} ₪</p>
          </div>
        </div>
        {warnings.length > 0 && (
          <div className="mt-3 space-y-1 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-semibold text-rose-900">
            {warnings.map((w) => (
              <p key={w} className="flex gap-2">
                <AlertTriangle size={14} className="mt-0.5 shrink-0" />
                {w}
              </p>
            ))}
          </div>
        )}
        <div className="mt-4">
          <Button onClick={submit}>{ar ? "تأكيد الصرف" : "Confirm dispense"}</Button>
        </div>
      </Card>
    </div>
  );
}
