"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { PageHeader, Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { loadLabDb, upsertFacility } from "@/lib/lab/store";
import type { LabFacility } from "@/lib/lab/types";
import { useLocale } from "@/lib/i18n/locale";
import { toast } from "@/lib/toast-store";
import { RequireLabModule } from "@/components/lab/auth/require-lab-module";

export default function LabFacilitiesPage() {
  const { locale } = useLocale();
  const [facilities, setFacilities] = useState<LabFacility[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name_ar: "", name_en: "", type: "laboratory" as LabFacility["type"],
    city: "", address: "", phone: "", services: "",
  });

  const refresh = () => setFacilities(loadLabDb().facilities);
  useEffect(() => { refresh(); }, []);

  const toggle = (f: LabFacility) => {
    upsertFacility({ ...f, is_active: !f.is_active });
    refresh();
  };

  const save = () => {
    if (!form.name_ar.trim()) {
      toast.error(locale === "ar" ? "الاسم مطلوب" : "Name required");
      return;
    }
    upsertFacility({
      id: `lf-${Math.random().toString(36).slice(2, 7)}`,
      name_ar: form.name_ar.trim(),
      name_en: form.name_en.trim() || form.name_ar.trim(),
      type: form.type,
      city: form.city.trim(),
      address: form.address.trim(),
      phone: form.phone.trim(),
      services: form.services.split(/[,،]/).map((s) => s.trim()).filter(Boolean),
      is_active: true,
    });
    toast.success(locale === "ar" ? "تمت إضافة المرفق" : "Facility added");
    setShowForm(false);
    setForm({ name_ar: "", name_en: "", type: "laboratory", city: "", address: "", phone: "", services: "" });
    refresh();
  };

  const typeLabel = (t: LabFacility["type"]) =>
    locale === "ar"
      ? ({ laboratory: "مختبر", medical_center: "مركز طبي", collection_point: "نقطة سحب" }[t])
      : ({ laboratory: "Laboratory", medical_center: "Medical center", collection_point: "Collection point" }[t]);

  return (
    <RequireLabModule module="facilities">
    <div className="space-y-6">
      <PageHeader
        title={locale === "ar" ? "المرافق والفروع" : "Facilities & branches"}
        description={locale === "ar" ? "مختبرات ومراكز طبية ونقاط سحب" : "Labs, medical centers, and collection points"}
        action={<Button onClick={() => setShowForm((v) => !v)}><Plus size={16} /> {locale === "ar" ? "إضافة مرفق" : "Add facility"}</Button>}
      />

      {showForm && (
        <Card title={locale === "ar" ? "مرفق جديد" : "New facility"}>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input label={locale === "ar" ? "الاسم عربي" : "Arabic name"} value={form.name_ar} onChange={(e) => setForm({ ...form, name_ar: e.target.value })} />
            <Input label={locale === "ar" ? "الاسم إنجليزي" : "English name"} value={form.name_en} onChange={(e) => setForm({ ...form, name_en: e.target.value })} />
            <label className="block text-sm">
              <span className="mb-1.5 block font-semibold text-body">{locale === "ar" ? "النوع" : "Type"}</span>
              <select className="w-full rounded-2xl border-2 border-[color:var(--line)] bg-[var(--input-bg)] px-3 py-2.5" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as LabFacility["type"] })}>
                <option value="laboratory">{typeLabel("laboratory")}</option>
                <option value="medical_center">{typeLabel("medical_center")}</option>
                <option value="collection_point">{typeLabel("collection_point")}</option>
              </select>
            </label>
            <Input label={locale === "ar" ? "المدينة" : "City"} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            <Input label={locale === "ar" ? "العنوان" : "Address"} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            <Input label={locale === "ar" ? "الهاتف" : "Phone"} dir="ltr" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <Input label={locale === "ar" ? "الخدمات (فاصلة)" : "Services (comma)"} value={form.services} onChange={(e) => setForm({ ...form, services: e.target.value })} className="sm:col-span-2" />
          </div>
          <div className="mt-4 flex gap-2">
            <Button onClick={save}>{locale === "ar" ? "حفظ" : "Save"}</Button>
            <Button variant="ghost" onClick={() => setShowForm(false)}>{locale === "ar" ? "إلغاء" : "Cancel"}</Button>
          </div>
        </Card>
      )}

      <div className="grid gap-3 lg:grid-cols-3">
        {facilities.map((f) => (
          <Card key={f.id} className="!p-4">
            <div className="mb-2 flex items-start justify-between gap-2">
              <div>
                <p className="font-display text-sm font-black text-heading">{locale === "ar" ? f.name_ar : f.name_en}</p>
                <p className="text-xs font-bold text-teal-700 dark:text-teal-300">{typeLabel(f.type)}</p>
              </div>
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${f.is_active ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-600"}`}>
                {f.is_active ? (locale === "ar" ? "نشط" : "Active") : (locale === "ar" ? "موقوف" : "Off")}
              </span>
            </div>
            <p className="text-xs text-muted-brand">{f.city} · {f.address}</p>
            <p className="mt-1 text-xs" dir="ltr">{f.phone}</p>
            <div className="mt-3 flex flex-wrap gap-1">
              {f.services.map((s) => (
                <span key={s} className="rounded-md bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-teal-800 dark:bg-teal-950/40 dark:text-teal-200">{s}</span>
              ))}
            </div>
            <Button size="sm" variant="ghost" className="mt-3" onClick={() => toggle(f)}>
              {f.is_active ? (locale === "ar" ? "إيقاف" : "Disable") : (locale === "ar" ? "تفعيل" : "Enable")}
            </Button>
          </Card>
        ))}
      </div>
    </div>
    </RequireLabModule>
  );
}
