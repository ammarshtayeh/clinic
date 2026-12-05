"use client";

import Link from "next/link";
import {
  Users, Calendar, Stethoscope, UserPlus, CalendarPlus, Receipt,
  Wallet, Clock, AlertTriangle, Pill, FileSignature,
} from "lucide-react";
import { StatCard, Card, QuickAction } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { Donut, MiniBars, Sparkline } from "@/components/ui/charts";
import { Button } from "@/components/ui/button";
import { HelpTip } from "@/components/ui/help-tip";
import { useLocale } from "@/lib/i18n/locale";
import type { Invoice, MemberRole } from "@/lib/types/database";
import { QuickBookButton } from "@/components/appointments/quick-book-modal";
import { specialtyPrimaryHref } from "@/lib/specialties/registry";
import { useClinic } from "@/lib/hooks/use-clinic";
import { RoutingBoard, type RoutingAppt } from "@/components/dashboard/routing-board";

export interface DashboardData {
  stats: { patients: number; todayAppointments: number; treatments: number; pendingInvoices: number; revenue: number };
  recentAppointments: Array<{
    id: string; patient_id: string; appointment_date: string; start_time: string; status: string;
    notes?: string | null;
    patient: { full_name: string; file_number?: string } | null;
  }>;
  statusBreakdown: Array<{ label: string; value: number; color: string }>;
  weekBars: Array<{ label: string; value: number }>;
  revenueTrend: number[];
  openInvoices: Invoice[];
  accent: string;
  chartLabel: string;
  onRefresh?: () => void;
}

export function RoleDashboard({ role, data }: { role: MemberRole | undefined; data: DashboardData }) {
  if (role === "doctor") return <DoctorDash data={data} />;
  if (role === "receptionist") return <ReceptionDash data={data} />;
  if (role === "accountant") return <AccountantDash data={data} />;
  return <OwnerDash data={data} />;
}

function asRouting(items: DashboardData["recentAppointments"]): RoutingAppt[] {
  return items.map((a) => ({
    id: a.id,
    patient_id: a.patient_id,
    appointment_date: a.appointment_date,
    start_time: a.start_time,
    status: a.status,
    notes: a.notes ?? null,
    patient: a.patient,
  }));
}

function OwnerDash({ data }: { data: DashboardData }) {
  const { t, locale } = useLocale();
  const { clinic } = useClinic();
  const clinicalHref = specialtyPrimaryHref(clinic?.specialty);
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-widest text-muted-brand">
          {locale === "ar" ? "إجراءات بنقرة" : "One-click actions"}
        </p>
        <HelpTip
          tipAr="ابدأ من لوحة التوجيه بالأسفل: وصول المريض → الفحص → الفاتورة دون التنقل بين القوائم."
          tipEn="Start from the routing board below: arrive → exam → bill without hunting menus."
        />
      </div>
      <div className="mb-6 flex flex-wrap gap-3">
        <QuickAction href="/patients/new" label={t.dashboard.newPatient} icon={<UserPlus size={20} />} color={`linear-gradient(135deg,${data.accent},${data.accent})`} />
        <QuickAction href="/appointments/new" label={t.dashboard.newAppointment} icon={<CalendarPlus size={20} />} color="linear-gradient(135deg,#6366f1,#4f46e5)" />
        <QuickAction href={clinicalHref} label={data.chartLabel} icon={<Stethoscope size={20} />} color="linear-gradient(135deg,#14b8a6,#0d9488)" />
        <QuickAction href="/invoices/new" label={t.nav.invoices} icon={<Receipt size={20} />} color="linear-gradient(135deg,#f59e0b,#d97706)" />
        <QuickAction href="/prescriptions" label={t.nav.prescriptions} icon={<Pill size={20} />} color="linear-gradient(135deg,#ec4899,#db2777)" />
        <QuickAction href="/consent-forms" label={t.nav.consentForms} icon={<FileSignature size={20} />} color="linear-gradient(135deg,#0ea5e9,#0284c7)" />
      </div>
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label={t.dashboard.patients} value={data.stats.patients} icon={<Users size={22} />} glow={data.accent} />
        <StatCard label={t.dashboard.todayAppointments} value={data.stats.todayAppointments} icon={<Calendar size={22} />} glow="#6366f1" />
        <StatCard label={t.dashboard.pendingInvoices} value={data.stats.pendingInvoices} icon={<AlertTriangle size={22} />} glow="#f59e0b" />
        <StatCard label={t.dashboard.revenue} value={`${data.stats.revenue}`} icon={<Wallet size={22} />} glow="#10b981" />
      </div>
      <div className="mb-6">
        <RoutingBoard appointments={asRouting(data.recentAppointments)} onChanged={data.onRefresh} />
      </div>
      <SharedCharts data={data} />
    </>
  );
}

