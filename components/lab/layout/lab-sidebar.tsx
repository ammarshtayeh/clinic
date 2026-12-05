"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, X } from "lucide-react";
import clsx from "clsx";
import { NexclinLogo } from "@/components/brand/nexclin-logo";
import { LAB_BRAND } from "@/lib/lab/brand";
import { LAB_MODULES_META, LAB_NAV } from "@/lib/lab/registry";
import { useLocale } from "@/lib/i18n/locale";

function LabSidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { locale } = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  const logout = async () => {
    await fetch("/api/auth/mock-session", { method: "DELETE" }).catch(() => null);
    router.push("/lab/login");
    router.refresh();
  };

  return (
    <>
      <div className="border-b border-white/10 p-5">
        <div className="flex items-center gap-3">
          <NexclinLogo variant="compact" href="/lab/dashboard" className="!h-11 !w-11 ring-1 ring-teal-400/30" />
          <div>
            <p className="text-sm font-black tracking-[0.06em] text-white">{LAB_BRAND.productName}</p>
            <p className="text-[10px] font-semibold text-teal-300/80">
              {locale === "ar" ? LAB_BRAND.portal.title : LAB_BRAND.portal.titleEn}
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-4">
        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-widest text-teal-500/70">
          {locale === "ar" ? "وحدات النظام" : "Modules"}
        </p>
        {LAB_NAV.map(({ href, labelAr, labelEn, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              className={clsx(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                active
                  ? "bg-teal-500/15 text-white shadow-[inset_3px_0_0_#14b8a6]"
                  : "text-slate-400 hover:bg-white/5 hover:text-white",
              )}
            >
              <Icon size={18} />
              {locale === "ar" ? labelAr : labelEn}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4">
        <Link href="/" className="mb-2 block px-3 text-[11px] font-semibold text-slate-500 hover:text-teal-300">
          {locale === "ar" ? "← موقع NEXCLIN" : "← NEXCLIN site"}
        </Link>
        <button type="button" onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-rose-400 hover:bg-white/5 hover:text-rose-300">
          <LogOut size={18} />
          {locale === "ar" ? "خروج" : "Log out"}
        </button>
      </div>
    </>
  );
}

export function LabSidebar() {
  return (
    <aside
      className="hidden h-screen w-72 shrink-0 flex-col lg:flex"
      style={{ background: `linear-gradient(180deg, ${LAB_MODULES_META.sidebarFrom}, ${LAB_MODULES_META.sidebarTo})` }}
    >
      <LabSidebarContent />
    </aside>
  );
}

export function LabMobileSidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <aside
        className="absolute end-0 flex h-full w-72 flex-col shadow-2xl animate-slide-up"
        style={{ background: `linear-gradient(180deg, ${LAB_MODULES_META.sidebarFrom}, ${LAB_MODULES_META.sidebarTo})` }}
      >
        <button type="button" onClick={onClose} className="absolute start-4 top-4 text-slate-400">
          <X size={24} />
        </button>
        <LabSidebarContent onNavigate={onClose} />
      </aside>
    </div>
  );
}
