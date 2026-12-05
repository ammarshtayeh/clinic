"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft, ArrowRight, Building2, ChevronDown, FlaskConical, Pill, Stethoscope,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { BRAND } from "@/lib/brand";
import { isMockMode } from "@/lib/mock/config";
import { UNIFIED_DEMO_HINTS } from "@/lib/auth/unified";
import { LocaleThemeControls } from "@/components/layout/locale-theme-controls";
import { NexclinLogo } from "@/components/brand/nexclin-logo";
import { useLocale } from "@/lib/i18n/locale";
import { createClient } from "@/lib/supabase/client";
import { STATIC_PHARM_CREDENTIALS } from "@/lib/pharmacy/credentials";
import { findPharmCredential, loadPharmDb, setPharmSession } from "@/lib/pharmacy/store";

export function UnifiedLoginForm() {
  const { t, locale, dir } = useLocale();
  const ar = locale === "ar";
  const BackArrow = locale === "ar" ? ArrowRight : ArrowLeft;
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showDemo, setShowDemo] = useState(false);
  const [routedPortal, setRoutedPortal] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setRoutedPortal(null);
    setLoading(true);

    const emailNorm = email.trim().toLowerCase();
    const extras =
      typeof window !== "undefined"
        ? (JSON.parse(localStorage.getItem("nexclin_pharmacy_creds_extra") || "[]") as typeof STATIC_PHARM_CREDENTIALS)
        : [];

    try {
      const res = await fetch("/api/auth/unified-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ email: emailNorm, password, extras }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok && data.redirect) {
        if (data.portal === "pharmacy") {
          loadPharmDb();
          const db = loadPharmDb();
          const local = findPharmCredential(emailNorm, password);
          const matched =
            local ??
            db.credentials.find((c) => c.userId === data.userId) ??
            STATIC_PHARM_CREDENTIALS.find((c) => c.userId === data.userId) ??
            STATIC_PHARM_CREDENTIALS[0];
          setPharmSession({
            user_id: matched.userId,
            full_name: matched.full_name,
            role: matched.role,
            pharmacy_id: db.pharmacy.id,
            pharmacy_name: db.pharmacy.name,
          });
        }

        setRoutedPortal(data.portal);
        window.location.href = data.redirect as string;
        return;
      }

      // Non-mock / provisioned clinic accounts via Supabase (or mock client)
      if (res.status === 404 || data.code === "TRY_SUPABASE" || !isMockMode()) {
        const { error: authError } = await supabase.auth.signInWithPassword({
          email: emailNorm,
          password,
        });
        if (!authError) {
          setRoutedPortal("clinic");
          window.location.href = "/welcome";
          return;
        }
      }

      setError(ar ? "بيانات الدخول غير صحيحة" : "Invalid credentials");
      setLoading(false);
    } catch {
      setError(ar ? "تعذر الاتصال بالخادم" : "Could not reach server");
      setLoading(false);
    }
  };

  const fill = (hint: { email: string; password: string }) => {
    setEmail(hint.email);
    setPassword(hint.password);
  };

  return (
    <div className="page-enter nx-cinema flex min-h-screen" dir={dir}>
      <div className="relative hidden w-[52%] flex-col justify-between overflow-hidden p-12 lg:flex">
        <div className="nx-cinema-mesh" aria-hidden />
        <div className="nx-cinema-grid" aria-hidden />
        <div className="nx-orb-blob nx-orb -start-10 top-16 h-72 w-72 bg-[#00C2CB]" aria-hidden />
        <div className="nx-orb-blob nx-orb -end-8 bottom-8 h-64 w-64 bg-[#2DE0EA]" style={{ animationDelay: "-5s" }} aria-hidden />

        <div className="relative z-10">
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-[#a8dde3]/80 hover:text-white">
            <BackArrow size={16} />
            {t.auth.backHome}
          </Link>
          <div className="mt-10">
            <NexclinLogo variant="full" href={null} className="!w-[18rem]" />
            <p className="mt-3 text-sm font-semibold text-[#5ec8d1]">
              {ar ? "دخول موحّد للمنصة" : "Unified platform sign-in"}
            </p>
          </div>
        </div>

        <div className="relative z-10">
          <h2 className="font-display text-4xl font-bold leading-tight text-white">
            {ar ? "حساب واحد · البوابة الصحيحة" : "One account · the right portal"}
          </h2>
          <p className="mt-4 max-w-md text-base text-[#7ef0f6]/90">
            {ar
              ? "أدخل بريدك وكلمة المرور — نوجّهك تلقائياً إلى العيادة أو المختبر أو الصيدلية."
              : "Enter your email and password — we’ll route you to clinic, lab, or pharmacy."}
          </p>
          <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              { icon: Stethoscope, label: ar ? "عيادة" : "Clinic", tone: "text-[#7ef0f6]" },
              { icon: FlaskConical, label: ar ? "مختبر" : "Lab", tone: "text-teal-200" },
              { icon: Pill, label: ar ? "صيدلية" : "Pharmacy", tone: "text-emerald-200" },
            ].map(({ icon: Icon, label, tone }) => (
              <div key={label} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur">
                <Icon size={18} className={tone} />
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
                <p className="font-display font-bold tracking-[0.06em] text-heading">{BRAND.name}</p>
                <p className="nx-caption">{ar ? "دخول موحّد" : "Unified sign-in"}</p>
              </div>
            </div>
            <LocaleThemeControls compact />
          </div>

          <div className="rounded-[1.75rem] border border-[color:var(--line)] bg-white/95 p-8 shadow-panel backdrop-blur-xl dark:border-slate-700 dark:bg-slate-900/95">
            <div className="mb-6 flex items-start justify-between gap-3">
              <div>
                <h1 className="nx-title !text-xl">{ar ? "تسجيل الدخول" : "Sign in"}</h1>
                <p className="nx-caption mt-1">
                  {ar ? "عيادة · مختبر · صيدلية · إدارة" : "Clinic · lab · pharmacy · admin"}
                </p>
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
              {routedPortal && (
                <div className="rounded-2xl bg-cyan-50 px-4 py-3 text-sm font-medium text-cyan-800 dark:bg-cyan-950/40 dark:text-cyan-200">
                  {ar ? `جاري التوجيه إلى: ${routedPortal}` : `Routing to: ${routedPortal}`}
                </div>
              )}
              <Input
                label={t.auth.email}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                dir="ltr"
                placeholder={`you@${BRAND.domain}`}
                autoComplete="username"
              />
              <Input
                label={t.auth.password}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                dir="ltr"
                autoComplete="current-password"
              />
              <Button type="submit" loading={loading} className="w-full" size="lg">
                {ar ? "دخول المنصة" : "Enter platform"}
              </Button>

              {isMockMode() && (
                <div className="border-t border-slate-100 pt-3 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setShowDemo((v) => !v)}
                    className="flex w-full items-center justify-between text-[11px] font-semibold text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                  >
                    <span>{ar ? "حسابات تجريبية" : "Demo accounts"}</span>
                    <ChevronDown size={14} className={showDemo ? "rotate-180 transition" : "transition"} />
                  </button>
                  {showDemo && (
                    <div className="mt-2 space-y-2 rounded-xl bg-slate-50 p-3 text-[11px] dark:bg-slate-950">
                      {(
                        [
                          { key: "clinic", label: ar ? "عيادة" : "Clinic", hint: UNIFIED_DEMO_HINTS.clinic, icon: Stethoscope },
                          { key: "lab", label: ar ? "مختبر" : "Lab", hint: UNIFIED_DEMO_HINTS.lab, icon: FlaskConical },
                          { key: "pharmacy", label: ar ? "صيدلية" : "Pharmacy", hint: UNIFIED_DEMO_HINTS.pharmacy, icon: Pill },
                          { key: "admin", label: ar ? "إدارة" : "Admin", hint: UNIFIED_DEMO_HINTS.admin, icon: Building2 },
                        ] as const
                      ).map(({ key, label, hint, icon: Icon }) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => fill(hint)}
                          className="flex w-full items-start gap-2 rounded-lg px-2 py-1.5 text-start hover:bg-white dark:hover:bg-slate-900"
                        >
                          <Icon size={14} className="mt-0.5 shrink-0 text-[#0A7A84]" />
                          <span>
                            <span className="font-bold text-heading">{label}</span>
                            <span className="mt-0.5 block font-mono text-slate-600 dark:text-slate-400" dir="ltr">
                              {hint.email}
                            </span>
                          </span>
                        </button>
                      ))}
                      <p className="px-2 pt-1 text-slate-500" dir="ltr">password: ammarking123</p>
                    </div>
                  )}
                </div>
              )}
            </form>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-center text-xs text-slate-500">
              <span className="font-semibold text-slate-400">{ar ? "دخول مباشر (احتياطي):" : "Direct login (fallback):"}</span>
              <Link href="/clinic/login" className="font-semibold text-cyan-700 hover:underline dark:text-cyan-300">
                {ar ? "عيادة" : "Clinic"}
              </Link>
              <Link href="/lab/login" className="font-semibold text-teal-700 hover:underline dark:text-teal-300">
                {ar ? "مختبر" : "Lab"}
              </Link>
              <Link href="/pharmacy/login" className="font-semibold text-emerald-700 hover:underline dark:text-emerald-300">
                {ar ? "صيدلية" : "Pharmacy"}
              </Link>
              <Link href="/admin/login" className="font-semibold text-amber-700 hover:underline dark:text-amber-300">
                {ar ? "إدارة" : "Admin"}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
