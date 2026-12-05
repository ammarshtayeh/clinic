"use client";

import { Languages, Moon, Sun, Monitor } from "lucide-react";
import { useLocale } from "@/lib/i18n/locale";
import { useThemeMode, type ThemeMode } from "@/lib/theme/theme";
import clsx from "clsx";

export function LocaleThemeControls({ compact = false }: { compact?: boolean }) {
  const { locale, setLocale, toggleLocale, t } = useLocale();
  const { mode, setMode } = useThemeMode();

  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center rounded-xl border border-slate-200 bg-white p-0.5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <button
          type="button"
          onClick={() => setLocale("ar")}
          className={clsx(
            "rounded-lg px-2.5 py-1.5 text-xs font-black transition",
            locale === "ar" ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900" : "font-bold text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800",
          )}
          title={t.switchToAr}
        >
          ع
        </button>
        <button
          type="button"
          onClick={() => setLocale("en")}
          className={clsx(
            "rounded-lg px-2.5 py-1.5 text-xs font-black transition",
            locale === "en" ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900" : "font-bold text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800",
          )}
          title={t.switchToEn}
        >
          EN
        </button>
        {!compact && (
          <button
            type="button"
            onClick={toggleLocale}
            className="ms-0.5 hidden items-center gap-1 rounded-lg px-2 py-1.5 text-[10px] font-bold text-slate-400 sm:inline-flex"
            title={t.language}
          >
            <Languages size={12} />
          </button>
        )}
      </div>
      <div className="flex rounded-xl border border-slate-200 bg-white p-0.5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        {([
          { id: "light" as ThemeMode, icon: Sun, label: t.light },
          { id: "dark" as ThemeMode, icon: Moon, label: t.dark },
          { id: "system" as ThemeMode, icon: Monitor, label: t.system },
        ]).map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            type="button"
            title={label}
            onClick={() => setMode(id)}
            className={clsx(
              "flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition",
              mode === id ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900" : "hover:bg-slate-50 dark:hover:bg-slate-800",
            )}
          >
            <Icon size={14} />
          </button>
        ))}
      </div>
    </div>
  );
}
