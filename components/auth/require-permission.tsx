"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { useClinic } from "@/lib/hooks/use-clinic";
import { canAccess, effectiveRole } from "@/lib/permissions";
import { permissionForPath } from "@/lib/permissions-routes";
import { useLocale } from "@/lib/i18n/locale";

export function RequirePermission({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { membership, clinic, loading, isSuperAdmin } = useClinic();
  const { t, locale } = useLocale();
  const required = permissionForPath(pathname);
  const role = effectiveRole(membership?.role, !!clinic);

  if (loading) {
    return <div className="py-16 text-center text-sm text-slate-400">{t.loading}</div>;
  }

  if (!required || isSuperAdmin || canAccess(role, required)) {
    return <>{children}</>;
  }

  return (
    <div className="mx-auto max-w-lg rounded-2xl border-2 border-rose-200 bg-rose-50/80 p-8 text-center dark:border-rose-900 dark:bg-rose-950/30">
      <ShieldAlert className="mx-auto mb-3 text-rose-500" size={36} />
      <h2 className="font-display text-lg font-black text-heading">{t.noAccess.title}</h2>
      <p className="mt-2 text-sm text-muted-brand">{t.noAccess.body}</p>
      <p className="mt-1 text-[11px] text-slate-400" dir="ltr">{required}</p>
      <Link href="/dashboard" className="mt-5 inline-block text-sm font-bold text-cyan-700 hover:underline dark:text-cyan-300">
        {locale === "ar" ? "← لوحة التحكم" : "← Dashboard"}
      </Link>
    </div>
  );
}
