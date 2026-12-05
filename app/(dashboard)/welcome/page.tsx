"use client";

import Link from "next/link";
import { useClinic } from "@/lib/hooks/use-clinic";
import { useLocale } from "@/lib/i18n/locale";
import {
  getSpecialty,
  specialtyPrimaryHref,
  specialtyPrimaryLabel,
  specialtyWelcomeBlurb,
} from "@/lib/specialties/registry";
import { canAccess, effectiveRole, type Permission } from "@/lib/permissions";
import { Button } from "@/components/ui/button";
import { SpecialtyCoveragePanel } from "@/components/clinical/specialty-coverage-panel";
import {
  ArrowLeft, ArrowRight, LayoutDashboard, Calendar, Users,
  FileSignature, FileText, BarChart3, Sparkles,
} from "lucide-react";
import type { SpecialtyCode } from "@/lib/specialties/registry";

export default function SpecialtyWelcomePage() {
  const { clinic, profile, loading, membership } = useClinic();
  const { t, locale } = useLocale();
  const spec = getSpecialty(clinic?.specialty);
  const primaryHref = specialtyPrimaryHref(clinic?.specialty);
  const primaryLabel = specialtyPrimaryLabel(clinic?.specialty, locale);
  const blurb = specialtyWelcomeBlurb(clinic?.specialty, locale);
  const Arrow = locale === "ar" ? ArrowLeft : ArrowRight;
  const firstName = profile?.full_name?.split(" ")[0];
  const role = effectiveRole(membership?.role, !!clinic);

  /** Role-first landing paths (Cliniko reception / Dentrix doctor home). */
  const path = (role === "receptionist"
    ? [
        { href: "/dashboard", label: locale === "ar" ? "لوحة التوجيه" : "Routing board", icon: LayoutDashboard, permission: "dashboard" as Permission },
        { href: "/appointments", label: t.welcome.todayAppts, icon: Calendar, permission: "appointments" as Permission },
        { href: "/patients", label: t.welcome.pathPatients, icon: Users, permission: "patients" as Permission },
        { href: "/consent-forms", label: t.welcome.pathConsents, icon: FileSignature, permission: "consent_forms" as Permission },
        { href: "/privacy", label: locale === "ar" ? "موافقة خصوصية" : "Privacy consent", icon: FileSignature, permission: "privacy" as Permission },
      ]
    : role === "accountant"
      ? [
          { href: "/dashboard", label: locale === "ar" ? "المستحقات" : "Receivables", icon: LayoutDashboard, permission: "dashboard" as Permission },
          { href: "/invoices", label: t.welcome.pathInvoices, icon: FileText, permission: "invoices" as Permission },
          { href: "/reports", label: t.welcome.pathReports, icon: BarChart3, permission: "reports" as Permission },
          { href: "/payroll", label: locale === "ar" ? "الرواتب" : "Payroll", icon: BarChart3, permission: "payroll" as Permission },
          { href: "/subscription", label: locale === "ar" ? "اشتراك المنصة" : "Subscription", icon: FileText, permission: "subscription_billing" as Permission },
        ]
      : role === "doctor"
        ? [
            { href: "/dashboard", label: locale === "ar" ? "جدول اليوم" : "Today schedule", icon: LayoutDashboard, permission: "dashboard" as Permission },
            { href: primaryHref, label: primaryLabel, icon: Sparkles, permission: "clinical_chart" as Permission },
            { href: "/appointments", label: t.welcome.todayAppts, icon: Calendar, permission: "appointments" as Permission },
            { href: "/prescriptions", label: locale === "ar" ? "وصفات" : "Rx", icon: FileText, permission: "prescriptions" as Permission },
            { href: "/patients", label: t.welcome.pathPatients, icon: Users, permission: "patients" as Permission },
          ]
        : [
            { href: "/dashboard", label: t.welcome.goDashboard, icon: LayoutDashboard, permission: "dashboard" as Permission },
            { href: "/appointments", label: t.welcome.todayAppts, icon: Calendar, permission: "appointments" as Permission },
            { href: "/patients", label: t.welcome.pathPatients, icon: Users, permission: "patients" as Permission },
            { href: "/consent-forms", label: t.welcome.pathConsents, icon: FileSignature, permission: "consent_forms" as Permission },
            { href: "/invoices", label: t.welcome.pathInvoices, icon: FileText, permission: "invoices" as Permission },
            { href: "/reports", label: t.welcome.pathReports, icon: BarChart3, permission: "reports" as Permission },
          ]
  ).filter((item) => canAccess(role, item.permission));

  if (loading) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3">
        <div className="nx-loader" />
        <p className="nx-label">{t.loading}</p>
      </div>
    );
  }

  return (
    <div className="page-enter-stagger space-y-6">
      <div className="relative overflow-hidden rounded-3xl border border-white/10 shadow-cinema dark:border-slate-800">
        <div
          className="absolute inset-0 opacity-95"
          style={{
            background: `radial-gradient(ellipse 70% 80% at 100% 0%, ${spec.theme.accent}35, transparent), linear-gradient(145deg, ${spec.theme.sidebarFrom}, ${spec.theme.sidebarTo})`,
          }}
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.08]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
            maskImage: "radial-gradient(ellipse 70% 60% at 50% 40%, #000, transparent)",
          }}
          aria-hidden
        />
        <div className="relative z-10 grid gap-8 p-8 md:grid-cols-[1.35fr_0.65fr] md:p-10">
          <div className="text-white">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-bold backdrop-blur">
              <Sparkles size={14} />
              {locale === "ar" ? spec.label_ar : spec.label_en}
            </div>
            <h1 className="font-display text-3xl font-bold leading-tight md:text-4xl">
              {t.welcome.title}
              {firstName ? `، ${firstName}` : ""}
            </h1>
            <p className="mt-3 max-w-xl text-base text-white/85">{t.welcome.subtitle}</p>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/70">{blurb}</p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={primaryHref}>
                <Button size="lg" className="!bg-white !text-slate-950 shadow-lg hover:!brightness-95">
                  {t.welcome.openPrimary}
                  <span className="mx-1 opacity-40">·</span>
                  {primaryLabel}
                  <Arrow size={16} className="ms-1 inline" />
                </Button>
              </Link>
              <Link href="/dashboard">
                <Button size="lg" variant="ghost" className="!border-white/20 !bg-white/10 !text-white hover:!bg-white/15">
                  <LayoutDashboard size={16} className="me-1 inline" />
                  {t.welcome.goDashboard}
                </Button>
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-center rounded-2xl border border-white/15 bg-black/20 p-5 backdrop-blur">
            <p className="mb-1 text-[10px] font-black uppercase tracking-widest text-white/45">{t.welcome.openPrimary}</p>
            <p className="mb-4 text-lg font-bold text-white">{primaryLabel}</p>
            <Link
              href={primaryHref}
              className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-slate-950 transition hover:brightness-110"
              style={{ background: spec.theme.accentLight }}
            >
              {spec.chartLabel}
              <Arrow size={14} />
            </Link>
          </div>
        </div>
      </div>

      <SpecialtyCoveragePanel specialty={(clinic?.specialty ?? "dental") as SpecialtyCode} />

      <div>
        <p className="mb-3 text-xs font-bold uppercase tracking-widest text-muted-brand">{t.welcome.secondary}</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {path.map(({ href, label, icon: Icon }, i) => (
            <Link
              key={href}
              href={href}
              className="group flex items-center gap-3 rounded-2xl border-2 border-[color:var(--line)] bg-[var(--surface)] p-4 transition hover:border-[#00C2CB]/50 hover:shadow-md"
            >
              <span className="ui-step-num ui-step-num-active group-hover:brightness-110">
                <Icon size={16} />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-black text-[#0A7A84] dark:text-[#7ef0f6]">0{i + 1}</p>
                <p className="truncate text-sm font-bold text-heading">{label}</p>
              </div>
              <Arrow size={14} className="ms-auto shrink-0 text-[color:var(--muted)] group-hover:text-[#00C2CB]" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
