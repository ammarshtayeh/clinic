"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FlaskConical, ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NexclinLogo } from "@/components/brand/nexclin-logo";
import { LocaleThemeControls } from "@/components/layout/locale-theme-controls";
import { LAB_BRAND } from "@/lib/lab/brand";
import { MOCK_ACCOUNTS } from "@/lib/brand";
import { isMockMode } from "@/lib/mock/config";
import { useLocale } from "@/lib/i18n/locale";

export function LabLoginForm() {
  const { locale, dir } = useLocale();
  const router = useRouter();
  const Arrow = locale === "ar" ? ArrowLeft : ArrowRight;
  const [email, setEmail] = useState<string>(MOCK_ACCOUNTS.owner.email);
  const [password, setPassword] = useState<string>(MOCK_ACCOUNTS.owner.password);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      if (isMockMode()) {
        const res = await fetch("/api/auth/mock-session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        if (!res.ok) {
          setError(locale === "ar" ? "بيانات الدخول غير صحيحة" : "Invalid credentials");
          setLoading(false);
          return;
        }
      }
      router.push("/lab/dashboard");
      router.refresh();
    } catch {
      setError(locale === "ar" ? "تعذر الدخول" : "Sign-in failed");
      setLoading(false);
    }
  };

  return (
    <div className="page-enter relative flex min-h-screen overflow-hidden bg-[#031c1b]" dir={dir}>
      <div className="relative hidden w-[48%] flex-col justify-between overflow-hidden p-12 lg:flex">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_30%_20%,rgba(20,184,166,0.3),transparent_55%),radial-gradient(ellipse_45%_35%_at_85%_85%,rgba(15,118,110,0.45),transparent)]" />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(153,246,228,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(153,246,228,0.5) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
          aria-hidden
        />
        <div className="relative z-10">
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-teal-200/70 hover:text-teal-100">
            <Arrow size={16} />
            {locale === "ar" ? "الموقع الرئيسي" : "Main site"}
          </Link>
          <div className="mt-12">
            <NexclinLogo variant="full" href={null} className="!w-[15rem]" />
            <p className="mt-4 text-sm font-semibold text-teal-200/80">
              {locale === "ar" ? LAB_BRAND.portal.title : LAB_BRAND.portal.titleEn}
            </p>
          </div>
        </div>
        <div className="relative z-10">
          <h2 className="font-display text-3xl font-bold leading-tight text-white md:text-4xl">
            {locale === "ar" ? LAB_BRAND.tagline : LAB_BRAND.taglineEn}
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-teal-100/70">
            {locale === "ar" ? LAB_BRAND.description : LAB_BRAND.descriptionEn}
          </p>
          <div className="mt-8 flex items-center gap-2 text-xs font-bold text-teal-300/80">
            <FlaskConical size={14} />
            {locale === "ar" ? "نظام موازٍ لنظام عيادات الأسنان — بدون تعارض" : "Parallel to the dental clinic system — no conflict"}
          </div>
        </div>
      </div>

      <div className="relative flex flex-1 items-center justify-center bg-[radial-gradient(ellipse_at_top,rgba(20,184,166,0.08),transparent_45%),#f3f7f9] p-6 dark:bg-[radial-gradient(ellipse_at_top,rgba(20,184,166,0.12),transparent_45%),#050b12]">
        <div className="absolute end-6 top-6">
          <LocaleThemeControls compact />
        </div>
        <div className="w-full max-w-md rounded-[1.75rem] border border-[color:var(--line)] bg-white/95 p-8 shadow-panel backdrop-blur-xl dark:bg-slate-900/95">
          <div className="mb-6">
            <h1 className="font-display text-xl font-bold text-heading">
              {locale === "ar" ? "دخول المختبر / المركز" : "Lab / center sign-in"}
            </h1>
            <p className="mt-1 text-xs text-muted-brand">
              {locale === "ar" ? LAB_BRAND.portal.subtitle : LAB_BRAND.portal.subtitleEn}
            </p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-2xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
                {error}
              </div>
            )}
            <Input
              label={locale === "ar" ? "البريد" : "Email"}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              dir="ltr"
            />
            <Input
              label={locale === "ar" ? "كلمة المرور" : "Password"}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              dir="ltr"
            />
            <Button loading={loading} className="w-full !bg-teal-600 hover:!brightness-110">
              {locale === "ar" ? "دخول النظام" : "Enter system"}
            </Button>
          </form>
          <p className="mt-4 text-center text-[11px] text-muted-brand">
            <Link href="/login" className="font-semibold text-teal-700 hover:underline dark:text-teal-300">
              {locale === "ar" ? "بوابة العيادة (أسنان / تخصصات)" : "Clinic portal (dental / specialties)"}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
