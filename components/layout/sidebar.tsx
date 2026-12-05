"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, Users, Calendar, Stethoscope, FileText,
  Settings, LogOut, ClipboardList, UserCog, Smile, BarChart3,
  CalendarDays, Pill, X, Menu, Sparkles, Eye, Ear, Scan, FileSignature,
  ClipboardPlus, FolderOpen, Bell, DoorOpen, Building2, Clock, Wallet,
  ShieldCheck, UserCheck,
} from "lucide-react";
import clsx from "clsx";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import { useClinic } from "@/lib/hooks/use-clinic";
import { canAccess, effectiveRole, type Permission } from "@/lib/permissions";
import { BRAND } from "@/lib/brand";
import { NexclinLogo } from "@/components/brand/nexclin-logo";
import {
  getSpecialty,
  specialtyHasModule,
  specialtyPrimaryHref,
  type SpecialtyModule,
} from "@/lib/specialties/registry";
import { useLocale } from "@/lib/i18n/locale";
import type { Messages } from "@/lib/i18n/messages";
import type { LucideIcon } from "lucide-react";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  permission: Permission;
  module: SpecialtyModule;
}

function chartIconFor(specialty: string): LucideIcon {
  switch (specialty) {
    case "cosmetic": return Sparkles;
    case "ophthalmology": return Eye;
    case "ent": return Ear;
    case "dermatology": return Scan;
    default: return Smile;
  }
}

