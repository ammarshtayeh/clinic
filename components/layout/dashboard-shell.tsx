"use client";

import { useState } from "react";
import { Sidebar, MobileSidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { ClinicBlocked } from "@/components/layout/clinic-blocked";
import { MobileBottomNav } from "@/components/layout/mobile-bottom-nav";
import { MockBanner } from "@/components/ui/mock-banner";
import { ImpersonationBanner } from "@/components/layout/impersonation-banner";
import { KeyboardShortcuts } from "@/components/layout/keyboard-shortcuts";
import { PageEnter } from "@/components/ui/page-enter";
import { RequirePermission } from "@/components/auth/require-permission";
import { useClinic } from "@/lib/hooks/use-clinic";
import { useSpecialtyTheme } from "@/lib/specialties/theme";
import { getSpecialty } from "@/lib/specialties/registry";
import { useLocale } from "@/lib/i18n/locale";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const { loading, clinic, isSuperAdmin } = useClinic();
  const { t, dir } = useLocale();
  const [mobileOpen, setMobileOpen] = useState(false);
  const specialty = clinic?.specialty ?? "dental";
  useSpecialtyTheme(specialty);
  const spec = getSpecialty(specialty);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg)]">
        <div className="text-center">
          <div
            className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-t-transparent"
            style={{ borderColor: `${spec.theme.accent}33`, borderTopColor: spec.theme.accent }}
          />
          <p className="text-sm font-medium text-muted-brand">{t.loading}</p>
        </div>
      </div>
    );
  }

  if (clinic && !clinic.is_active && !isSuperAdmin) {
    return <ClinicBlocked />;
  }

  return (
    <div className="flex min-h-screen bg-[var(--bg)]" data-specialty={specialty} data-dir={dir}>
      <Sidebar />
      <MobileSidebar open={mobileOpen} onClose={() => setMobileOpen(false)} />
      <main className="flex-1 overflow-x-hidden pb-20 lg:pb-0">
        <div className="mx-auto max-w-[1440px] p-4 md:p-6 lg:p-8">
          <Topbar onMenuClick={() => setMobileOpen(true)} />
          <ImpersonationBanner />
          <MockBanner />
          <PageEnter className="mt-6">
            <RequirePermission>{children}</RequirePermission>
          </PageEnter>
        </div>
      </main>
      <MobileBottomNav />
      <KeyboardShortcuts />
    </div>
  );
}
