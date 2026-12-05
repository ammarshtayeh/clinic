"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useClinic } from "@/lib/hooks/use-clinic";
import { PageHeader, Card } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { Patient } from "@/lib/types/database";
import { useLocale } from "@/lib/i18n/locale";
import { toast } from "@/lib/toast-store";

function NewInvoiceForm() {
  const { clinic } = useClinic();
  const { t, locale } = useLocale();
  const ar = locale === "ar";
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    patient_id: searchParams.get("patient") ?? "",
    description: "",
    quantity: "1",
    unit_price: "",
    discount: "0",
  });

  useEffect(() => {
    const fromQuery = searchParams.get("patient");
    if (fromQuery) setForm((f) => (f.patient_id ? f : { ...f, patient_id: fromQuery }));
  }, [searchParams]);

  useEffect(() => {
    if (!clinic) return;
    supabase
      .from("patients")
      .select("id, full_name, file_number")
      .eq("clinic_id", clinic.id)
      .eq("is_active", true)
      .then(({ data }) => setPatients((data ?? []) as Patient[]));
  }, [clinic, supabase]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clinic) return;
    if (!form.patient_id) {
      toast.error(ar ? "اختر المريض" : "Select a patient");
      return;
    }
    setLoading(true);

    const qty = parseInt(form.quantity, 10) || 1;
    const price = parseFloat(form.unit_price) || 0;
    const discount = parseFloat(form.discount) || 0;
    const subtotal = qty * price;
    const total = subtotal - discount;

    const { data: invoiceNumber } = await supabase.rpc("generate_invoice_number", { p_clinic_id: clinic.id });

    const { data: invoice, error } = await supabase
      .from("invoices")
      .insert({
        clinic_id: clinic.id,
        patient_id: form.patient_id,
        invoice_number: invoiceNumber ?? `INV-${Date.now()}`,
        subtotal,
        discount,
        total,
        status: "issued",
        issued_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      toast.error(error.message);
      setLoading(false);
      return;
    }

    if (invoice) {
      await supabase.from("invoice_items").insert({
        invoice_id: invoice.id,
        description: form.description,
        quantity: qty,
        unit_price: price,
        total: subtotal,
      });
    }

    toast.success(ar ? "تم إصدار الفاتورة" : "Invoice issued");
    router.push(`/invoices/${invoice.id}`);
  };

  return (
    <div>
      <PageHeader title={t.invoices.new} />
      <Card>
        <form onSubmit={handleSubmit} className="mx-auto max-w-2xl space-y-4">
          <Select
            label={ar ? "المريض *" : "Patient *"}
            value={form.patient_id}
            onChange={(e) => setForm((f) => ({ ...f, patient_id: e.target.value }))}
            options={[
              { value: "", label: ar ? "اختر المريض..." : "Select patient..." },
              ...patients.map((p) => ({ value: p.id, label: `${p.full_name} (#${p.file_number})` })),
            ]}
          />
          <Input
            label={ar ? "وصف البند *" : "Line description *"}
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            required
          />
          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label={ar ? "الكمية" : "Qty"}
              type="number"
              value={form.quantity}
              onChange={(e) => setForm((f) => ({ ...f, quantity: e.target.value }))}
              dir="ltr"
            />
            <Input
              label={ar ? "سعر الوحدة (₪)" : "Unit price (₪)"}
              type="number"
              value={form.unit_price}
              onChange={(e) => setForm((f) => ({ ...f, unit_price: e.target.value }))}
              required
              dir="ltr"
            />
            <Input
              label={ar ? "الخصم (₪)" : "Discount (₪)"}
              type="number"
              value={form.discount}
              onChange={(e) => setForm((f) => ({ ...f, discount: e.target.value }))}
              dir="ltr"
            />
          </div>
          <div className="flex gap-3">
            <Button type="submit" loading={loading}>
              {ar ? "إصدار الفاتورة" : "Issue invoice"}
            </Button>
            <Button type="button" variant="ghost" onClick={() => router.back()}>
              {t.cancel}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

export default function NewInvoicePage() {
  const { t } = useLocale();
  return (
    <Suspense fallback={<div className="nx-label py-12 text-center">{t.loading}</div>}>
      <NewInvoiceForm />
    </Suspense>
  );
}
