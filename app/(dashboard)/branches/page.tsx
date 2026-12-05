"use client";

import { useEffect, useMemo, useState } from "react";
import { Building2, Plus, MapPin, Phone, Star } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useClinic } from "@/lib/hooks/use-clinic";
import { useLocale } from "@/lib/i18n/locale";
import { PageHeader, Card, StatCard, EmptyState } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/lib/toast-store";
import { uid } from "@/lib/mock/seed";
import type { ClinicBranch } from "@/lib/types/ops";
import type { Appointment, Patient, Treatment } from "@/lib/types/database";

export default function BranchesPage() {
  const { clinic } = useClinic();
  const { locale } = useLocale();
  const supabase = createClient();
  const ar = locale === "ar";
  const [branches, setBranches] = useState<ClinicBranch[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [treatments, setTreatments] = useState<Treatment[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", name_en: "", city: "", address: "", phone: "", manager_name: "" });

  const load = () => {
    if (!clinic) return;
    Promise.all([
      supabase.from("clinic_branches").select("*").eq("clinic_id", clinic.id).order("created_at"),
      supabase.from("appointments").select("*").eq("clinic_id", clinic.id),
      supabase.from("patients").select("id").eq("clinic_id", clinic.id).eq("is_active", true),
      supabase.from("treatments").select("cost,status").eq("clinic_id", clinic.id),
    ]).then(([b, a, p, t]) => {
      setBranches((b.data ?? []) as ClinicBranch[]);
      setAppointments((a.data ?? []) as Appointment[]);
      setPatients((p.data ?? []) as Patient[]);
      setTreatments((t.data ?? []) as Treatment[]);
    });
  };

  useEffect(load, [clinic, supabase]);

  const oversight = useMemo(() => {
    const revenue = treatments.filter((t) => t.status === "completed").reduce((s, t) => s + Number(t.cost || 0), 0);
    return {
      branches: branches.filter((b) => b.is_active).length,
      patients: patients.length,
      appointments: appointments.length,
      revenue,
    };
  }, [branches, patients, appointments, treatments]);

  const addBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clinic || !form.name.trim()) return;
    const row: ClinicBranch = {
      id: uid("branch"),
      clinic_id: clinic.id,
      name: form.name.trim(),
      name_en: form.name_en.trim() || null,
      city: form.city.trim() || null,
      address: form.address.trim() || null,
      phone: form.phone.trim() || null,
      manager_name: form.manager_name.trim() || null,
      is_hq: branches.length === 0,
      is_active: true,
      created_at: new Date().toISOString(),
    };
    await supabase.from("clinic_branches").insert(row);
    toast.success(ar ? "تم إضافة الفرع" : "Branch added");
    setForm({ name: "", name_en: "", city: "", address: "", phone: "", manager_name: "" });
    setShowForm(false);
    load();
  };

  const setHq = async (id: string) => {
    if (!clinic) return;
    for (const b of branches) {
      await supabase.from("clinic_branches").update({ is_hq: b.id === id }).eq("id", b.id);
    }
    toast.success(ar ? "تم تعيين المقر الرئيسي" : "HQ updated");
    load();
  };

  const toggleActive = async (b: ClinicBranch) => {
    await supabase.from("clinic_branches").update({ is_active: !b.is_active }).eq("id", b.id);
    load();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={ar ? "إدارة الفروع" : "Branch management"}
        description={ar ? "إشراف مركزي على جميع فروع العيادة" : "Central oversight across clinic branches"}
        action={
          <Button size="sm" onClick={() => setShowForm((v) => !v)}>
            <Plus size={16} /> {ar ? "فرع جديد" : "New branch"}
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={ar ? "فروع نشطة" : "Active branches"} value={oversight.branches} icon={<Building2 size={22} />} glow="#0B3D56" />
        <StatCard label={ar ? "مرضى الشبكة" : "Network patients"} value={oversight.patients} icon={<MapPin size={22} />} glow="#00C2CB" />
        <StatCard label={ar ? "مواعيد" : "Appointments"} value={oversight.appointments} icon={<Star size={22} />} glow="#8b5cf6" />
        <StatCard label={ar ? "إيرادات العلاجات" : "Treatment revenue"} value={`${oversight.revenue} ₪`} icon={<Phone size={22} />} glow="#10b981" />
      </div>

      {showForm && (
        <Card title={ar ? "إضافة فرع" : "Add branch"}>
          <form onSubmit={addBranch} className="grid gap-3 sm:grid-cols-2">
            <Input label={ar ? "الاسم *" : "Name *"} value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required />
            <Input label={ar ? "الاسم EN" : "Name EN"} value={form.name_en} onChange={(e) => setForm((f) => ({ ...f, name_en: e.target.value }))} dir="ltr" />
            <Input label={ar ? "المدينة" : "City"} value={form.city} onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))} />
            <Input label={ar ? "الهاتف" : "Phone"} value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} dir="ltr" />
            <Input label={ar ? "العنوان" : "Address"} value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} />
            <Input label={ar ? "المدير" : "Manager"} value={form.manager_name} onChange={(e) => setForm((f) => ({ ...f, manager_name: e.target.value }))} />
            <div className="sm:col-span-2"><Button type="submit">{ar ? "حفظ" : "Save"}</Button></div>
          </form>
        </Card>
      )}

      <Card title={ar ? "الفروع" : "Branches"}>
        {branches.length === 0 ? (
          <EmptyState icon={<Building2 size={40} />} title={ar ? "لا فروع بعد" : "No branches yet"} description={ar ? "أضف أول فرع لبدء الإشراف المركزي" : "Add your first branch"} />
        ) : (
          <div className="space-y-3">
            {branches.map((b) => (
              <div key={b.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 p-4 dark:border-slate-700">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-display font-bold text-heading">{ar ? b.name : (b.name_en || b.name)}</p>
                    {b.is_hq && <span className="rounded-full bg-cyan-100 px-2 py-0.5 text-[10px] font-bold text-cyan-800">{ar ? "مقر رئيسي" : "HQ"}</span>}
                    {!b.is_active && <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700">{ar ? "موقوف" : "Inactive"}</span>}
                  </div>
                  <p className="mt-1 text-xs text-muted-brand">
                    {[b.city, b.address, b.phone, b.manager_name].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <div className="flex gap-2">
                  {!b.is_hq && b.is_active && (
                    <Button size="sm" variant="ghost" onClick={() => setHq(b.id)}>{ar ? "تعيين كرئيسي" : "Set HQ"}</Button>
                  )}
                  <Button size="sm" variant="ghost" onClick={() => toggleActive(b)}>
                    {b.is_active ? (ar ? "إيقاف" : "Disable") : (ar ? "تفعيل" : "Enable")}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
