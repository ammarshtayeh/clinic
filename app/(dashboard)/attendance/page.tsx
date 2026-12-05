"use client";

import { useEffect, useState } from "react";
import { Clock, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useClinic } from "@/lib/hooks/use-clinic";
import { useLocale } from "@/lib/i18n/locale";
import { PageHeader, Card, EmptyState } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { toast } from "@/lib/toast-store";
import { uid } from "@/lib/mock/seed";
import type { AttendanceRecord, AttendanceStatus, ClinicBranch } from "@/lib/types/ops";
import type { ClinicMember, Profile } from "@/lib/types/database";

const STATUS: { value: AttendanceStatus; ar: string; en: string }[] = [
  { value: "present", ar: "حاضر", en: "Present" },
  { value: "late", ar: "متأخر", en: "Late" },
  { value: "absent", ar: "غائب", en: "Absent" },
  { value: "leave", ar: "إجازة", en: "Leave" },
  { value: "half_day", ar: "نصف يوم", en: "Half day" },
];

export default function AttendancePage() {
  const { clinic } = useClinic();
  const { locale } = useLocale();
  const ar = locale === "ar";
  const supabase = createClient();
  const today = new Date().toISOString().slice(0, 10);
  const [date, setDate] = useState(today);
  const [rows, setRows] = useState<AttendanceRecord[]>([]);
  const [members, setMembers] = useState<(ClinicMember & { profile?: Profile })[]>([]);
  const [branches, setBranches] = useState<ClinicBranch[]>([]);
  const [form, setForm] = useState({
    member_user_id: "",
    branch_id: "",
    status: "present" as AttendanceStatus,
    check_in: "09:00",
    check_out: "17:00",
    notes: "",
  });

  const load = () => {
    if (!clinic) return;
    Promise.all([
      supabase.from("attendance_records").select("*").eq("clinic_id", clinic.id).eq("date", date).order("created_at", { ascending: false }),
      supabase.from("clinic_members").select("*, profile:profiles(*)").eq("clinic_id", clinic.id).eq("is_active", true),
      supabase.from("clinic_branches").select("*").eq("clinic_id", clinic.id).eq("is_active", true),
    ]).then(([a, m, b]) => {
      setRows((a.data ?? []) as AttendanceRecord[]);
      setMembers((m.data ?? []) as (ClinicMember & { profile?: Profile })[]);
      setBranches((b.data ?? []) as ClinicBranch[]);
      if (!form.member_user_id && m.data?.[0]) {
        setForm((f) => ({ ...f, member_user_id: (m.data![0] as ClinicMember).user_id }));
      }
    });
  };

  useEffect(load, [clinic, date, supabase]);

  const hoursBetween = (cin: string, cout: string) => {
    const [h1, m1] = cin.split(":").map(Number);
    const [h2, m2] = cout.split(":").map(Number);
    return Math.max(0, Math.round(((h2 * 60 + m2) - (h1 * 60 + m1)) / 60 * 10) / 10);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clinic || !form.member_user_id) return;
    const mem = members.find((m) => m.user_id === form.member_user_id);
    const name = mem?.profile?.full_name ?? form.member_user_id;
    const role = mem?.role === "receptionist" ? "nurse" : (mem?.role ?? "staff");
    const hours =
      form.status === "absent" || form.status === "leave"
        ? 0
        : form.status === "half_day"
          ? 4
          : hoursBetween(form.check_in, form.check_out);

    const row: AttendanceRecord = {
      id: uid("att"),
      clinic_id: clinic.id,
      branch_id: form.branch_id || null,
      member_user_id: form.member_user_id,
      member_name: name,
      role_label: role,
      date,
      check_in: form.status === "absent" || form.status === "leave" ? null : form.check_in,
      check_out: form.status === "absent" || form.status === "leave" ? null : form.check_out,
      status: form.status,
      hours,
      notes: form.notes || null,
      created_at: new Date().toISOString(),
    };
    await supabase.from("attendance_records").insert(row);
    toast.success(ar ? "تم تسجيل الحضور" : "Attendance saved");
    load();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={ar ? "تتبع الحضور" : "Attendance tracking"}
        description={ar ? "تسجيل يومي للطاقم — يغذي حساب الرواتب" : "Daily staff punches — feeds payroll"}
        action={
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" dir="ltr" />
        }
      />

      <Card title={ar ? "تسجيل حضور" : "Check in / out"}>
        <form onSubmit={save} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Select
            label={ar ? "الموظف" : "Staff"}
            value={form.member_user_id}
            onChange={(e) => setForm((f) => ({ ...f, member_user_id: e.target.value }))}
            options={members.map((m) => ({ value: m.user_id, label: m.profile?.full_name ?? m.user_id }))}
          />
          <Select
            label={ar ? "الفرع" : "Branch"}
            value={form.branch_id}
            onChange={(e) => setForm((f) => ({ ...f, branch_id: e.target.value }))}
            options={[{ value: "", label: ar ? "— بدون —" : "— none —" }, ...branches.map((b) => ({ value: b.id, label: ar ? b.name : (b.name_en || b.name) }))]}
          />
          <Select
            label={ar ? "الحالة" : "Status"}
            value={form.status}
            onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as AttendanceStatus }))}
            options={STATUS.map((s) => ({ value: s.value, label: ar ? s.ar : s.en }))}
          />
          <Input label={ar ? "دخول" : "Check-in"} value={form.check_in} onChange={(e) => setForm((f) => ({ ...f, check_in: e.target.value }))} dir="ltr" />
          <Input label={ar ? "خروج" : "Check-out"} value={form.check_out} onChange={(e) => setForm((f) => ({ ...f, check_out: e.target.value }))} dir="ltr" />
          <Input label={ar ? "ملاحظات" : "Notes"} value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} />
          <div className="sm:col-span-2 lg:col-span-3">
            <Button type="submit"><Plus size={14} /> {ar ? "حفظ" : "Save"}</Button>
          </div>
        </form>
      </Card>

      <Card title={ar ? `سجل ${date}` : `Log ${date}`}>
        {rows.length === 0 ? (
          <EmptyState icon={<Clock size={40} />} title={ar ? "لا سجلات لهذا اليوم" : "No records for this day"} />
        ) : (
          <div className="space-y-2">
            {rows.map((r) => (
              <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 p-3">
                <div>
                  <p className="font-bold text-heading">{r.member_name}</p>
                  <p className="text-xs text-muted-brand">
                    {r.role_label} · {STATUS.find((s) => s.value === r.status)?.[ar ? "ar" : "en"]}
                    {r.check_in ? ` · ${r.check_in}→${r.check_out ?? "…"}` : ""} · {r.hours}h
                  </p>
                </div>
                {r.notes && <p className="text-xs text-muted-brand">{r.notes}</p>}
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
