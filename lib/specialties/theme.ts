"use client";

import { useEffect } from "react";
import { getSpecialty, type SpecialtyCode } from "@/lib/specialties/registry";

/** Apply specialty CSS variables on document root / shell element */
export function applySpecialtyTheme(specialty: SpecialtyCode | string | null | undefined, el?: HTMLElement | null) {
  const theme = getSpecialty(specialty).theme;
  const target = el ?? (typeof document !== "undefined" ? document.documentElement : null);
  if (!target) return;
  target.style.setProperty("--accent", theme.accent);
  target.style.setProperty("--accent-light", theme.accentLight);
  target.style.setProperty("--accent-dark", theme.accentDark);
  target.style.setProperty("--specialty-glow", theme.glow);
  target.style.setProperty("--specialty-soft-button", theme.softButton);
  target.style.setProperty("--specialty-sidebar-from", theme.sidebarFrom);
  target.style.setProperty("--specialty-sidebar-to", theme.sidebarTo);
  target.style.setProperty("--specialty-badge-bg", theme.badgeBg);
  target.style.setProperty("--specialty-badge-text", theme.badgeText);
}

export function useSpecialtyTheme(specialty: SpecialtyCode | string | null | undefined) {
  useEffect(() => {
    applySpecialtyTheme(specialty);
    return () => {
      // Restore dental defaults when leaving clinic shell
      applySpecialtyTheme("dental");
    };
  }, [specialty]);
}
