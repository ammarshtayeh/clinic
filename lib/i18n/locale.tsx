"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { LOCALE_COOKIE, messages, type Locale, type Messages } from "./messages";

interface LocaleContextValue {
  locale: Locale;
  dir: "rtl" | "ltr";
  t: Messages;
  setLocale: (locale: Locale) => void;
}

const LocaleContext = createContext<LocaleContextValue>({
  locale: "ar",
  dir: "rtl",
  t: messages.ar,
  setLocale: () => {},
});

function readStoredLocale(): Locale {
  if (typeof window === "undefined") return "ar";
  const fromCookie = document.cookie.match(new RegExp(`${LOCALE_COOKIE}=([^;]+)`))?.[1];
  if (fromCookie === "en" || fromCookie === "ar") return fromCookie;
  const fromLs = localStorage.getItem(LOCALE_COOKIE);
  if (fromLs === "en" || fromLs === "ar") return fromLs;
  return "ar";
}

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("ar");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setLocaleState(readStoredLocale());
    setReady(true);
  }, []);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    localStorage.setItem(LOCALE_COOKIE, next);
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=${60 * 60 * 24 * 365}; SameSite=Lax`;
  }, []);

  useEffect(() => {
    if (!ready) return;
    const dir = locale === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
    document.body.dir = dir;
    document.body.style.textAlign = locale === "ar" ? "right" : "left";
  }, [locale, ready]);

  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      dir: locale === "ar" ? "rtl" : "ltr",
      t: messages[locale] as Messages,
      setLocale,
    }),
    [locale, setLocale],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  return useContext(LocaleContext);
}
