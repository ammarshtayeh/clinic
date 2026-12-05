"use client";

import { useState } from "react";
import { HelpCircle, X } from "lucide-react";
import { useLocale } from "@/lib/i18n/locale";
import clsx from "clsx";

/** Contextual tip — Cliniko-style inline help without leaving the page. */
export function HelpTip({
  tipAr,
  tipEn,
  className,
}: {
  tipAr: string;
  tipEn: string;
  className?: string;
}) {
  const { locale } = useLocale();
  const [open, setOpen] = useState(false);
  return (
    <div className={clsx("relative inline-flex", className)}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2 py-1 text-[11px] font-bold text-muted-brand shadow-sm hover:border-cyan-300 hover:text-cyan-800 dark:border-slate-700 dark:bg-slate-900"
        aria-label="Help"
      >
        <HelpCircle size={12} />
        {locale === "ar" ? "مساعدة" : "Tip"}
      </button>
      {open && (
        <div className="absolute z-30 mt-8 w-64 rounded-2xl border border-slate-200 bg-white p-3 text-xs leading-relaxed text-heading shadow-xl dark:border-slate-700 dark:bg-slate-950 ltr:end-0 rtl:start-0">
          <button type="button" className="absolute end-2 top-2 text-muted-brand" onClick={() => setOpen(false)}>
            <X size={12} />
          </button>
          <p className="pe-4">{locale === "ar" ? tipAr : tipEn}</p>
        </div>
      )}
    </div>
  );
}
