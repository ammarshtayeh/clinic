"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { BRAND, MOCK_ACCOUNTS } from "@/lib/brand";
import { isMockMode } from "@/lib/mock/config";
import { LocaleThemeControls } from "@/components/layout/locale-theme-controls";
import { useLocale } from "@/lib/i18n/locale";
import { Stethoscope, Users, Calendar, FileText, ArrowLeft, ArrowRight, Sparkles } from "lucide-react";

export function ClinicLoginForm() {
  const { t, locale, dir } = useLocale();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();
  const BackArrow = locale === "ar" ? ArrowRight : ArrowLeft;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
    if (authError) {
      setError(t.auth.invalidCreds);
      setLoading(false);
      return;
    }
    router.push("/welcome");
    router.refresh();
  };

  return (
    <div className="flex min-h-screen bg-[#071018]" dir={dir}>
      <div className="relative hidden w-[52%] flex-col justify-between overflow-hidden p-12 lg:flex">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#0b3a4f] via-[#0e7490] to-[#134e4a]" />
        <div className="pointer-events-none absolute -start-16 top-20 h-72 w-72 rounded-full bg-cyan-300/20 blur-3xl" />
        <div className="pointer-events-none absolute -end-10 bottom-10 h-64 w-64 rounded-full bg-teal-400/15 blur-3xl" />
        <div
          className="pointer-events-none absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.35) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.35) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />

        <div className="relative z-10">
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-cyan-100/80 hover:text-white">
            <BackArrow size={16} />
            {t.auth.backHome}
          </Link>
          <div className="mt-10 flex items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 text-2xl font-black text-white backdrop-blur">
              {BRAND.mark}
            </div>
            <div>
              <p className="text-2xl font-black text-white">{BRAND.name}</p>
              <p className="text-sm text-cyan-100/70">
                {locale === "ar" ? BRAND.clinicPortal.title : BRAND.clinicPortal.titleEn}
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-bold text-cyan-100">
            <Sparkles size={12} />
            {locale === "ar" ? BRAND.tagline : BRAND.taglineEn}
          </div>
          <h2 className="text-4xl font-black leading-tight text-white">{t.auth.clinicUnderControl}</h2>
          <p className="mt-4 max-w-md text-cyan-50/80">
            {locale === "ar" ? BRAND.description : BRAND.descriptionEn}
          </p>
          <div className="mt-10 grid grid-cols-2 gap-3">
            {[
              { icon: Users, label: t.auth.managePatients },
              { icon: Calendar, label: t.auth.scheduleAppts },
              { icon: Stethoscope, label: t.auth.dentalChart },
              { icon: FileText, label: t.auth.billing },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur">
                <Icon size={18} className="text-cyan-100" />
                <span className="text-sm font-semibold text-white">{label}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs text-cyan-100/40">© {new Date().getFullYear()} {BRAND.domain}</p>
      </div>

      <div className="relative flex flex-1 items-center justify-center bg-[radial-gradient(ellipse_at_top,rgba(6,182,212,0.08),transparent_45%),#f4f7fb] p-6 dark:bg-[radial-gradient(ellipse_at_top,rgba(6,182,212,0.12),transparent_45%),#0b1220]">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-cyan-700 text-xl font-black text-white">
                {BRAND.mark}
              </div>
              <div>
                <p className="font-black text-slate-900 dark:text-white">{BRAND.name}</p>
                <p className="text-xs text-slate-500">{locale === "ar" ? BRAND.clinicPortal.title : BRAND.clinicPortal.titleEn}</p>
              </div>
            </div>
            <LocaleThemeControls compact />
          </div>

          <div className="rounded-[1.75rem] border border-slate-200/80 bg-white/95 p-8 shadow-2xl shadow-slate-300/40 backdrop-blur dark:border-slate-700 dark:bg-slate-900/95 dark:shadow-black/40">
            <div className="mb-6 flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-50 text-cyan-700 dark:bg-cyan-950 dark:text-cyan-300">
                  <Stethoscope size={22} />
                </div>
                <div>
                  <h2 className="text-xl font-black text-slate-900 dark:text-white">{t.auth.clinicLogin}</h2>
                  <p className="text-xs text-slate-500">{t.auth.roleHint}</p>
                </div>
              </div>
              <div className="hidden lg:block">
                <LocaleThemeControls compact />
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="rounded-2xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
                  {error}
                </div>
              )}
              <Input
                label={t.auth.email}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                dir="ltr"
                placeholder={`doctor@${BRAND.domain}`}
                autoComplete="username"
              />
              <Input
                label={t.auth.password}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                dir="ltr"
              />
              <div className={locale === "ar" ? "text-left" : "text-right"}>
                <Link href="/forgot-password" className="text-sm font-semibold text-cyan-600 hover:underline">
                  {t.auth.forgot}
                </Link>
              </div>
              <Button type="submit" loading={loading} className="w-full" size="lg">
                {t.auth.signInClinic}
              </Button>

              {isMockMode() && (
                <div className="rounded-2xl border border-cyan-100 bg-cyan-50/60 p-4 text-xs text-cyan-950 dark:border-cyan-900 dark:bg-cyan-950/40 dark:text-cyan-100">
                  <p className="mb-2 font-black">{t.auth.demoAccounts}:</p>
                  <p dir="ltr"><strong>Dental:</strong> {MOCK_ACCOUNTS.owner.email}</p>
                  <p dir="ltr" className="mt-1"><strong>Cosmetic:</strong> {MOCK_ACCOUNTS.cosmetic.email}</p>
                  <p dir="ltr" className="mt-1"><strong>Eyes:</strong> {MOCK_ACCOUNTS.eyes.email}</p>
                  <p dir="ltr" className="mt-1"><strong>ENT:</strong> {MOCK_ACCOUNTS.ent.email}</p>
                  <p dir="ltr" className="mt-1"><strong>Derm:</strong> {MOCK_ACCOUNTS.derm.email}</p>
                  <p className="mt-2 text-[10px] opacity-80" dir="ltr">password: {MOCK_ACCOUNTS.owner.password}</p>
                </div>
              )}
            </form>

            <p className="mt-6 text-center text-xs text-slate-400">
              {t.auth.platformAdmin}{" "}
              <Link href="/admin/login" className="font-bold text-amber-600 hover:underline">{t.auth.adminEntry}</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
