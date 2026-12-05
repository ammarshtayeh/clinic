"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Users, Calendar, Smile, FileText } from "lucide-react";
import clsx from "clsx";
import { useLocale } from "@/lib/i18n/locale";
import { canAccess, effectiveRole } from "@/lib/permissions";
import { useClinic } from "@/lib/hooks/use-clinic";
import { specialtyPrimaryHref } from "@/lib/specialties/registry";

export function MobileBottomNav() {
  const pathname = usePathname();
  const { t } = useLocale();
  const { membership, clinic } = useClinic();
  const role = effectiveRole(membership?.role, !!clinic);
  const chartHref = specialtyPrimaryHref(clinic?.specialty);

  // Keep 5 primary clinic-day destinations — settings lives in sidebar
  const items = [
    { href: "/dashboard", label: t.nav.dashboard, icon: LayoutDashboard, permission: "dashboard" as const },
    { href: "/patients", label: t.nav.patients, icon: Users, permission: "patients" as const },
    { href: "/appointments", label: t.nav.appointments, icon: Calendar, permission: "appointments" as const },
    { href: chartHref, label: t.nav.clinicalChart, icon: Smile, permission: "clinical_chart" as const },
    { href: "/invoices", label: t.nav.invoices, icon: FileText, permission: "invoices" as const },
  ].filter((i) => canAccess(role, i.permission));

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-[color:var(--line)] bg-[var(--surface)]/95 px-2 pb-[env(safe-area-inset-bottom)] pt-1 backdrop-blur lg:hidden">
      <ul className="mx-auto flex max-w-lg items-stretch justify-around">
        {items.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <li key={href}>
              <Link
                href={href}
                className={clsx(
                  "flex min-w-[56px] flex-col items-center gap-0.5 px-1.5 py-2 text-[10px] font-bold",
                  active ? "text-[color:var(--accent-deep)] dark:text-[color:var(--accent-light)]" : "text-muted-brand",
                )}
              >
                <Icon size={20} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
