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
      <div className="flex items-center rounded-xl border border-[color:var(--line)] bg-[var(--surface)] p-0.5 shadow-panel dark:border-white/10 dark:bg-white/5">
        <button
          type="button"
          onClick={() => setLocale("ar")}
          className={clsx(
            "rounded-lg px-2.5 py-1.5 text-xs font-black transition",
            locale === "ar"
              ? "bg-[var(--accent-navy)] text-white dark:bg-white dark:text-[var(--accent-navy)]"
              : "font-bold text-heading hover:bg-[color:var(--step-idle-bg)]",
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
            locale === "en"
              ? "bg-[var(--accent-navy)] text-white dark:bg-white dark:text-[var(--accent-navy)]"
              : "font-bold text-heading hover:bg-[color:var(--step-idle-bg)]",
          )}
          title={t.switchToEn}
        >
          EN
        </button>
        {!compact && (
          <button
            type="button"
            onClick={toggleLocale}
            className="ms-0.5 hidden items-center gap-1 rounded-lg px-2 py-1.5 text-[10px] font-bold text-muted-brand sm:inline-flex"
            title={t.language}
          >
            <Languages size={12} />
          </button>
        )}
      </div>
      <div className="flex rounded-xl border border-[color:var(--line)] bg-[var(--surface)] p-0.5 shadow-panel dark:border-white/10 dark:bg-white/5">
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
              "flex h-9 w-9 items-center justify-center rounded-lg text-muted-brand transition",
              mode === id
                ? "bg-[var(--accent-navy)] text-white dark:bg-white dark:text-[var(--accent-navy)]"
                : "hover:bg-[color:var(--step-idle-bg)]",
            )}
          >
            <Icon size={14} />
          </button>
        ))}
      </div>
    </div>
  );
}
