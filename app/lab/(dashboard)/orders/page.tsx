"use client";

import { useEffect, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { PageHeader, Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { createOrder, loadLabDb, updateOrder } from "@/lib/lab/store";
import type { LabOrder, LabOrderStatus, LabPatient } from "@/lib/lab/types";
import { ORDER_STATUS, TEST_CATALOG } from "@/lib/lab/labels";
import { useLocale } from "@/lib/i18n/locale";
import { toast } from "@/lib/toast-store";

const NEXT: Partial<Record<LabOrderStatus, LabOrderStatus>> = {
  received: "processing",
  processing: "awaiting_validation",
  awaiting_validation: "completed",
};

export default function LabOrdersPage() {
  const { locale } = useLocale();
  const [orders, setOrders] = useState<LabOrder[]>([]);
  const [patients, setPatients] = useState<LabPatient[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [patientId, setPatientId] = useState("");
  const [priority, setPriority] = useState<"routine" | "urgent" | "stat">("routine");
  const [specimen, setSpecimen] = useState(locale === "ar" ? "دم وريدي" : "Venous blood");
  const [selected, setSelected] = useState<string[]>(["CBC"]);

  const refresh = () => {
    const db = loadLabDb();
    setOrders(db.orders);
    setPatients(db.patients);
    if (!patientId && db.patients[0]) setPatientId(db.patients[0].id);
  };
  useEffect(() => { refresh(); }, []);

  const patientMap = useMemo(() => Object.fromEntries(patients.map((p) => [p.id, p])), [patients]);

  const toggleTest = (code: string) => {
    setSelected((prev) => prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]);
  };

  const submit = () => {
    if (!patientId || selected.length === 0) {
      toast.error(locale === "ar" ? "اختر المراجع والتحاليل" : "Pick patient and tests");
      return;
    }
    const items = TEST_CATALOG.filter((t) => selected.includes(t.code)).map((t) => ({
      code: t.code, name_ar: t.name_ar, name_en: t.name_en, price: t.price,
    }));
    createOrder({
      patient_id: patientId,
      status: "received",
      priority,
      specimen,
      items,
      ordered_at: new Date().toISOString().slice(0, 10),
    });
    toast.success(locale === "ar" ? "تم إنشاء الطلب" : "Order created");
    setShowForm(false);
    refresh();
  };

  const advance = (order: LabOrder) => {
    const next = NEXT[order.status];
    if (!next) return;
    updateOrder(order.id, { status: next });
    toast.success(locale === "ar" ? `الحالة ← ${ORDER_STATUS[next].ar}` : `Status → ${ORDER_STATUS[next].en}`);
    refresh();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={locale === "ar" ? "طلبات التحاليل" : "Test orders"}
        description={locale === "ar" ? "استقبال الطلبات وتتبع سير العينة" : "Order intake and specimen workflow"}
        action={<Button onClick={() => setShowForm((v) => !v)}><Plus size={16} /> {locale === "ar" ? "طلب جديد" : "New order"}</Button>}
      />

      {showForm && (
        <Card title={locale === "ar" ? "طلب تحليل جديد" : "New test order"}>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block text-sm sm:col-span-1">
              <span className="mb-1.5 block font-semibold text-body">{locale === "ar" ? "المراجع" : "Patient"}</span>
              <select className="w-full rounded-2xl border-2 border-[color:var(--line)] bg-[var(--input-bg)] px-3 py-2.5" value={patientId} onChange={(e) => setPatientId(e.target.value)}>
                {patients.map((p) => <option key={p.id} value={p.id}>{p.full_name} ({p.file_number})</option>)}
              </select>
            </label>
            <label className="block text-sm">
              <span className="mb-1.5 block font-semibold text-body">{locale === "ar" ? "الأولوية" : "Priority"}</span>
              <select className="w-full rounded-2xl border-2 border-[color:var(--line)] bg-[var(--input-bg)] px-3 py-2.5" value={priority} onChange={(e) => setPriority(e.target.value as typeof priority)}>
                <option value="routine">{locale === "ar" ? "عادي" : "Routine"}</option>
                <option value="urgent">{locale === "ar" ? "مستعجل" : "Urgent"}</option>
                <option value="stat">STAT</option>
              </select>
            </label>
            <label className="block text-sm">
              <span className="mb-1.5 block font-semibold text-body">{locale === "ar" ? "نوع العينة" : "Specimen"}</span>
              <input className="w-full rounded-2xl border-2 border-[color:var(--line)] bg-[var(--input-bg)] px-3 py-2.5" value={specimen} onChange={(e) => setSpecimen(e.target.value)} />
            </label>
          </div>
          <p className="mb-2 mt-4 text-xs font-bold text-muted-brand">{locale === "ar" ? "لوحات التحاليل" : "Test panels"}</p>
          <div className="flex flex-wrap gap-2">
            {TEST_CATALOG.map((t) => {
              const on = selected.includes(t.code);
              return (
                <button key={t.code} type="button" onClick={() => toggleTest(t.code)}
                  className={`rounded-full border-2 px-3 py-1.5 text-xs font-bold transition ${on ? "border-teal-500 bg-teal-500 text-white" : "border-[color:var(--line)] text-body"}`}>
                  {locale === "ar" ? t.name_ar : t.name_en} · {t.price}₪
                </button>
              );
            })}
          </div>
          <div className="mt-4 flex gap-2">
            <Button onClick={submit}>{locale === "ar" ? "حفظ الطلب" : "Save order"}</Button>
            <Button variant="ghost" onClick={() => setShowForm(false)}>{locale === "ar" ? "إلغاء" : "Cancel"}</Button>
          </div>
        </Card>
      )}

      <Card>
        <div className="space-y-3">
          {orders.map((o) => {
            const p = patientMap[o.patient_id];
            const total = o.items.reduce((s, i) => s + i.price, 0);
            return (
              <div key={o.id} className="rounded-2xl border-2 border-[color:var(--line)] p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-bold text-teal-700 dark:text-teal-300">{o.order_number}</span>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${ORDER_STATUS[o.status].tone}`}>
                        {locale === "ar" ? ORDER_STATUS[o.status].ar : ORDER_STATUS[o.status].en}
                      </span>
                      {o.priority !== "routine" && (
                        <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold uppercase text-rose-700">{o.priority}</span>
                      )}
                    </div>
                    <p className="mt-1 text-sm font-bold text-heading">{p?.full_name ?? o.patient_id}</p>
                    <p className="text-xs text-muted-brand">{o.specimen} · {o.ordered_at}</p>
                    <p className="mt-2 text-xs text-body">{o.items.map((i) => locale === "ar" ? i.name_ar : i.name_en).join(" · ")}</p>
                  </div>
                  <div className="text-end">
                    <p className="font-display text-lg font-black text-heading" dir="ltr">{total} ₪</p>
                    {NEXT[o.status] && (
                      <Button size="sm" className="mt-2" onClick={() => advance(o)}>
                        {locale === "ar" ? `إلى: ${ORDER_STATUS[NEXT[o.status]!].ar}` : `Advance: ${ORDER_STATUS[NEXT[o.status]!].en}`}
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
