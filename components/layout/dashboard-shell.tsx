"use client";

import { useState } from "react";
import { Sidebar, MobileSidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { ClinicBlocked } from "@/components/layout/clinic-blocked";
import { MockBanner } from "@/components/ui/mock-banner";
import { useClinic } from "@/lib/hooks/use-clinic";
import { useSpecialtyTheme } from "@/lib/specialties/theme";
import { getSpecialty } from "@/lib/specialties/registry";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const { loading, clinic, isSuperAdmin } = useClinic();
  const [mobileOpen, setMobileOpen] = useState(false);
  const specialty = clinic?.specialty ?? "dental";
  useSpecialtyTheme(specialty);
  const spec = getSpecialty(specialty);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div
            className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-t-transparent"
            style={{ borderColor: `${spec.theme.accent}33`, borderTopColor: spec.theme.accent }}
          />
          <p className="text-sm font-medium text-slate-500">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  if (clinic && !clinic.is_active && !isSuperAdmin) {
    return <ClinicBlocked />;
  }

  return (
    <div className="flex min-h-screen bg-[#f4f7fb]" data-specialty={specialty}>
      <Sidebar />
      <MobileSidebar open={mobileOpen} onClose={() => setMobileOpen(false)} />
      <main className="flex-1 overflow-x-hidden">
        <div className="mx-auto max-w-[1440px] p-4 md:p-6 lg:p-8">
          <Topbar onMenuClick={() => setMobileOpen(true)} />
          <MockBanner />
          <div className="mt-6 animate-fade-in">{children}</div>
        </div>
      </main>
    </div>
  );
}