function buildNavGroups(specialtyCode: string, t: Messages, locale: string) {
  const spec = getSpecialty(specialtyCode);
  const ChartIcon = chartIconFor(spec.id);
  const chartLabel = locale === "en" ? (spec.label_en + " chart") : spec.chartLabel;

  const groups: { title: string; items: NavItem[] }[] = [
    {
      title: t.nav.home,
      items: [
        { href: "/welcome", label: t.shortcuts.welcome, icon: DoorOpen, permission: "dashboard", module: "dashboard" },
        { href: "/dashboard", label: t.nav.dashboard, icon: LayoutDashboard, permission: "dashboard", module: "dashboard" },
        { href: "/notifications", label: t.nav.notifications, icon: Bell, permission: "notifications", module: "notifications" },
      ],
    },
    {
      title: t.nav.patients,
      items: [
        { href: "/patients", label: t.nav.patients, icon: Users, permission: "patients", module: "patients" },
        { href: specialtyPrimaryHref(specialtyCode), label: chartLabel, icon: ChartIcon, permission: "clinical_chart", module: "clinical_chart" },
        { href: "/consultation", label: t.nav.consultation, icon: ClipboardPlus, permission: "consultation", module: "consultation" },
        { href: "/consent-forms", label: t.nav.consentForms, icon: FileSignature, permission: "consent_forms", module: "consent_forms" },
        { href: "/files", label: t.nav.files, icon: FolderOpen, permission: "files", module: "files" },
      ],
    },
    {
      title: t.nav.appointments,
      items: [
        { href: "/appointments", label: t.nav.appointments, icon: Calendar, permission: "appointments", module: "appointments" },
        { href: "/appointments/calendar", label: t.nav.calendar, icon: CalendarDays, permission: "calendar", module: "calendar" },
      ],
    },
    {
      title: t.nav.treatments,
      items: [
        { href: "/treatments", label: t.nav.treatments, icon: Stethoscope, permission: "treatments", module: "treatments" },
        { href: "/prescriptions", label: t.nav.prescriptions, icon: Pill, permission: "prescriptions", module: "prescriptions" },
        { href: "/procedures", label: t.nav.procedures, icon: ClipboardList, permission: "procedures", module: "procedures" },
      ],
    },
    {
      title: t.nav.invoices,
      items: [
        { href: "/invoices", label: t.nav.invoices, icon: FileText, permission: "invoices", module: "invoices" },
        { href: "/reports", label: t.nav.reports, icon: BarChart3, permission: "reports", module: "reports" },
        { href: "/reports/staff", label: t.nav.staffReports, icon: UserCheck, permission: "reports", module: "reports" },
        { href: "/subscription", label: t.nav.subscription, icon: Wallet, permission: "subscription_billing", module: "subscription_billing" },
      ],
    },
    {
      title: t.nav.settings,
      items: [
        { href: "/team", label: t.nav.team, icon: UserCog, permission: "team", module: "team" },
        { href: "/branches", label: t.nav.branches, icon: Building2, permission: "branches", module: "branches" },
        { href: "/attendance", label: t.nav.attendance, icon: Clock, permission: "attendance", module: "attendance" },
        { href: "/payroll", label: t.nav.payroll, icon: Wallet, permission: "payroll", module: "payroll" },
        { href: "/privacy", label: t.nav.privacy, icon: ShieldCheck, permission: "privacy", module: "privacy" },
        { href: "/settings", label: t.nav.settings, icon: Settings, permission: "settings", module: "settings" },
      ],
    },
  ];

  return groups
    .map((g) => ({
      ...g,
      items: g.items.filter((item) => spec.modules.includes(item.module)),
    }))
    .filter((g) => g.items.length > 0);
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const { clinic, membership, loading } = useClinic();
  const { t, locale } = useLocale();
  const supabase = createClient();
  const role = effectiveRole(membership?.role, !!clinic);
  const roleFallback = !membership?.role && !!clinic;
  const specialty = clinic?.specialty ?? "dental";
  const spec = getSpecialty(specialty);
  const navGroups = buildNavGroups(specialty, t, locale);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <>
      <div className="border-b border-white/10 p-4">
        <Link
          href="/welcome"
          onClick={onNavigate}
          className={clsx(
            "mb-3 flex items-center gap-3 rounded-2xl px-2 py-2 transition",
            pathname === "/welcome" ? "bg-[#00C2CB]/12 ring-1 ring-[#00C2CB]/30" : "hover:bg-white/5",
          )}
        >
          <NexclinLogo variant="compact" href={null} className="!h-10 !w-10 ring-1 ring-[#00C2CB]/25" />
          <div className="min-w-0">
            <p className="text-sm font-bold tracking-[0.04em] text-white">{BRAND.name}</p>
            <p className="truncate text-xs font-semibold text-[#9eebf0]">{t.shortcuts.welcome}</p>
          </div>
        </Link>
        <div className="flex items-center gap-3 rounded-2xl bg-white/[0.04] px-3 py-2.5">
          {clinic?.logo_url ? (
            <Image src={clinic.logo_url} alt="" width={36} height={36} className="h-9 w-9 rounded-xl object-cover" />
          ) : (
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl text-white"
              style={{ background: `linear-gradient(135deg, ${spec.theme.accentLight}, ${spec.theme.accentDark})` }}
            >
              <Smile size={16} />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-white">{clinic?.name ?? t.myClinic}</p>
            <p className="truncate text-xs font-semibold" style={{ color: spec.theme.accentLight }}>
              {locale === "en" ? spec.label_en : spec.label_ar}
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto p-4">
        {roleFallback && (
          <p className="rounded-xl bg-amber-500/15 px-3 py-2 text-[11px] font-semibold text-amber-200">
            {locale === "ar"
              ? "تعذر قراءة الدور — عرض صلاحيات المالك مؤقتاً"
              : "Role missing — showing owner nav temporarily"}
          </p>
        )}
        {loading && (
          <p className="px-3 text-xs text-slate-500">{t.loading}</p>
        )}
        {navGroups.map((group) => {
          const visibleItems = group.items.filter(
            (item) => canAccess(role, item.permission) && specialtyHasModule(specialty, item.module),
          );
          if (visibleItems.length === 0) return null;
          return (
            <div key={group.title}>
              <p className="sidebar-section-label">{group.title}</p>
              <div className="space-y-0.5">
                {visibleItems.map(({ href, label, icon: Icon }) => {
                  const active =
                    pathname === href
                    || (href !== "/dashboard" && pathname.startsWith(href + "/"));
                  return (
                    <Link
                      key={href}
                      href={href}
                      onClick={onNavigate}
                      className={clsx("sidebar-link", active && "sidebar-link-active")}
                      style={
                        active
                          ? {
                              boxShadow:
                                locale === "ar"
                                  ? `inset -3px 0 0 ${spec.theme.accentLight}`
                                  : `inset 3px 0 0 ${spec.theme.accentLight}`,
                            }
                          : undefined
                      }
                    >
                      <Icon size={18} />
                      {label}
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4">
        <button onClick={handleLogout} className="sidebar-link w-full text-rose-400 hover:text-rose-300">
          <LogOut size={18} />
          {t.logout}
        </button>
      </div>
    </>
  );
}

export function Sidebar() {
  const { clinic } = useClinic();
  const spec = getSpecialty(clinic?.specialty);
  return (
    <aside
      className="relative hidden h-full w-72 shrink-0 flex-col overflow-hidden border-e border-white/[0.06] lg:flex"
      style={{ background: `linear-gradient(180deg, ${spec.theme.sidebarFrom}, ${spec.theme.sidebarTo})` }}
    >
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-40 opacity-40"
        style={{ background: `radial-gradient(ellipse at 50% 0%, ${spec.theme.accent}55, transparent 70%)` }}
        aria-hidden
      />
      <div className="relative z-10 flex h-full min-h-0 flex-col">
        <SidebarContent />
      </div>
    </aside>
  );
}

export function MobileSidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { clinic } = useClinic();
  const spec = getSpecialty(clinic?.specialty);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <aside
        className="absolute inset-y-0 end-0 flex h-full w-72 flex-col shadow-2xl animate-slide-up"
        style={{ background: `linear-gradient(180deg, ${spec.theme.sidebarFrom}, ${spec.theme.sidebarTo})` }}
      >
        <button onClick={onClose} className="absolute start-4 top-4 text-slate-400"><X size={24} /></button>
        <SidebarContent onNavigate={onClose} />
      </aside>
    </div>
  );
}

export function MobileMenuButton({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white lg:hidden">
      <Menu size={20} />
    </button>
  );
}
