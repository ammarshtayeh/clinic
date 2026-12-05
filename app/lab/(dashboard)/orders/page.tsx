"use client";

import { useEffect, useMemo, useState } from "react";
import { Plus, Clock } from "lucide-react";
import { PageHeader, Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RequireLabModule } from "@/components/lab/auth/require-lab-module";
import { createOrder, loadLabDb, tatStatus, updateOrder } from "@/lib/lab/store";
import { LAB_TEST_CATALOG } from "@/lib/lab/catalog";
import type { LabFacility, LabOrder, LabOrderStatus, LabPatient } from "@/lib/lab/types";
import { ORDER_STATUS, PRIORITY_LABEL } from "@/lib/lab/labels";
import { useLocale } from "@/lib/i18n/locale";
import { toast } from "@/lib/toast-store";

const PIPELINE: LabOrderStatus[] = [
  "ordered", "collected", "accessioned", "processing", "awaiting_validation", "completed",
];

export default function LabOrdersPage() {
  const { locale } = useLocale();
  const [orders, setOrders] = useState<LabOrder[]>([]);
  const [patients, setPatients] = useState<LabPatient[]>([]);
  const [facilities, setFacilities] = useState<LabFacility[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [patientId, setPatientId] = useState("");
  const [facilityId, setFacilityId] = useState("");
  const [priority, setPriority] = useState<"routine" | "urgent" | "stat">("routine");
  const [specimen, setSpecimen] = useState(locale === "ar" ? "دم وريدي" : "Venous blood");
  const [selected, setSelected] = useState<string[]>(["CBC", "FBS"]);

  const refresh = () => {
    const db = loadLabDb();
    setOrders(db.orders);
    setPatients(db.patients);
    setFacilities(db.facilities);
    if (!patientId && db.patients[0]) setPatientId(db.patients[0].id);
    if (!facilityId && db.facilities[0]) setFacilityId(db.facilities[0].id);
  };
  useEffect(() => { refresh(); }, []);

  const patientMap = useMemo(() => Object.fromEntries(patients.map((p) => [p.id, p])), [patients]);

  const toggleTest = (code: string) => {
    setSelected((prev) => (prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]));
  };

  const submit = () => {
    if (!patientId || selected.length === 0) {
      toast.error(locale === "ar" ? "اختر المراجع والتحاليل" : "Pick patient and tests");
      return;
    }
    const { order } = createOrder({
      patient_id: patientId,
      facility_id: facilityId,
      priority,
      specimen_type: specimen,
      item_codes: selected,
    });
    toast.success(locale === "ar" ? `طلب ${order.order_number} · باركود ${order.barcode}` : `Order ${order.order_number} · ${order.barcode}`);
    setShowForm(false);
    refresh();
  };

  const cancel = (order: LabOrder) => {
    updateOrder(order.id, { status: "cancelled" });
    toast.success(locale === "ar" ? "أُلغي الطلب" : "Order cancelled");
    refresh();
  };

  return (
    <RequireLabModule module="orders">
      <div className="space-y-6">
        <PageHeader
          title={locale === "ar" ? "طلبات التحاليل" : "Test orders"}
          description={locale === "ar"
            ? "أولوية، تتبع TAT، ومسار الحالة من الطلب حتى الإكمال"
            : "Priority, TAT tracking, and status pipeline through completion"}
          action={<Button onClick={() => setShowForm((v) => !v)}><Plus size={16} /> {locale === "ar" ? "طلب جديد" : "New order"}</Button>}
        />

        {showForm && (
          <Card className="!p-5 space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-sm font-semibold">
                {locale === "ar" ? "المراجع" : "Patient"}
                <select className="mt-1 w-full rounded-xl border px-3 py-2" value={patientId} onChange={(e) => setPatientId(e.target.value)}>
                  {patients.map((p) => <option key={p.id} value={p.id}>{p.full_name}</option>)}
                </select>
              </label>
              <label className="text-sm font-semibold">
                {locale === "ar" ? "المرفق" : "Facility"}
                <select className="mt-1 w-full rounded-xl border px-3 py-2" value={facilityId} onChange={(e) => setFacilityId(e.target.value)}>
                  {facilities.map((f) => <option key={f.id} value={f.id}>{locale === "ar" ? f.name_ar : f.name_en}</option>)}
                </select>
              </label>
              <label className="text-sm font-semibold">
                {locale === "ar" ? "الأولوية" : "Priority"}
                <select className="mt-1 w-full rounded-xl border px-3 py-2" value={priority} onChange={(e) => setPriority(e.target.value as typeof priority)}>
                  <option value="routine">{PRIORITY_LABEL.routine[locale === "ar" ? "ar" : "en"]}</option>
                  <option value="urgent">{PRIORITY_LABEL.urgent[locale === "ar" ? "ar" : "en"]}</option>
                  <option value="stat">{PRIORITY_LABEL.stat[locale === "ar" ? "ar" : "en"]}</option>
                </select>
              </label>
              <label className="text-sm font-semibold">
                {locale === "ar" ? "نوع العينة" : "Specimen"}
                <input className="mt-1 w-full rounded-xl border px-3 py-2" value={specimen} onChange={(e) => setSpecimen(e.target.value)} />
              </label>
            </div>
            <div>
              <p className="mb-2 text-sm font-semibold">{locale === "ar" ? "التحاليل (سعر + TAT)" : "Tests (price + TAT)"}</p>
              <div className="flex flex-wrap gap-2">
                {LAB_TEST_CATALOG.map((t) => {
                  const on = selected.includes(t.code);
                  return (
                    <button
                      key={t.code}
                      type="button"
                      onClick={() => toggleTest(t.code)}
                      className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${on ? "border-teal-500 bg-teal-50 text-teal-900" : "border-slate-200"}`}
                    >
                      {locale === "ar" ? t.name_ar : t.name_en}
                      <span className="ms-2 opacity-60">{t.price}₪ · {t.tat_hours}h</span>
                    </button>
                  );
                })}
              </div>
            </div>
            <Button onClick={submit}>{locale === "ar" ? "إنشاء الطلب + عينة + فاتورة" : "Create order + sample + invoice"}</Button>
          </Card>
        )}

        <div className="space-y-3">
          {orders.map((o) => {
            const p = patientMap[o.patient_id];
            const st = ORDER_STATUS[o.status];
            const pr = PRIORITY_LABEL[o.priority];
            const tat = tatStatus(o);
            const stepIdx = PIPELINE.indexOf(o.status);
            return (
              <Card key={o.id} className="!p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-heading">{o.order_number}</span>
                      <span className="font-mono text-xs text-teal-700">{o.barcode}</span>
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${st.tone}`}>{locale === "ar" ? st.ar : st.en}</span>
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${pr.tone}`}>{locale === "ar" ? pr.ar : pr.en}</span>
                      {tat !== "ok" && (
                        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${tat === "overdue" ? "bg-rose-100 text-rose-700" : "bg-amber-100 text-amber-800"}`}>
                          <Clock size={12} />
                          {tat === "overdue"
                            ? (locale === "ar" ? "متأخر عن TAT" : "TAT overdue")
                            : (locale === "ar" ? "TAT قريب" : "TAT due soon")}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm font-semibold">{p?.full_name}</p>
                    <p className="text-xs text-muted-brand">
                      {o.specimen_type} · {locale === "ar" ? "استحقاق" : "Due"} {new Date(o.due_at).toLocaleString(locale === "ar" ? "ar" : "en")}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {o.items.map((i) => (locale === "ar" ? i.name_ar : i.name_en)).join(" · ")}
                      {" · "}
                      {o.items.reduce((s, i) => s + i.price, 0)} ₪
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1">
                      {PIPELINE.map((step, idx) => (
                        <span
                          key={step}
                          className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${idx <= stepIdx && o.status !== "cancelled" ? "bg-teal-600 text-white" : "bg-slate-100 text-slate-400"}`}
                        >
                          {locale === "ar" ? ORDER_STATUS[step].ar : ORDER_STATUS[step].en}
                        </span>
                      ))}
                    </div>
                  </div>
                  {o.status !== "completed" && o.status !== "cancelled" && (
                    <Button size="sm" variant="ghost" className="!text-rose-600" onClick={() => cancel(o)}>
                      {locale === "ar" ? "إلغاء" : "Cancel"}
                    </Button>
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
