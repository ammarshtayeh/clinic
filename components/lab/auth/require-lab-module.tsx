"use client";

import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { canAccessModule } from "@/lib/lab/permissions";
import { getSession } from "@/lib/lab/store";
import type { LabModuleId } from "@/lib/lab/types";
import { useLocale } from "@/lib/i18n/locale";
import { useEffect, useState } from "react";

export function RequireLabModule({
  module,
  children,
}: {
  module: LabModuleId;
  children: React.ReactNode;
}) {
  const { locale } = useLocale();
  const [allowed, setAllowed] = useState<boolean | null>(null);

  useEffect(() => {
    const session = getSession();
    setAllowed(canAccessModule(session.role, module));
  }, [module]);

  if (allowed === null) {
    return <div className="py-16 text-center text-sm text-slate-400">{locale === "ar" ? "جاري التحميل..." : "Loading..."}</div>;
  }

  if (!allowed) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border-2 border-rose-200 bg-rose-50/80 p-8 text-center dark:border-rose-900 dark:bg-rose-950/30">
        <ShieldAlert className="mx-auto mb-3 text-rose-500" size={36} />
        <h2 className="font-display text-lg font-black text-heading">
          {locale === "ar" ? "لا صلاحية لهذه الوحدة" : "No access to this module"}
        </h2>
        <p className="mt-2 text-sm text-muted-brand">
          {locale === "ar"
            ? "دور حسابك الحالي لا يسمح بفتح هذه الصفحة. غيّر الدور من الطاقم أو اطلب من المدير."
            : "Your current role cannot open this page. Switch role from Staff or ask a manager."}
        </p>
        <Link href="/lab/dashboard" className="mt-5 inline-block text-sm font-bold text-teal-700 hover:underline dark:text-teal-300">
          {locale === "ar" ? "← لوحة التحكم" : "← Dashboard"}
        </Link>
      </div>
    );
  }

  return <>{children}</>;
}
