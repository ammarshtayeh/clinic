"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useClinic } from "@/lib/hooks/use-clinic";
import { PageHeader } from "@/components/ui/card";
import { StatSkeleton } from "@/components/ui/dialog";
import { format, addDays } from "date-fns";
import {
  appointmentStatusLabel, type AppointmentStatus, type Invoice,
} from "@/lib/types/database";
import { getSpecialty } from "@/lib/specialties/registry";
import { useLocale } from "@/lib/i18n/locale";
import { RoleDashboard, type DashboardData } from "@/components/dashboard/role-dashboards";
import { TrialBanner } from "@/components/layout/trial-banner";

const STATUS_COLORS: Record<string, string> = {
  scheduled: "#94a3b8", confirmed: "#0ea5e9", checked_in: "#8b5cf6",
  in_progress: "#f59e0b", completed: "#10b981", cancelled: "#f43f5e", no_show: "#fb923c",
};

export default function DashboardPage() {
  const { clinic, membership, profile, loading: clinicLoading } = useClinic();
  const { t, locale } = useLocale();
  const [stats, setStats] = useState({ patients: 0, todayAppointments: 0, treatments: 0, pendingInvoices: 0, revenue: 0 });
  const [recentAppointments, setRecentAppointments] = useState<DashboardData["recentAppointments"]>([]);
  const [allAppointments, setAllAppointments] = useState<Array<{ appointment_date: string; status: string }>>([]);
  const [openInvoices, setOpenInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();
  const role = membership?.role;
  const spec = getSpecialty(clinic?.specialty);
  const dayNames = locale === "ar"
    ? ["أحد", "اثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة", "سبت"]
    : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const loadDash = () => {
    if (clinicLoading) return;
    if (!clinic) { setLoading(false); return; }
    const today = format(new Date(), "yyyy-MM-dd");
    const monthStart = format(new Date(new Date().getFullYear(), new Date().getMonth(), 1), "yyyy-MM-dd");

    Promise.all([
      supabase.from("patients").select("id", { count: "exact", head: true }).eq("clinic_id", clinic.id).eq("is_active", true),
      supabase.from("appointments").select("id", { count: "exact", head: true }).eq("clinic_id", clinic.id).eq("appointment_date", today),
      supabase.from("treatments").select("id", { count: "exact", head: true }).eq("clinic_id", clinic.id).eq("status", "planned"),
      supabase.from("invoices").select("id", { count: "exact", head: true }).eq("clinic_id", clinic.id).in("status", ["issued", "partial"]),
      supabase.from("invoices").select("paid_amount").eq("clinic_id", clinic.id).gte("created_at", monthStart),
      // Cliniko/Dentrix: today's board needs patient_id for one-click chart/bill
      supabase.from("appointments").select("id, patient_id, appointment_date, start_time, status, notes, patient:patients(full_name, file_number)")
        .eq("clinic_id", clinic.id).eq("appointment_date", today).order("start_time"),
      supabase.from("appointments").select("appointment_date, status").eq("clinic_id", clinic.id),
      supabase.from("invoices").select("*, patient:patients(full_name)").eq("clinic_id", clinic.id).in("status", ["issued", "partial"]).limit(5),
    ]).then(([patients, appointments, treatments, invoices, revenueData, recent, all, open]) => {
      const revenue = (revenueData.data ?? []).reduce((s, i) => s + Number(i.paid_amount), 0);
      setStats({
        patients: patients.count ?? 0,
        todayAppointments: appointments.count ?? 0,
        treatments: treatments.count ?? 0,
        pendingInvoices: invoices.count ?? 0,
        revenue,
      });
      setRecentAppointments((recent.data ?? []) as unknown as DashboardData["recentAppointments"]);
      setAllAppointments((all.data ?? []) as typeof allAppointments);
      setOpenInvoices((open.data ?? []) as Invoice[]);
      setLoading(false);
    });
  };

  useEffect(() => {
    loadDash();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clinic, clinicLoading, supabase]);

  const statusBreakdown = useMemo(() => {
    const counts: Record<string, number> = {};
    allAppointments.forEach((a) => { counts[a.status] = (counts[a.status] ?? 0) + 1; });
    return Object.entries(counts)
      .map(([status, value]) => ({
        label: appointmentStatusLabel(status as AppointmentStatus, locale),
        value,
        color: STATUS_COLORS[status] ?? "#94a3b8",
      }))
      .sort((a, b) => b.value - a.value);
  }, [allAppointments, locale]);

  const weekBars = useMemo(() => {
    const today = new Date();
    return Array.from({ length: 7 }, (_, i) => {
      const d = addDays(today, i);
      const key = format(d, "yyyy-MM-dd");
      return {
        label: i === 0 ? (locale === "ar" ? "اليوم" : "Today") : dayNames[d.getDay()],
        value: allAppointments.filter((a) => a.appointment_date === key).length,
      };
    });
  }, [allAppointments, dayNames, locale]);

  const revenueTrend = useMemo(() => {
    const base = Math.max(stats.revenue, 300);
    return [base * 0.4, base * 0.55, base * 0.5, base * 0.7, base * 0.85, base * 0.78, base].map(Math.round);
  }, [stats.revenue]);

  const data: DashboardData = {
    stats,
    recentAppointments,
    statusBreakdown,
    weekBars,
    revenueTrend,
    openInvoices,
    accent: spec.theme.accent,
    chartLabel: spec.chartLabel,
    onRefresh: loadDash,
  };

  return (
    <div>
      <TrialBanner />
      <PageHeader
        title={`${t.dashboard.title} — ${profile?.full_name?.split(" ")[0] ?? ""}`}
        description={`${clinic?.name ?? ""} · ${locale === "ar" ? spec.label_ar : spec.label_en}`}
        badge={
          <span
            className="rounded-full px-3 py-1 text-xs font-black"
            style={{ background: spec.theme.badgeBg, color: spec.theme.badgeText }}
          >
            {role ? t.roles[role] : spec.short_ar}
          </span>
        }
      />
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <StatSkeleton key={i} />)}
        </div>
      ) : (
        <RoleDashboard role={role} data={data} />
      )}
    </div>
  );
}
