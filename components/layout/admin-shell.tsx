"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Building2, CreditCard, LayoutDashboard, LogOut, Activity, X, FileText, Pill } from "lucide-react";
import clsx from "clsx";
import { BRAND } from "@/lib/brand";
import { NexclinLogo } from "@/components/brand/nexclin-logo";
import { MockBanner } from "@/components/ui/mock-banner";
import { LocaleThemeControls } from "@/components/layout/locale-theme-controls";
import { PageEnter } from "@/components/ui/page-enter";
import { useLocale } from "@/lib/i18n/locale";

function AdminSidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { t, locale } = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  const navItems = [
    { href: "/admin", label: t.admin.navDashboard, icon: LayoutDashboard },
    { href: "/admin/clinics", label: t.admin.navClinics, icon: Building2 },
    { href: "/admin/subscriptions", label: t.admin.navSubs, icon: CreditCard },
    { href: "/admin/invoices", label: locale === "ar" ? "فواتير العيادات" : "Clinic invoices", icon: FileText },
    { href: "/admin/pharmacies", label: locale === "ar" ? "الصيدليات" : "Pharmacies", icon: Pill },
    { href: "/admin/activity", label: t.admin.navActivity, icon: Activity },
  ];

  const logout = async () => {
    await fetch("/api/auth/admin-session", { method: "DELETE" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <>
      <div className="border-b border-amber-500/10 p-5">
        <div className="flex items-center gap-3">
          <NexclinLogo variant="compact" href="/admin" className="!h-11 !w-11 ring-1 ring-amber-400/30" />
          <div>
            <p className="text-sm font-black tracking-[0.06em] text-white">{BRAND.name}</p>
            <p className="text-[10px] font-semibold text-amber-400/80">{t.admin.superAdmin} · Platform</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 p-4">
        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-widest text-amber-600/60">{t.admin.platformNav}</p>
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== "/admin" && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              className={clsx(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                active
                  ? "bg-amber-500/15 text-amber-300 shadow-[inset_3px_0_0_#f59e0b]"
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
              )}
            >
              <Icon size={18} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-amber-500/10 p-4 space-y-2">
        <Link href="/login" className="flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold text-cyan-400/80 hover:bg-white/5">
          ← {t.admin.clinicPortal}
        </Link>
        <button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-rose-400 hover:bg-rose-500/10">
          <LogOut size={18} />
          {t.logout}
        </button>
      </div>
    </>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const { t } = useLocale();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-[#0a0f18]">
      <aside className="hidden h-screen w-72 shrink-0 flex-col border-l border-amber-500/10 bg-[#0d1117] lg:flex">
        <AdminSidebarContent />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/70" onClick={() => setMobileOpen(false)} />
          <aside className="absolute right-0 flex h-full w-72 flex-col bg-[#0d1117] shadow-2xl">
            <button onClick={() => setMobileOpen(false)} className="absolute left-4 top-4 text-slate-400"><X size={22} /></button>
            <AdminSidebarContent onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      <main className="flex-1 overflow-x-hidden">
        <div className="mx-auto max-w-[1400px] p-4 md:p-8">
          <header className="mb-6 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-amber-500/70">{BRAND.name} Platform</p>
              <p className="text-lg font-black text-white">{t.admin.managePlatform}</p>
            </div>
            <div className="flex items-center gap-2">
              <LocaleThemeControls compact />
              <button
                onClick={() => setMobileOpen(true)}
                className="rounded-xl bg-amber-500/10 px-3 py-2 text-sm font-bold text-amber-400 lg:hidden"
              >
                {t.menu}
              </button>
            </div>
          </header>
          <MockBanner />
          <PageEnter className="mt-4">{children}</PageEnter>
        </div>
      </main>
    </div>
  );
}