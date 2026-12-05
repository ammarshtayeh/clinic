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
    <div className="nx-app-canvas flex min-h-screen" data-product="pharmacy" dir={dir}>
      <PharmacySidebar />
      <PharmacyMobileSidebar open={mobileOpen} onClose={() => setMobileOpen(false)} />
      <main className="flex-1 overflow-x-hidden">
        <div className="mx-auto max-w-[1440px] p-4 md:p-6 lg:p-8">
          <header className="mb-6 flex items-center justify-between gap-3 rounded-2xl border border-[color:var(--line)] bg-[var(--surface)]/80 px-3 py-2.5 shadow-panel backdrop-blur-md sm:px-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-900 text-white lg:hidden"
              >
                <Menu size={18} />
              </button>
              <div>
                <p className="font-display text-lg font-black text-heading">
                  {locale === "ar" ? PHARM_BRAND.productNameAr : PHARM_BRAND.productName}
                </p>
                <p className="text-xs text-muted-brand">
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
