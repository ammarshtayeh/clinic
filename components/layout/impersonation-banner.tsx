"use client";

import { useEffect, useState } from "react";
import { clearImpersonation, readImpersonation, type ImpersonationState } from "@/lib/admin/impersonation";
import { useLocale } from "@/lib/i18n/locale";

export function ImpersonationBanner() {
  const { t } = useLocale();
  const [state, setState] = useState<ImpersonationState | null>(null);

  useEffect(() => {
    setState(readImpersonation());
  }, []);

  if (!state) return null;

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-900 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-100">
      <p className="font-bold">
        {t.admin.impersonating}: {state.clinicName}
        <span className="ms-2 text-xs font-normal opacity-70" dir="ltr">{state.startedAt.slice(0, 19)}</span>
      </p>
      <button
        type="button"
        className="rounded-xl bg-rose-700 px-3 py-1.5 text-xs font-bold text-white"
        onClick={() => {
          clearImpersonation();
          setState(null);
          window.location.href = "/admin/clinics";
        }}
      >
        {t.admin.exitImpersonate}
      </button>
    </div>
  );
}
