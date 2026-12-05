"use client";

import { useEffect, useState } from "react";
import { Wallet, RefreshCw, Printer } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useClinic } from "@/lib/hooks/use-clinic";
import { useLocale } from "@/lib/i18n/locale";
import { PageHeader, Card, StatCard } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { HelpTip } from "@/components/ui/help-tip";
import { toast } from "@/lib/toast-store";
import { uid } from "@/lib/mock/seed";
import { calcPayrollNet, monthPeriod } from "@/lib/ops/performance";
import type { AttendanceRecord, PayrollRun } from "@/lib/types/ops";
import type { ClinicMember, Profile } from "@/lib/types/database";

export default function PayrollPage() {
  const { clinic } = useClinic();
  const { locale } = useLocale();
  const ar = locale === "ar";
  const supabase = createClient();
  const [period, setPeriod] = useState(monthPeriod());
  const [rows, setRows] = useState<PayrollRun[]>([]);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    if (!clinic) return;
    const { data } = await supabase.from("payroll_runs").select("*").eq("clinic_id", clinic.id).eq("period", period);
    setRows((data ?? []) as PayrollRun[]);
  };
  useEffect(() => { load(); }, [clinic?.id, period]);

  const generate = async () => {
    if (!clinic) return;
    setBusy(true);
    const [members, profiles, attendance] = await Promise.all([
      supabase.from("clinic_members").select("*").eq("clinic_id", clinic.id).eq("is_active", true),
      supabase.from("profiles").select("*"),
      supabase.from("attendance_records").select("*").eq("clinic_id", clinic.id).gte("date", `${period}-01`).lte("date", `${period}-31`),
    ]);
    const mems = (members.data ?? []) as ClinicMember[];
    const profs = (profiles.data ?? []) as Profile[];
    const att = (attendance.data ?? []) as AttendanceRecord[];

    const existing = ((await supabase.from("payroll_runs").select("id").eq("clinic_id", clinic.id).eq("period", period)).data ?? []) as { id: string }[];
    for (const e of existing) await supabase.from("payroll_runs").delete().eq("id", e.id);

    for (const m of mems) {
      if (m.role === "owner" && mems.length > 1) continue;
      const name = profs.find((p) => p.id === m.user_id)?.full_name ?? m.user_id;
      const mine = att.filter((a) => a.member_user_id === m.user_id);
      const present = mine.filter((a) => a.status === "present" || a.status === "late" || a.status === "half_day").length;
      const absent = mine.filter((a) => a.status === "absent").length;
      const leave = mine.filter((a) => a.status === "leave").length;
      const ot = mine.reduce((s, a) => s + Math.max(0, a.hours - 8), 0);
      const base = m.role === "doctor" ? 6500 : m.role === "receptionist" ? 3200 : 4000;
      const deductions = absent * Math.round(base / 22);
      const net = calcPayrollNet({
        base_salary: base, days_present: present, days_absent: absent, days_leave: leave,
        overtime_hours: ot, deductions: 0, bonuses: present >= 20 ? 100 : 0,
      });
      await supabase.from("payroll_runs").insert({
        id: uid("pay"), clinic_id: clinic.id, period, member_user_id: m.user_id, member_name: name,
        role_label: m.role === "receptionist" ? "nurse" : m.role,
        base_salary: base, days_present: present, days_absent: absent, days_leave: leave,
        overtime_hours: ot, deductions, bonuses: present >= 20 ? 100 : 0, net_pay: net - deductions,
        status: "draft", generated_at: new Date().toISOString(),
      } satisfies PayrollRun);
    }
    toast.success(ar ? "تم حساب الرواتب من الحضور" : "Payroll calculated from attendance");
    setBusy(false);
    load();
  };

  const markPaid = async (id: string) => {
    await supabase.from("payroll_runs").update({ status: "paid" }).eq("id", id);
    load();
  };

  const total = rows.reduce((s, r) => s + r.net_pay, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title={ar ? "الرواتب" : "Payroll"}
        description={ar ? "حساب تلقائي من سجل الحضور" : "Auto-calc from attendance logs"}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <HelpTip
              tipAr="احسب الرواتب بعد إغلاق شهر الحضور. الصافي = الراتب − الغياب + الإضافي + المكافآت."
              tipEn="Run payroll after closing the attendance month. Net = salary − absences + OT + bonuses."
            />
            <input type="month" value={period} onChange={(e) => setPeriod(e.target.value)} className="rounded-xl border px-3 py-2 text-sm" dir="ltr" />
            <Button size="sm" loading={busy} onClick={generate}><RefreshCw size={14} /> {ar ? "حساب" : "Calculate"}</Button>
            <Button size="sm" variant="ghost" onClick={() => window.print()}><Printer size={14} /></Button>
          </div>
        }
      />
      <StatCard label={ar ? "إجمالي الصافي" : "Total net"} value={`${total} ₪`} icon={<Wallet size={22} />} glow="#10b981" />
      <Card>
        {rows.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-brand">{ar ? "اضغط حساب لتوليد كشف الرواتب" : "Click Calculate to generate payroll"}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-muted-brand">
                  <th className="py-2 pe-3 text-start">{ar ? "الموظف" : "Staff"}</th>
                  <th className="py-2 pe-3 text-start">{ar ? "حضور" : "Present"}</th>
                  <th className="py-2 pe-3 text-start">{ar ? "غياب" : "Absent"}</th>
                  <th className="py-2 pe-3 text-start">{ar ? "صافي" : "Net"}</th>
                  <th className="py-2 pe-3 text-start">{ar ? "حالة" : "Status"}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-b border-slate-100">
                    <td className="py-3 pe-3 font-bold">{r.member_name}</td>
                    <td className="py-3 pe-3">{r.days_present}</td>
                    <td className="py-3 pe-3">{r.days_absent}</td>
                    <td className="py-3 pe-3 font-bold">{r.net_pay} ₪</td>
                    <td className="py-3 pe-3">
                      {r.status !== "paid" ? (
                        <Button size="sm" variant="ghost" onClick={() => markPaid(r.id)}>{ar ? "تعليم كمدفوع" : "Mark paid"}</Button>
                      ) : (
                        <span className="text-xs font-bold text-emerald-600">{ar ? "مدفوع" : "Paid"}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