function DoctorDash({ data }: { data: DashboardData }) {
  const { t, locale } = useLocale();
  const { clinic } = useClinic();
  const clinicalHref = specialtyPrimaryHref(clinic?.specialty);
  const waiting = data.recentAppointments.filter((a) => a.status === "checked_in" || a.status === "confirmed");
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-widest text-muted-brand">
          {locale === "ar" ? "يوم الطبيب" : "Doctor day"}
        </p>
        <HelpTip
          tipAr="المرضى في «بانتظار» جاهزون للفحص. اضغط بدء الفحص ثم افتح المخطط السريري."
          tipEn="Patients in Waiting are ready. Tap Start, then open the clinical chart."
        />
      </div>
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label={t.dashboard.todaySchedule} value={data.stats.todayAppointments} icon={<Calendar size={22} />} glow={data.accent} />
        <StatCard label={t.dashboard.waiting} value={waiting.length} icon={<Clock size={22} />} glow="#8b5cf6" />
        <StatCard label={t.dashboard.treatments} value={data.stats.treatments} icon={<Stethoscope size={22} />} glow="#0ea5e9" />
      </div>
      <div className="mb-6 flex flex-wrap gap-3">
        <Link href={clinicalHref}><Button>{data.chartLabel}</Button></Link>
        <Link href="/consultation"><Button variant="ghost">{t.nav.consultation}</Button></Link>
        <Link href="/prescriptions"><Button variant="ghost">{t.nav.prescriptions}</Button></Link>
        <Link href="/treatments"><Button variant="ghost">{t.nav.treatments}</Button></Link>
      </div>
      <RoutingBoard appointments={asRouting(data.recentAppointments)} onChanged={data.onRefresh} />
    </>
  );
}

function ReceptionDash({ data }: { data: DashboardData }) {
  const { t, locale } = useLocale();
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-widest text-muted-brand">
          {locale === "ar" ? "يوم الاستقبال" : "Front desk day"}
        </p>
        <HelpTip
          tipAr="عند وصول المريض اضغط «وصول». عند الخروج أكمل الفاتورة من عمود الكرسي."
          tipEn="On arrival tap Arrived. At exit, bill from the In-chair column."
        />
      </div>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <QuickBookButton />
        <QuickAction href="/patients/new" label={t.dashboard.newPatient} icon={<UserPlus size={20} />} color={`linear-gradient(135deg,${data.accent},${data.accent})`} />
        <QuickAction href="/appointments" label={t.nav.appointments} icon={<Calendar size={20} />} color="linear-gradient(135deg,#6366f1,#4f46e5)" />
        <QuickAction href="/consent-forms" label={t.nav.consentForms} icon={<FileSignature size={20} />} color="linear-gradient(135deg,#0ea5e9,#0284c7)" />
        <QuickAction href="/privacy" label={t.nav.privacy} icon={<FileSignature size={20} />} color="linear-gradient(135deg,#64748b,#475569)" />
      </div>
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label={t.dashboard.todayAppointments} value={data.stats.todayAppointments} icon={<Calendar size={22} />} glow={data.accent} />
        <StatCard label={t.dashboard.patients} value={data.stats.patients} icon={<Users size={22} />} glow="#0ea5e9" />
        <StatCard label={t.dashboard.waiting} value={data.recentAppointments.filter((a) => a.status === "checked_in").length} icon={<Clock size={22} />} glow="#8b5cf6" />
      </div>
      <RoutingBoard appointments={asRouting(data.recentAppointments)} onChanged={data.onRefresh} />
    </>
  );
}

