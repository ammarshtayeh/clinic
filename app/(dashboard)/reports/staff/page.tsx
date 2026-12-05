"use client";

import { useEffect, useState } from "react";
import { UserCheck, RefreshCw, Printer } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useClinic } from "@/lib/hooks/use-clinic";
import { useLocale } from "@/lib/i18n/locale";
import { PageHeader, Card, StatCard } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "@/lib/toast-store";
import { uid } from "@/lib/mock/seed";
import { buildMonthlyPerformance, monthPeriod } from "@/lib/ops/performance";
import type { StaffPerformanceReport } from "@/lib/types/ops";
import type { Appointment, ClinicMember, Invoice, Profile, Treatment } from "@/lib/types/database";

export default function StaffReportsPage() {
  const { clinic } = useClinic();
  const { locale } = useLocale();
  const ar = locale === "ar";
  const supabase = createClient();
  const [period, setPeriod] = useState(monthPeriod());
  const [rows, setRows] = useState<StaffPerformanceReport[]>([]);
  const [generating, setGenerating] = useState(false);

  const load = async () => {
    if (!clinic) return;
    const { data } = await supabase
      .from("staff_performance_reports")
      .select("*")
      .eq("clinic_id", clinic.id)
      .eq("period", period)
      .order("role_kind");
    setRows((data ?? []) as StaffPerformanceReport[]);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clinic?.id, period]);

  const generate = async () => {
    if (!clinic) return;
    setGenerating(true);
    const [members, profiles, appointments, treatments, invoices] = await Promise.all([
      supabase.from("clinic_members").select("*").eq("clinic_id", clinic.id).eq("is_active", true),
      supabase.from("profiles").select("*"),
      supabase.from("appointments").select("*").eq("clinic_id", clinic.id),
      supabase.from("treatments").select("*").eq("clinic_id", clinic.id),
      supabase.from("invoices").select("*").eq("clinic_id", clinic.id),
    ]);

    const built = buildMonthlyPerformance({
      clinicId: clinic.id,
      period,
      members: (members.data ?? []) as ClinicMember[],
      profiles: (profiles.data ?? []) as Profile[],
      appointments: (appointments.data ?? []) as Appointment[],
      treatments: (treatments.data ?? []) as Treatment[],
      invoices: (invoices.data ?? []) as Invoice[],
    });

    // replace existing period rows
    const existing = ((await supabase.from("staff_performance_reports").select("id").eq("clinic_id", clinic.id).eq("period", period)).data ?? []) as { id: string }[];
    for (const e of existing) {
      await supabase.from("staff_performance_reports").delete().eq("id", e.id);
    }
    for (const row of built) {
      await supabase.from("staff_performance_reports").insert({ ...row, id: uid("perf") });
    }
    toast.success(ar ? "تم توليد التقرير الشهري" : "Monthly report generated");
    setGenerating(false);
    load();
  };

  const doctors = rows.filter((r) => r.role_kind === "doctor");
  const nurses = rows.filter((r) => r.role_kind === "nurse");
  const totalRevenue = doctors.reduce((s, r) => s + r.revenue, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title={ar ? "تقارير أداء الطاقم الشهرية" : "Monthly staff performance"}
        description={ar ? "تقرير تلقائي لكل طبيب وممرضة" : "Automatic report per doctor and nurse"}
        action={
          <div className="flex flex-wrap gap-2 print:hidden">
            <input
              type="month"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              dir="ltr"
            />
            <Button size="sm" onClick={generate} loading={generating}>
              <RefreshCw size={14} /> {ar ? "توليد تلقائي" : "Auto-generate"}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => window.print()}>
              <Printer size={14} /> {ar ? "طباعة" : "Print"}
            </Button>
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label={ar ? "أطباء" : "Doctors"} value={doctors.length} icon={<UserCheck size={22} />} glow="#0B3D56" />
        <StatCard label={ar ? "تمريض / دعم" : "Nursing staff"} value={nurses.length} icon={<UserCheck size={22} />} glow="#00C2CB" />
        <StatCard label={ar ? "إيراد الأطباء" : "Doctor revenue"} value={`${totalRevenue} ₪`} icon={<UserCheck size={22} />} glow="#10b981" />
      </div>

      <Card title={ar ? "الأطباء" : "Doctors"}>
        {doctors.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-brand">{ar ? "ولّد التقرير لعرض البيانات" : "Generate the report to see data"}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-start text-muted-brand">
                  <th className="py-2 pe-3">{ar ? "الاسم" : "Name"}</th>
                  <th className="py-2 pe-3">{ar ? "مواعيد" : "Appts"}</th>
                  <th className="py-2 pe-3">{ar ? "علاجات" : "Treatments"}</th>
                  <th className="py-2 pe-3">{ar ? "مرضى" : "Patients"}</th>
                  <th className="py-2 pe-3">{ar ? "إيراد" : "Revenue"}</th>
                </tr>
              </thead>
              <tbody>
                {doctors.map((r) => (
                  <tr key={r.id} className="border-b border-slate-100">
                    <td className="py-3 pe-3 font-bold text-heading">{r.member_name}</td>
                    <td className="py-3 pe-3">{r.appointments}</td>
                    <td className="py-3 pe-3">{r.completed_treatments}</td>
                    <td className="py-3 pe-3">{r.patients_seen}</td>
                    <td className="py-3 pe-3 font-bold">{r.revenue} ₪</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Card title={ar ? "التمريض / الاستقبال السريري" : "Nursing / clinical support"}>
        {nurses.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-brand">{ar ? "لا بيانات" : "No data"}</p>
        ) : (
          <div className="space-y-3">
            {nurses.map((r) => (
              <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 p-4">
                <div>
                  <p className="font-bold text-heading">{r.member_name}</p>
                  <p className="text-xs text-muted-brand">{r.notes || (ar ? "تحضير ومتابعة المرضى" : "Patient prep & follow-up")}</p>
                </div>
                <p className="text-sm font-bold text-heading">
                  {ar ? "مرضى تمت خدمتهم" : "Patients assisted"}: {r.patients_seen}
                </p>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
