"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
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

/** Bumped key resets any stale "closed" preference so the nav stays visible by default. */
const SIDEBAR_KEY = "nexclin_clinic_sidebar_open_v2";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const { loading, clinic, isSuperAdmin } = useClinic();
  const { t, dir, locale } = useLocale();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarReady, setSidebarReady] = useState(false);
  const specialty = clinic?.specialty ?? "dental";
  useSpecialtyTheme(specialty);
  const spec = getSpecialty(specialty);
  const ar = locale === "ar";

  useEffect(() => {
    try {
      // Only honor an explicit closed preference; default stays open.
      const stored = localStorage.getItem(SIDEBAR_KEY);
      if (stored === "0") setSidebarOpen(false);
      else setSidebarOpen(true);
    } catch {
      setSidebarOpen(true);
    }
    setSidebarReady(true);
  }, []);

  useEffect(() => {
    if (!sidebarReady) return;
    try {
      localStorage.setItem(SIDEBAR_KEY, sidebarOpen ? "1" : "0");
    } catch {
      /* ignore */
    }
  }, [sidebarOpen, sidebarReady]);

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

  const EdgeChevron = ar ? ChevronLeft : ChevronRight;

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
      </main>

      {/* Always-on restore tab when sidebar is hidden — outside scroll container */}
      {!sidebarOpen && (
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          className="fixed top-1/2 z-[60] hidden -translate-y-1/2 items-center gap-1 rounded-e-2xl border-2 border-[#00C2CB] bg-[#00C2CB] px-2.5 py-4 font-bold text-[#031016] shadow-[0_12px_32px_-8px_rgba(0,194,203,0.75)] transition hover:brightness-105 lg:inline-flex start-0 rtl:rounded-e-none rtl:rounded-s-2xl"
          title={ar ? "إظهار القائمة" : "Show sidebar"}
          aria-label={ar ? "إظهار القائمة" : "Show sidebar"}
        >
          <EdgeChevron size={22} strokeWidth={2.75} />
          <span className="writing-vertical max-h-24 text-[11px] leading-none tracking-wide [writing-mode:vertical-rl] rtl:[writing-mode:vertical-lr]">
            {ar ? "القائمة" : "Menu"}
          </span>
        </button>
      )}

      <MobileBottomNav />
      <KeyboardShortcuts />
    </div>
  );
}
