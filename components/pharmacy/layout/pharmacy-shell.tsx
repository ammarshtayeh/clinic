"use client";

import { useEffect, useState } from "react";
import { Menu } from "lucide-react";
import { PharmacySidebar, PharmacyMobileSidebar } from "@/components/pharmacy/layout/pharmacy-sidebar";
import { LocaleThemeControls } from "@/components/layout/locale-theme-controls";
import { PageEnter } from "@/components/ui/page-enter";
import { PHARM_BRAND } from "@/lib/pharmacy/brand";
import { getPharmSession, loadPharmDb, setPharmSession } from "@/lib/pharmacy/store";
import { useLocale } from "@/lib/i18n/locale";

export function PharmacyShell({ children }: { children: React.ReactNode }) {
  const { locale, dir } = useLocale();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [name, setName] = useState("");

  useEffect(() => {
    loadPharmDb();
    let s = getPharmSession();
    if (!s) {
      const db = loadPharmDb();
      const cred = db.credentials[0];
      if (cred) {
        s = setPharmSession({
          user_id: cred.userId,
          full_name: cred.full_name,
          role: cred.role,
          pharmacy_id: db.pharmacy.id,
          pharmacy_name: db.pharmacy.name,
        });
      }
    }
    setName(s?.full_name ?? "");
  }, []);

  return (
    <div
      className="nx-app-canvas flex h-dvh max-h-dvh overflow-hidden"
      data-product="pharmacy"
      dir={dir}
      style={{ ["--accent" as string]: "var(--role-pharmacy)", ["--accent-light" as string]: "#34d399", ["--accent-deep" as string]: "#047857" }}
    >
      <PharmacySidebar />
      <PharmacyMobileSidebar open={mobileOpen} onClose={() => setMobileOpen(false)} />
      <main className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-x-hidden overflow-y-auto">
        <div className="mx-auto w-full max-w-[1440px] p-4 md:p-6 lg:p-8">
          <header className="nx-shell-chrome">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-900 text-white shadow-lg shadow-emerald-900/25 lg:hidden"
              >
                <Menu size={18} />
              </button>
              <div>
                <p className="nx-section-label !text-emerald-700 dark:!text-emerald-300">
                  {locale === "ar" ? "صيدلية" : "Pharmacy"}
                </p>
                <p className="nx-subtitle !text-lg">
                  {locale === "ar" ? PHARM_BRAND.productNameAr : PHARM_BRAND.productName}
                </p>
                <p className="nx-caption mt-0.5">
                  {name || (locale === "ar" ? PHARM_BRAND.tagline : PHARM_BRAND.taglineEn)}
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
