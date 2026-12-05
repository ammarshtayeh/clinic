"use client";

import { useState } from "react";
import { Menu } from "lucide-react";
import { LabSidebar, LabMobileSidebar } from "@/components/lab/layout/lab-sidebar";
import { LocaleThemeControls } from "@/components/layout/locale-theme-controls";
import { PageEnter } from "@/components/ui/page-enter";
import { LAB_BRAND } from "@/lib/lab/brand";
import { useLocale } from "@/lib/i18n/locale";

export function LabDashboardShell({ children }: { children: React.ReactNode }) {
  const { locale, dir } = useLocale();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="nx-app-canvas flex min-h-screen" data-product="lab" dir={dir}>
      <LabSidebar />
      <LabMobileSidebar open={mobileOpen} onClose={() => setMobileOpen(false)} />
      <main className="flex-1 overflow-x-hidden">
        <div className="mx-auto max-w-[1440px] p-4 md:p-6 lg:p-8">
          <header className="mb-6 flex items-center justify-between gap-3 rounded-2xl border border-[color:var(--line)] bg-[var(--surface)]/80 px-3 py-2.5 shadow-panel backdrop-blur-md sm:px-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-900 text-white lg:hidden"
              >
                <Menu size={18} />
              </button>
              <div>
                <p className="font-display text-lg font-bold text-heading">
                  {locale === "ar" ? LAB_BRAND.productNameAr : LAB_BRAND.productName}
                </p>
                <p className="text-xs text-muted-brand">
                  {locale === "ar" ? LAB_BRAND.tagline : LAB_BRAND.taglineEn}
                </p>
              </div>
            </div>
            <LocaleThemeControls />
          </header>
          <PageEnter>{children}</PageEnter>
        </div>
      </main>
    </div>
  );
}
