"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { PageHeader, Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createStaff, loadLabDb, upsertStaff } from "@/lib/lab/store";
import type { LabStaffMember, LabStaffRole } from "@/lib/lab/types";
import { STAFF_ROLE } from "@/lib/lab/labels";
import { useLocale } from "@/lib/i18n/locale";
import { toast } from "@/lib/toast-store";

const ROLE_PERMS: Record<LabStaffRole, string[]> = {
  manager: ["dashboard", "patients", "orders", "results", "billing", "inventory", "staff", "facilities", "settings"],
  lab_tech: ["dashboard", "orders", "results", "inventory"],
  receptionist: ["dashboard", "patients", "orders", "billing"],
  pathologist: ["dashboard", "results", "orders"],
  referring_doctor: ["dashboard", "patients", "orders", "results"],
};

export default function LabStaffPage() {
  const { locale } = useLocale();
  const [staff, setStaff] = useState<LabStaffMember[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    full_name: "", email: "", phone: "", role: "lab_tech" as LabStaffRole, department: "",
  });

  const refresh = () => setStaff(loadLabDb().staff);
  useEffect(() => { refresh(); }, []);

  const toggleActive = (m: LabStaffMember) => {
    upsertStaff({ ...m, is_active: !m.is_active });
    toast.success(m.is_active ? (locale === "ar" ? "تم التعطيل" : "Deactivated") : (locale === "ar" ? "تم التفعيل" : "Activated"));
    refresh();
  };

  const save = () => {
    if (!form.full_name.trim() || !form.email.trim()) {
      toast.error(locale === "ar" ? "الاسم والبريد مطلوبان" : "Name and email required");
      return;
    }
    createStaff({
      full_name: form.full_name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      role: form.role,
      department: form.department.trim() || (locale === "ar" ? "عام" : "General"),
      is_active: true,
      hired_at: new Date().toISOString().slice(0, 10),
    });
    toast.success(locale === "ar" ? "تمت إضافة العضو" : "Staff member added");
    setShowForm(false);
    setForm({ full_name: "", email: "", phone: "", role: "lab_tech", department: "" });
    refresh();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={locale === "ar" ? "الطاقم والصلاحيات" : "Staff & permissions"}
        description={locale === "ar" ? "أدوار منفصلة عن نظام عيادات الأسنان" : "Roles separate from the dental clinic system"}
        action={<Button onClick={() => setShowForm((v) => !v)}><Plus size={16} /> {locale === "ar" ? "إضافة" : "Add"}</Button>}
      />

      {showForm && (
        <Card title={locale === "ar" ? "عضو جديد" : "New member"}>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input label={locale === "ar" ? "الاسم" : "Name"} value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
            <Input label="Email" dir="ltr" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <Input label={locale === "ar" ? "الهاتف" : "Phone"} dir="ltr" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <Input label={locale === "ar" ? "القسم" : "Department"} value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
            <label className="block text-sm sm:col-span-2">
              <span className="mb-1.5 block font-semibold text-body">{locale === "ar" ? "الدور" : "Role"}</span>
              <select className="w-full rounded-2xl border-2 border-[color:var(--line)] bg-[var(--input-bg)] px-3 py-2.5" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as LabStaffRole })}>
                {(Object.keys(STAFF_ROLE) as LabStaffRole[]).map((r) => (
                  <option key={r} value={r}>{locale === "ar" ? STAFF_ROLE[r].ar : STAFF_ROLE[r].en}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="mt-4 flex gap-2">
            <Button onClick={save}>{locale === "ar" ? "حفظ" : "Save"}</Button>
            <Button variant="ghost" onClick={() => setShowForm(false)}>{locale === "ar" ? "إلغاء" : "Cancel"}</Button>
          </div>
        </Card>
      )}

      <div className="grid gap-3 lg:grid-cols-2">
        {staff.map((m) => (
          <Card key={m.id} className="!p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-display text-sm font-black text-heading">{m.full_name}</p>
                <p className="text-xs text-muted-brand">{locale === "ar" ? STAFF_ROLE[m.role].ar : STAFF_ROLE[m.role].en} · {m.department}</p>
                <p className="mt-1 text-xs" dir="ltr">{m.email} · {m.phone}</p>
                <div className="mt-3 flex flex-wrap gap-1">
                  {ROLE_PERMS[m.role].map((perm) => (
                    <span key={perm} className="rounded-md bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-teal-800 dark:bg-teal-950/40 dark:text-teal-200">{perm}</span>
                  ))}
                </div>
              </div>
              <div className="text-end">
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${m.is_active ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-600"}`}>
                  {m.is_active ? (locale === "ar" ? "نشط" : "Active") : (locale === "ar" ? "موقوف" : "Inactive")}
                </span>
                <Button size="sm" variant="ghost" className="mt-2" onClick={() => toggleActive(m)}>
                  {m.is_active ? (locale === "ar" ? "إيقاف" : "Disable") : (locale === "ar" ? "تفعيل" : "Enable")}
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
