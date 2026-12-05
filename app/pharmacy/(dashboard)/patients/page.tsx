"use client";

import { useEffect, useState } from "react";
import { Card, PageHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { loadPharmDb, patientPurchaseHistory, upsertPatient } from "@/lib/pharmacy/store";
import type { PharmPatient, PharmSale } from "@/lib/pharmacy/types";
import { toast } from "@/lib/toast-store";
import { useLocale } from "@/lib/i18n/locale";

export default function PharmacyPatientsPage() {
  const { locale } = useLocale();
  const ar = locale === "ar";
  const [patients, setPatients] = useState<PharmPatient[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [history, setHistory] = useState<PharmSale[]>([]);
  const [form, setForm] = useState({ national_id: "", full_name: "", phone: "", allergies: "" });

  const refresh = () => setPatients(loadPharmDb().patients);
  useEffect(() => { loadPharmDb(); refresh(); }, []);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.national_id.trim() && !form.full_name.trim() && !form.phone.trim() && !form.allergies.trim()) {
      toast.error(ar ? "أدخل أي معلومة اختيارية على الأقل، أو اتركه فارغاً عند الصرف" : "Enter at least one optional field");
      return;
    }
    const existing = form.national_id.trim()
      ? patients.find((p) => p.national_id === form.national_id.trim())
      : null;
    upsertPatient({
      national_id: form.national_id.trim(),
      full_name: form.full_name.trim(),
      phone: form.phone || null,
      gender: null,
      date_of_birth: null,
      allergies: form.allergies.split(",").map((a) => a.trim()).filter(Boolean),
      notes: null,
    });
    toast.success(
      existing
        ? (ar ? "تم تحديث المراجع" : "Updated")
        : (ar ? "تم التسجيل" : "Registered"),
    );
    setForm({ national_id: "", full_name: "", phone: "", allergies: "" });
    refresh();
  };

  const openHistory = (id: string) => {
    setSelected(id);
    setHistory(patientPurchaseHistory(id));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={ar ? "مراجعو الصيدلية" : "Pharmacy patients"}
        description={ar ? "كل الحقول اختيارية — المراجع قد يحضر بدون هوية أو اسم" : "All fields optional — patients may arrive without ID or name"}
      />
      <Card title={ar ? "تسجيل / تحديث (اختياري)" : "Register / update (optional)"}>
        <p className="mb-3 text-sm font-semibold text-muted-brand">
          {ar
            ? "رقم الهوية والاسم والحساسية والهاتف غير إلزامية."
            : "National ID, name, allergies, and phone are not required."}
        </p>
        <form onSubmit={save} className="grid gap-3 sm:grid-cols-2">
          <Input
            label={ar ? "رقم الهوية (اختياري)" : "National ID (optional)"}
            value={form.national_id}
            onChange={(e) => setForm((f) => ({ ...f, national_id: e.target.value }))}
            dir="ltr"
          />
          <Input
            label={ar ? "الاسم (اختياري)" : "Name (optional)"}
            value={form.full_name}
            onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))}
          />
          <Input
            label={ar ? "هاتف (اختياري)" : "Phone (optional)"}
            value={form.phone}
            onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
            dir="ltr"
          />
          <Input
            label={ar ? "حساسية (اختياري)" : "Allergies (optional)"}
            value={form.allergies}
            onChange={(e) => setForm((f) => ({ ...f, allergies: e.target.value }))}
          />
          <div className="sm:col-span-2">
            <Button type="submit">{ar ? "حفظ" : "Save"}</Button>
          </div>
        </form>
      </Card>
      <Card title={ar ? "القائمة" : "Directory"}>
        <ul className="space-y-2">
          {patients.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2 text-sm">
              <div>
                <p className="font-bold text-heading">{p.full_name}</p>
                <p className="text-[11px] font-semibold text-muted-brand" dir="ltr">
                  ID {p.national_id}
                  {p.allergies.length ? ` · ⚠ ${p.allergies.join(", ")}` : ""}
                </p>
              </div>
              <Button size="sm" variant="ghost" onClick={() => openHistory(p.id)}>
                {ar ? "سجل الشراء" : "Purchase log"}
              </Button>
            </li>
          ))}
        </ul>
      </Card>
      {selected && (
        <Card title={ar ? "سجل مشتريات المراجع" : "Patient purchase history"}>
          {history.length === 0 ? (
            <p className="py-6 text-center text-sm font-semibold text-muted-brand">
              {ar ? "لا مشتريات" : "No purchases"}
            </p>
          ) : (
            <ul className="space-y-2">
              {history.map((s) => (
                <li key={s.id} className="rounded-xl border px-3 py-2 text-sm">
                  <div className="flex justify-between font-bold text-heading">
                    <span>{s.invoice_number}</span>
                    <span>{s.total.toFixed(2)} ₪</span>
                  </div>
                  <p className="text-[11px] font-semibold text-muted-brand">
                    {s.lines.map((l) => `${l.drug_name}×${l.qty}`).join(" · ")}
                  </p>
                  {s.interaction_warnings.length > 0 && (
                    <p className="mt-1 text-[11px] font-semibold text-rose-700">
                      {s.interaction_warnings.join(" | ")}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}
    </div>
  );
}
