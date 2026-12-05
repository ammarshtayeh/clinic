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
import { NexclinLogo } from "@/components/brand/nexclin-logo";
import { useLocale } from "@/lib/i18n/locale";
import { Stethoscope, Users, Calendar, FileText, ArrowLeft, ArrowRight, ChevronDown } from "lucide-react";

export function ClinicLoginForm() {
  const { t, locale, dir } = useLocale();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showDemo, setShowDemo] = useState(false);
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
    <div className="page-enter flex min-h-screen bg-[#03070c]" dir={dir}>
      <div className="relative hidden w-[52%] flex-col justify-between overflow-hidden p-12 lg:flex">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#050b12] via-[#082E47] to-[#031820]" />
        <div className="pointer-events-none absolute -start-16 top-20 h-72 w-72 rounded-full bg-[#00C2CB]/20 blur-3xl" />
        <div className="pointer-events-none absolute -end-10 bottom-10 h-64 w-64 rounded-full bg-[#2DE0EA]/10 blur-3xl" />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(168,221,227,0.45) 1px, transparent 1px), linear-gradient(90deg, rgba(168,221,227,0.45) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        <div className="relative z-10">
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-[#a8dde3]/80 hover:text-white">
            <BackArrow size={16} />
            {t.auth.backHome}
          </Link>
          <div className="mt-10">
            <NexclinLogo variant="full" href={null} className="!w-[18rem]" />
            <p className="mt-3 text-sm text-[#5ec8d1]/80">
              {locale === "ar" ? BRAND.clinicPortal.title : BRAND.clinicPortal.titleEn}
            </p>
          </div>
        </div>

        <div className="relative z-10">
          <h2 className="font-display text-4xl font-bold leading-tight text-white">{t.auth.clinicUnderControl}</h2>
          <p className="mt-4 max-w-md text-base text-[#7ef0f6]/90">{t.auth.loginScenario}</p>
          <p className="mt-3 max-w-md text-sm text-slate-400">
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
                <Icon size={18} className="text-[#7ef0f6]" />
                <span className="text-sm font-semibold text-white">{label}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs text-cyan-100/40">© {new Date().getFullYear()} {BRAND.domain}</p>
      </div>

      <div className="relative flex flex-1 items-center justify-center bg-[radial-gradient(ellipse_at_top,rgba(0,194,203,0.08),transparent_45%),#f3f7f9] p-6 dark:bg-[radial-gradient(ellipse_at_top,rgba(0,194,203,0.12),transparent_45%),#050b12]">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <div className="flex items-center gap-3">
              <NexclinLogo variant="compact" className="!h-12 !w-12" />
              <div>
                <p className="font-display font-black tracking-[0.06em] text-heading">{BRAND.name}</p>
                <p className="text-xs text-muted-brand">{locale === "ar" ? BRAND.clinicPortal.title : BRAND.clinicPortal.titleEn}</p>
              </div>
            </div>
            <LocaleThemeControls compact />
          </div>

          <div className="rounded-[1.75rem] border-2 border-[color:var(--line)] bg-white/95 p-8 shadow-2xl shadow-slate-300/40 backdrop-blur dark:border-slate-700 dark:bg-slate-900/95 dark:shadow-black/40">
            <div className="mb-6 flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-black text-heading">{t.auth.clinicLogin}</h2>
                <p className="mt-1 text-xs text-muted-brand">{t.auth.loginScenario}</p>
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
                <div className="border-t border-slate-100 pt-3 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setShowDemo((v) => !v)}
                    className="flex w-full items-center justify-between text-[11px] font-semibold text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                  >
                    <span>{t.auth.demoToggle}</span>
                    <ChevronDown size={14} className={showDemo ? "rotate-180 transition" : "transition"} />
                  </button>
                  {showDemo && (
                    <div className="mt-2 rounded-xl bg-slate-50 p-3 text-[11px] text-slate-600 dark:bg-slate-950 dark:text-slate-400">
                      <p dir="ltr">Dental: {MOCK_ACCOUNTS.owner.email}</p>
                      <p dir="ltr" className="mt-1">Cosmetic: {MOCK_ACCOUNTS.cosmetic.email}</p>
                      <p dir="ltr" className="mt-1">Eyes: {MOCK_ACCOUNTS.eyes.email}</p>
                      <p dir="ltr" className="mt-1">ENT: {MOCK_ACCOUNTS.ent.email}</p>
                      <p dir="ltr" className="mt-1">Derm: {MOCK_ACCOUNTS.derm.email}</p>
                      <p className="mt-2 opacity-70" dir="ltr">password: {MOCK_ACCOUNTS.owner.password}</p>
                    </div>
                  )}
                </div>
              )}
            </form>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-center text-xs text-slate-400">
              <span>
                {t.auth.platformAdmin}{" "}
                <Link href="/admin/login" className="font-bold text-amber-600 hover:underline">{t.auth.adminEntry}</Link>
              </span>
              <Link href="/lab/login" className="font-semibold text-teal-600 hover:underline">
                {locale === "ar" ? "مختبر" : "Lab"}
              </Link>
              <Link href="/pharmacy/login" className="font-semibold text-emerald-600 hover:underline">
                {locale === "ar" ? "صيدلية" : "Pharmacy"}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
