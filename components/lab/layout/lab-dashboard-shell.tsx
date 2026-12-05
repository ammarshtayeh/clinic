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
    <div
      className="nx-app-canvas flex h-dvh max-h-dvh overflow-hidden"
      data-product="lab"
      dir={dir}
      style={{ ["--accent" as string]: "var(--role-lab)", ["--accent-light" as string]: "#2dd4bf", ["--accent-deep" as string]: "#0f766e" }}
    >
      <LabSidebar />
      <LabMobileSidebar open={mobileOpen} onClose={() => setMobileOpen(false)} />
      <main className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-x-hidden overflow-y-auto">
        <div className="mx-auto w-full max-w-[1440px] p-4 md:p-6 lg:p-8">
          <header className="nx-shell-chrome">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-900 text-white shadow-lg shadow-teal-900/25 lg:hidden"
              >
                <Menu size={18} />
              </button>
              <div>
                <p className="nx-section-label !text-teal-700 dark:!text-teal-300">
                  {locale === "ar" ? "مختبر" : "Laboratory"}
                </p>
                <p className="nx-subtitle !text-lg">
                  {locale === "ar" ? LAB_BRAND.productNameAr : LAB_BRAND.productName}
                </p>
                <p className="nx-caption mt-0.5">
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