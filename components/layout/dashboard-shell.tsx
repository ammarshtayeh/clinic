"use client";

import { useEffect, useState } from "react";
import { PanelLeft, PanelRight } from "lucide-react";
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

const SIDEBAR_KEY = "nexclin_clinic_sidebar_open";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const { loading, clinic, isSuperAdmin } = useClinic();
  const { t, dir, locale } = useLocale();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const specialty = clinic?.specialty ?? "dental";
  useSpecialtyTheme(specialty);
  const spec = getSpecialty(specialty);

  useEffect(() => {
    try {
      if (localStorage.getItem(SIDEBAR_KEY) === "0") setSidebarOpen(false);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_KEY, sidebarOpen ? "1" : "0");
    } catch {
      /* ignore */
    }
  }, [sidebarOpen]);

  if (loading) {
    return (
      <div className="nx-app-canvas flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div
            className="nx-loader mx-auto mb-4"
            style={{
              borderColor: `${spec.theme.accent}33`,
              borderTopColor: spec.theme.accent,
            }}
          />
          <p className="nx-label">{t.loading}</p>
        </div>
      </div>
    );
  }

  if (clinic && !clinic.is_active && !isSuperAdmin) {
    return <ClinicBlocked />;
  }

  const ShowIcon = locale === "ar" ? PanelRight : PanelLeft;

  return (
    <div
      className="nx-app-canvas flex h-dvh max-h-dvh overflow-hidden"
      data-specialty={specialty}
      data-dir={dir}
    >
      {/* Pinned desktop sidebar — does not scroll away with tall pages */}
      {sidebarOpen && <Sidebar />}

      <MobileSidebar open={mobileOpen} onClose={() => setMobileOpen(false)} />

      <main className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-x-hidden overflow-y-auto pb-20 lg:pb-0">
        <div className="mx-auto w-full max-w-[1440px] p-4 md:p-6 lg:p-8">
          <Topbar
            onMenuClick={() => setMobileOpen(true)}
            sidebarOpen={sidebarOpen}
            onToggleSidebar={() => setSidebarOpen((v) => !v)}
          />
          <ImpersonationBanner />
          <MockBanner />
          <PageEnter className="mt-6">
            <RequirePermission>{children}</RequirePermission>
          </PageEnter>
        </div>

        {!sidebarOpen && (
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="fixed top-1/2 z-40 hidden -translate-y-1/2 rounded-e-2xl border border-[color:var(--line)] bg-[var(--surface)] p-3 text-heading shadow-panel transition hover:border-[#00C2CB]/50 hover:text-[#0A7A84] lg:inline-flex start-0"
            title={locale === "ar" ? "إظهار القائمة" : "Show sidebar"}
            aria-label={locale === "ar" ? "إظهار القائمة" : "Show sidebar"}
          >
            <ShowIcon size={18} />
          </button>
        )}
      </main>

      <MobileBottomNav />
      <KeyboardShortcuts />
    </div>
  );
}
