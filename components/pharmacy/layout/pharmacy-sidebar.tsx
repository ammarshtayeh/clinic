"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, X } from "lucide-react";
import clsx from "clsx";
import { PHARM_NAV } from "@/lib/pharmacy/registry";
import { PHARM_BRAND } from "@/lib/pharmacy/brand";
import { getPharmSession, setPharmSession } from "@/lib/pharmacy/store";
import { useLocale } from "@/lib/i18n/locale";
import { NexclinLogo } from "@/components/brand/nexclin-logo";

function Nav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { locale } = useLocale();
  const session = typeof window !== "undefined" ? getPharmSession() : null;

  return (
    <>
      <div className="border-b border-emerald-500/15 p-5">
        <div className="flex items-center gap-3">
          <NexclinLogo variant="compact" href={null} className="!h-11 !w-11 ring-1 ring-emerald-400/30" />
          <div>
            <p className="text-sm font-black tracking-[0.04em] text-white">
              {locale === "ar" ? PHARM_BRAND.productNameAr : PHARM_BRAND.productName}
            </p>
            <p className="text-[10px] font-semibold text-emerald-300/80">
              {session?.pharmacy_name ?? (locale === "ar" ? "صيدلية عمار" : "Ammar Pharmacy")}
            </p>
          </div>
        </div>
      </div>
      <nav className="flex-1 space-y-1 p-3">
        {PHARM_NAV.map(({ href, labelAr, labelEn, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              className={clsx(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition",
                active ? "bg-emerald-500/20 text-white" : "text-emerald-100/60 hover:bg-white/5 hover:text-white",
              )}
            >
              <Icon size={16} />
              {locale === "ar" ? labelAr : labelEn}
            </Link>
          );
        })}
      </nav>
      <LogoutButton />
    </>
  );
}

function LogoutButton() {
  const router = useRouter();
  const { locale } = useLocale();
  return (
    <div className="border-t border-emerald-500/15 p-3">
      <button
        type="button"
        className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-bold text-emerald-200/70 hover:bg-white/5 hover:text-white"
        onClick={async () => {
          setPharmSession(null);
          await fetch("/api/auth/pharmacy-session", { method: "DELETE" });
          router.push("/pharmacy/login");
          router.refresh();
        }}
      >
        <LogOut size={16} />
        {locale === "ar" ? "خروج" : "Sign out"}
      </button>
    </div>
  );
}

export function PharmacySidebar() {
  return (
    <aside
      className="hidden w-64 shrink-0 flex-col text-white lg:flex"
      style={{ background: `linear-gradient(165deg, ${PHARM_BRAND.sidebarFrom}, ${PHARM_BRAND.sidebarTo})` }}
    >
      <Nav />
    </aside>
  );
}

export function PharmacyMobileSidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <aside
        className="absolute inset-y-0 start-0 flex w-72 flex-col text-white shadow-2xl"
        style={{ background: `linear-gradient(165deg, ${PHARM_BRAND.sidebarFrom}, ${PHARM_BRAND.sidebarTo})` }}
      >
        <button type="button" onClick={onClose} className="absolute end-3 top-3 text-emerald-200">
          <X size={22} />
        </button>
        <Nav onNavigate={onClose} />
      </aside>
    </div>
  );
}
