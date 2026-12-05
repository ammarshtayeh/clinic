"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Search, Users } from "lucide-react";
import { PageHeader, Card, EmptyState } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createPatient, loadLabDb } from "@/lib/lab/store";
import type { LabPatient } from "@/lib/lab/types";
import { useLocale } from "@/lib/i18n/locale";
import { toast } from "@/lib/toast-store";
import { RequireLabModule } from "@/components/lab/auth/require-lab-module";

export default function LabPatientsPage() {
  const { locale } = useLocale();
  const [patients, setPatients] = useState<LabPatient[]>([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    full_name: "", phone: "", gender: "female" as "male" | "female",
    date_of_birth: "", blood_type: "", referring_doctor: "",
    allergies: "", chronic_conditions: "", medications: "", notes: "",
  });

  const refresh = () => setPatients(loadLabDb().patients);
  useEffect(() => { refresh(); }, []);

  const filtered = useMemo(() => patients.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return p.full_name.toLowerCase().includes(q)
      || p.file_number.toLowerCase().includes(q)
      || p.phone.includes(q)
      || (p.referring_doctor?.toLowerCase().includes(q) ?? false);
  }), [patients, search]);

  const save = () => {
    if (!form.full_name.trim() || !form.phone.trim()) {
      toast.error(locale === "ar" ? "الاسم والهاتف مطلوبان" : "Name and phone required");
      return;
    }
    createPatient({
      full_name: form.full_name.trim(),
      phone: form.phone.trim(),
      gender: form.gender,
      date_of_birth: form.date_of_birth || "1990-01-01",
      blood_type: form.blood_type || undefined,
      referring_doctor: form.referring_doctor || undefined,
      allergies: form.allergies.split(/[,،]/).map((s) => s.trim()).filter(Boolean),
      chronic_conditions: form.chronic_conditions.split(/[,،]/).map((s) => s.trim()).filter(Boolean),
      medications: form.medications.split(/[,،]/).map((s) => s.trim()).filter(Boolean),
      notes: form.notes || undefined,
    });
    toast.success(locale === "ar" ? "تم إضافة المراجع" : "Patient added");
    setShowForm(false);
    setForm({ full_name: "", phone: "", gender: "female", date_of_birth: "", blood_type: "", referring_doctor: "", allergies: "", chronic_conditions: "", medications: "", notes: "" });
    refresh();
  };

  return (
    <RequireLabModule module="patients">
    <div className="space-y-6">
      <PageHeader
        title={locale === "ar" ? "المراجعون" : "Patients"}
        description={locale === "ar" ? `${patients.length} ملف — سجل طبي كامل` : `${patients.length} records — full medical history`}
        action={<Button onClick={() => setShowForm((v) => !v)}><Plus size={16} /> {locale === "ar" ? "مراجع جديد" : "New patient"}</Button>}
      />

      {showForm && (
        <Card title={locale === "ar" ? "استقبال مراجع" : "Patient intake"}>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input label={locale === "ar" ? "الاسم الكامل" : "Full name"} value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
            <Input label={locale === "ar" ? "الهاتف" : "Phone"} dir="ltr" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <label className="block text-sm">
              <span className="mb-1.5 block font-semibold text-body">{locale === "ar" ? "الجنس" : "Gender"}</span>
              <select className="w-full rounded-2xl border-2 border-[color:var(--line)] bg-[var(--input-bg)] px-3 py-2.5" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value as "male" | "female" })}>
                <option value="female">{locale === "ar" ? "أنثى" : "Female"}</option>
                <option value="male">{locale === "ar" ? "ذكر" : "Male"}</option>
              </select>
            </label>
            <Input label={locale === "ar" ? "تاريخ الميلاد" : "Date of birth"} type="date" dir="ltr" value={form.date_of_birth} onChange={(e) => setForm({ ...form, date_of_birth: e.target.value })} />
            <Input label={locale === "ar" ? "فصيلة الدم" : "Blood type"} value={form.blood_type} onChange={(e) => setForm({ ...form, blood_type: e.target.value })} />
            <Input label={locale === "ar" ? "الطبيب المحوّل" : "Referring doctor"} value={form.referring_doctor} onChange={(e) => setForm({ ...form, referring_doctor: e.target.value })} />
            <Input label={locale === "ar" ? "حساسية (مفصولة بفاصلة)" : "Allergies (comma-separated)"} value={form.allergies} onChange={(e) => setForm({ ...form, allergies: e.target.value })} />
            <Input label={locale === "ar" ? "أمراض مزمنة" : "Chronic conditions"} value={form.chronic_conditions} onChange={(e) => setForm({ ...form, chronic_conditions: e.target.value })} />
            <Input label={locale === "ar" ? "أدوية حالية" : "Current medications"} value={form.medications} onChange={(e) => setForm({ ...form, medications: e.target.value })} className="sm:col-span-2" />
            <Input label={locale === "ar" ? "ملاحظات" : "Notes"} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="sm:col-span-2" />
          </div>
          <div className="mt-4 flex gap-2">
            <Button onClick={save}>{locale === "ar" ? "حفظ الملف" : "Save record"}</Button>
            <Button variant="ghost" onClick={() => setShowForm(false)}>{locale === "ar" ? "إلغاء" : "Cancel"}</Button>
          </div>
        </Card>
      )}

      <Card>
        <div className="relative mb-4 max-w-md">
          <Search size={16} className="absolute start-3 top-1/2 -translate-y-1/2 text-muted-brand" />
          <Input placeholder={locale === "ar" ? "بحث بالاسم / الملف / الهاتف" : "Search name / file / phone"} value={search} onChange={(e) => setSearch(e.target.value)} className="ps-10" />
        </div>
        {filtered.length === 0 ? (
          <EmptyState title={locale === "ar" ? "لا يوجد مراجعون" : "No patients"} icon={<Users size={40} />} />
        ) : (
          <div className="table-shell overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-slate-50 dark:bg-slate-800">
                  <th className="px-4 py-3 text-start font-bold">{locale === "ar" ? "الملف" : "File"}</th>
                  <th className="px-4 py-3 text-start font-bold">{locale === "ar" ? "الاسم" : "Name"}</th>
                  <th className="px-4 py-3 text-start font-bold">{locale === "ar" ? "الهاتف" : "Phone"}</th>
                  <th className="px-4 py-3 text-start font-bold">{locale === "ar" ? "التاريخ الطبي" : "History"}</th>
                  <th className="px-4 py-3 text-start font-bold">{locale === "ar" ? "محوّل من" : "Referred by"}</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={p.id} className="border-b border-slate-100 dark:border-slate-800">
                    <td className="px-4 py-3 font-mono text-xs text-teal-700 dark:text-teal-300">{p.file_number}</td>
                    <td className="px-4 py-3 font-bold text-heading">{p.full_name}</td>
                    <td className="px-4 py-3" dir="ltr">{p.phone}</td>
                    <td className="px-4 py-3 text-xs text-muted-brand">
                      {[...p.chronic_conditions, ...p.allergies.map((a) => `${locale === "ar" ? "حساسية" : "allergy"}: ${a}`)].slice(0, 2).join(" · ") || "—"}
                    </td>
                    <td className="px-4 py-3 text-xs">{p.referring_doctor ?? "—"}</td>
                    <td className="px-4 py-3">
                      <Link href={`/lab/patients/${p.id}`} className="font-bold text-teal-700 hover:underline dark:text-teal-300">
                        {locale === "ar" ? "السجل ←" : "Record →"}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
    </RequireLabModule>
  );
}
