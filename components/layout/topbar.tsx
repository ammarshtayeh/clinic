"use client";

import { useEffect, useState, useCallback } from "react";
import { Search, Bell, PanelLeftClose, PanelLeftOpen, PanelRightClose, PanelRightOpen } from "lucide-react";
import Link from "next/link";
import { useClinic } from "@/lib/hooks/use-clinic";
import { format } from "date-fns";
import { ar, enUS } from "date-fns/locale";
import { MobileMenuButton } from "@/components/layout/sidebar";
import { CommandSearch } from "@/components/layout/command-search";
import { LocaleThemeControls } from "@/components/layout/locale-theme-controls";
import { WorkspaceSwitcher } from "@/components/layout/workspace-switcher";
import { useLocale } from "@/lib/i18n/locale";

export function Topbar({
  onMenuClick,
  sidebarOpen,
  onToggleSidebar,
}: {
  onMenuClick: () => void;
  sidebarOpen?: boolean;
  onToggleSidebar?: () => void;
}) {
  const { profile, membership } = useClinic();
  const { locale, t } = useLocale();
  const HideIcon = locale === "ar" ? PanelRightClose : PanelLeftClose;
  const ShowIcon = locale === "ar" ? PanelRightOpen : PanelLeftOpen;
  const ToggleIcon = sidebarOpen ? HideIcon : ShowIcon;
  const [searchOpen, setSearchOpen] = useState(false);
  const today = format(new Date(), locale === "ar" ? "EEEE، d MMMM yyyy" : "EEEE, d MMMM yyyy", {
    locale: locale === "ar" ? ar : enUS,
  });

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "k") {
      e.preventDefault();
      setSearchOpen(true);
    }
  }, []);

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? t.greetingMorning : hour < 17 ? t.greetingAfternoon : t.greetingEvening;
  const roleLabel = membership ? t.roles[membership.role] : "";

  return (
    <>
      <header className="nx-shell-chrome !mb-0">
        <div className="flex items-center gap-3">
          <MobileMenuButton onClick={onMenuClick} />
          {onToggleSidebar && (
            <button
              type="button"
              onClick={onToggleSidebar}
              className={
                sidebarOpen
                  ? "hidden h-10 w-10 items-center justify-center rounded-xl border border-[color:var(--line)] bg-[var(--bg)] text-heading transition hover:border-[#00C2CB]/50 hover:text-[#0A7A84] lg:inline-flex"
                  : "hidden h-10 min-w-10 items-center justify-center gap-1.5 rounded-xl bg-[#00C2CB] px-3 text-[#031016] shadow-[0_8px_20px_-8px_rgba(0,194,203,0.7)] transition hover:brightness-105 lg:inline-flex"
              }
              title={sidebarOpen ? (locale === "ar" ? "إخفاء القائمة" : "Hide sidebar") : (locale === "ar" ? "إظهار القائمة" : "Show sidebar")}
              aria-label={sidebarOpen ? (locale === "ar" ? "إخفاء القائمة" : "Hide sidebar") : (locale === "ar" ? "إظهار القائمة" : "Show sidebar")}
            >
              <ToggleIcon size={18} strokeWidth={2.5} />
              {!sidebarOpen && (
                <span className="text-xs font-black">
                  {locale === "ar" ? "القائمة" : "Menu"}
                </span>
              )}
            </button>
          )}
          <div>
            <p className="nx-subtitle !text-base md:!text-lg">
              {greeting}{profile?.full_name ? `، ${profile.full_name.split(" ")[0]}` : ""}
            </p>
            <p className="nx-caption mt-0.5">{today}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={() => setSearchOpen(true)}
            className="hidden items-center gap-2 rounded-xl border border-[color:var(--line)] bg-[var(--bg)] px-4 py-2 nx-label transition hover:border-[#00C2CB]/50 hover:text-heading sm:flex"
          >
            <Search size={16} />
            <span>{t.search}</span>
            <kbd className="nx-caption rounded-md bg-[var(--step-idle-bg)] px-2 py-0.5">Ctrl+K</kbd>
          </button>

          <WorkspaceSwitcher />
          <LocaleThemeControls />

          <Link
            href="/notifications"
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[color:var(--line)] bg-[var(--bg)] text-muted-brand transition hover:border-[#00C2CB]/50 hover:text-[#0A7A84]"
            title={t.notifications}
          >
            <Bell size={18} />
          </Link>

          <div className="flex items-center gap-3 rounded-xl border border-[color:var(--line)] bg-[var(--bg)] py-1.5 pe-1.5 ps-3 sm:ps-4">
            <div className="hidden text-start sm:block">
              <p className="nx-label text-heading">{profile?.full_name}</p>
              {membership && <p className="nx-caption !font-bold text-[#0A7A84] dark:!text-[#7ef0f6]">{roleLabel}</p>}
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#2DE0EA] to-[#0A7A84] text-sm font-bold text-[#031016] shadow-[0_8px_20px_-10px_rgba(0,194,203,0.8)]">
              {profile?.full_name?.charAt(0) ?? "?"}
            </div>
          </div>
        </div>
      </header>

      <CommandSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
