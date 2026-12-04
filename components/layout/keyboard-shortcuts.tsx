"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "@/lib/i18n/locale";
import { useClinic } from "@/lib/hooks/use-clinic";
import { specialtyPrimaryHref } from "@/lib/specialties/registry";
import clsx from "clsx";

export function KeyboardShortcuts() {
  const router = useRouter();
  const { t, locale } = useLocale();
  const { clinic } = useClinic();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT" ||
        target?.isContentEditable;
      if (typing) return;

      if (e.key === "?" || (e.shiftKey && e.key === "/")) {
        e.preventDefault();
        setOpen((v) => !v);
        return;
      }
      if (e.key === "Escape") {
        setOpen(false);
        setPending(null);
        return;
      }

      if (pending === "g") {
        e.preventDefault();
        setPending(null);
        if (e.key === "d") router.push("/dashboard");
        if (e.key === "p") router.push("/patients");
        if (e.key === "a") router.push("/appointments");
        if (e.key === "c") router.push(specialtyPrimaryHref(clinic?.specialty));
        if (e.key === "w") router.push("/welcome");
        return;
      }

      if (e.key === "g" && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        setPending("g");
        window.setTimeout(() => setPending(null), 1200);
        return;
      }

      if (e.key === "n" && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        router.push("/patients/new");
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pending, router, clinic?.specialty]);

  const rows = [
    { keys: ["Ctrl", "K"], label: t.shortcuts.search },
    { keys: ["g", "d"], label: t.shortcuts.dashboard },
    { keys: ["g", "p"], label: t.shortcuts.patients },
    { keys: ["g", "a"], label: t.shortcuts.appointments },
    { keys: ["g", "c"], label: t.shortcuts.clinical },
    { keys: ["g", "w"], label: t.shortcuts.welcome },
    { keys: ["n"], label: t.shortcuts.newPatient },
    { keys: ["?"], label: t.shortcuts.title },
  ];

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-20 end-4 z-40 hidden rounded-full border border-slate-200 bg-white px-3 py-2 text-[11px] font-bold text-slate-500 shadow-lg dark:border-slate-700 dark:bg-slate-900 lg:block"
        title={t.shortcuts.hint}
      >
        ?
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setOpen(false)}>
          <div
            className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900"
            dir={locale === "ar" ? "rtl" : "ltr"}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="mb-1 text-lg font-black text-slate-900 dark:text-white">{t.shortcuts.title}</h2>
            <p className="mb-4 text-xs text-slate-500">{t.shortcuts.hint}</p>
            <ul className="space-y-2">
              {rows.map((row) => (
                <li key={row.label} className="flex items-center justify-between gap-3 rounded-2xl bg-slate-50 px-3 py-2.5 dark:bg-slate-800">
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{row.label}</span>
                  <span className="flex gap-1">
                    {row.keys.map((k) => (
                      <kbd
                        key={k}
                        className={clsx(
                          "rounded-lg border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-black text-slate-600 dark:border-slate-600 dark:bg-slate-950 dark:text-slate-300",
                        )}
                      >
                        {k}
                      </kbd>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