function AccountantDash({ data }: { data: DashboardData }) {
  const { t, locale } = useLocale();
  const outstanding = data.openInvoices.reduce((s, i) => s + (Number(i.total) - Number(i.paid_amount)), 0);
  return (
    <>
      <div className="mb-4 flex justify-end">
        <HelpTip
          tipAr="ركّز على الفواتير المفتوحة ثم الرواتب واشتراك المنصة من القائمة."
          tipEn="Focus open invoices, then payroll and platform subscription from the menu."
        />
      </div>
      <div className="mb-6 flex flex-wrap gap-3">
        <QuickAction href="/invoices" label={t.nav.invoices} icon={<Receipt size={20} />} color="linear-gradient(135deg,#f59e0b,#d97706)" />
        <QuickAction href="/reports" label={t.nav.reports} icon={<Wallet size={20} />} color="linear-gradient(135deg,#10b981,#059669)" />
        <QuickAction href="/payroll" label={t.nav.payroll} icon={<Wallet size={20} />} color="linear-gradient(135deg,#6366f1,#4f46e5)" />
        <QuickAction href="/subscription" label={t.nav.subscription} icon={<Wallet size={20} />} color="linear-gradient(135deg,#0B3D56,#0A7A84)" />
      </div>
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label={t.dashboard.collected} value={`${data.stats.revenue}`} icon={<Wallet size={22} />} glow="#10b981" />
        <StatCard label={t.dashboard.outstanding} value={`${outstanding}`} icon={<AlertTriangle size={22} />} glow="#f59e0b" />
        <StatCard label={t.dashboard.pendingInvoices} value={data.stats.pendingInvoices} icon={<Receipt size={22} />} glow="#6366f1" />
      </div>
      <div className="mb-6">
        <Sparkline data={data.revenueTrend} color="#10b981" />
      </div>
      <Card>
        <h3 className="mb-3 font-black">{t.dashboard.outstanding}</h3>
        <ul className="space-y-2 text-sm">
          {data.openInvoices.map((inv) => (
            <li key={inv.id} className="flex justify-between rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-800">
              <Link href={`/invoices/${inv.id}`} className="font-bold text-[color:var(--accent-deep)] dark:text-[color:var(--accent-light)]">#{inv.invoice_number}</Link>
              <span>{Number(inv.total) - Number(inv.paid_amount)}</span>
            </li>
          ))}
          {data.openInvoices.length === 0 && <li className="text-slate-400">{locale === "ar" ? "لا مستحقات" : "Nothing outstanding"}</li>}
        </ul>
      </Card>
    </>
  );
}

function SharedCharts({ data }: { data: DashboardData }) {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <AppointmentList items={data.recentAppointments} />
      </Card>
      <div className="space-y-4">
        <Card><Donut segments={data.statusBreakdown} centerValue={data.statusBreakdown.reduce((s, x) => s + x.value, 0)} /></Card>
        <Card><MiniBars data={data.weekBars} color={data.accent} /></Card>
      </div>
    </div>
  );
}

function AppointmentList({ items }: { items: DashboardData["recentAppointments"] }) {
  if (!items.length) return <p className="text-sm text-slate-400">—</p>;
  return (
    <ul className="space-y-2">
      {items.map((a) => (
        <li key={a.id} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-sm dark:bg-slate-800">
          <div>
            <p className="font-bold">{a.patient?.full_name ?? "—"}</p>
            <p className="text-xs text-slate-400" dir="ltr">{a.appointment_date} {a.start_time?.slice(0, 5)}</p>
          </div>
          <StatusBadge status={a.status} type="appointment" />
        </li>
      ))}
    </ul>
  );
}
