"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pill, ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NexclinLogo } from "@/components/brand/nexclin-logo";
import { LocaleThemeControls } from "@/components/layout/locale-theme-controls";
import { PHARM_BRAND } from "@/lib/pharmacy/brand";
import { STATIC_PHARM_CREDENTIALS } from "@/lib/pharmacy/credentials";
import { findPharmCredential, loadPharmDb, setPharmSession } from "@/lib/pharmacy/store";
import { useLocale } from "@/lib/i18n/locale";

export function PharmacyLoginForm() {
  const { locale, dir } = useLocale();
  const router = useRouter();
  const Arrow = locale === "ar" ? ArrowLeft : ArrowRight;
  const [email, setEmail] = useState("ammar.pharmacy@nexclin.ps");
  const [password, setPassword] = useState("ammarking123");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      loadPharmDb();
      const emailNorm = email.trim().toLowerCase();
      const extras =
        typeof window !== "undefined"
          ? (JSON.parse(localStorage.getItem("nexclin_pharmacy_creds_extra") || "[]") as typeof STATIC_PHARM_CREDENTIALS)
          : [];

      const res = await fetch("/api/auth/pharmacy-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ email: emailNorm, password, extras }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(
          locale === "ar"
            ? data?.error === "Invalid credentials"
              ? "بيانات الدخول غير صحيحة — استخدم ammar.pharmacy@nexclin.ps / ammarking123"
              : "تعذر الدخول (خطأ خادم). أعد تحميل الصفحة وحاول مرة أخرى."
            : "Sign-in failed. Use ammar.pharmacy@nexclin.ps / ammarking123",
        );
        setLoading(false);
        return;
      }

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

      // Hard navigation so middleware sees the new cookie reliably
      window.location.href = "/pharmacy/dashboard";
    } catch {
      setError(locale === "ar" ? "تعذر الاتصال بالخادم" : "Could not reach server");
      setLoading(false);
    }
  };

  return (
    <div className="page-enter relative flex min-h-screen overflow-hidden bg-[#021a14]" dir={dir}>
      <div className="relative hidden w-[48%] flex-col justify-between overflow-hidden p-12 lg:flex">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_30%_20%,rgba(16,185,129,0.32),transparent_55%),radial-gradient(ellipse_50%_40%_at_90%_90%,rgba(6,78,59,0.5),transparent)]" />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(167,243,208,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(167,243,208,0.5) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
          aria-hidden
        />
        <div className="relative z-10">
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-200/70 hover:text-emerald-100">
            <Arrow size={16} />
            {locale === "ar" ? "الموقع الرئيسي" : "Main site"}
          </Link>
          <div className="mt-12">
            <NexclinLogo variant="full" href={null} className="!w-[15rem]" />
            <p className="mt-4 text-sm font-semibold text-emerald-200/80">
              {locale === "ar" ? PHARM_BRAND.portal.title : PHARM_BRAND.portal.titleEn}
            </p>
          </div>
        </div>
        <div className="relative z-10">
          <h2 className="font-display text-3xl font-bold leading-tight text-white md:text-4xl">
            {locale === "ar" ? PHARM_BRAND.tagline : PHARM_BRAND.taglineEn}
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-emerald-100/70">
            {locale === "ar" ? PHARM_BRAND.description : PHARM_BRAND.descriptionEn}
          </p>
          <div className="mt-8 flex items-center gap-2 text-xs font-bold text-emerald-300/80">
            <Pill size={14} />
            {locale === "ar" ? "معزول بالكامل عن العيادات والمختبر والإدارة" : "Fully isolated from clinics, lab, and admin"}
          </div>
        </div>
      </div>

      <div className="relative flex flex-1 items-center justify-center bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.08),transparent_45%),#f3f7f9] p-6 dark:bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.12),transparent_45%),#050b12]">
        <div className="absolute end-6 top-6">
          <LocaleThemeControls compact />
        </div>
        <div className="w-full max-w-md rounded-[1.75rem] border border-[color:var(--line)] bg-white/95 p-8 shadow-panel backdrop-blur-xl dark:bg-slate-900/95">
          <div className="mb-6">
            <h1 className="font-display text-xl font-bold text-heading">
              {locale === "ar" ? "دخول الصيدلي" : "Pharmacist sign-in"}
            </h1>
            <p className="mt-1 text-xs text-muted-brand">
              {locale === "ar" ? PHARM_BRAND.portal.subtitle : PHARM_BRAND.portal.subtitleEn}
            </p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-2xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
                {error}
              </div>
            )}
            <Input label={locale === "ar" ? "البريد" : "Email"} type="email" value={email} onChange={(e) => setEmail(e.target.value)} required dir="ltr" />
            <Input label={locale === "ar" ? "كلمة المرور" : "Password"} type="password" value={password} onChange={(e) => setPassword(e.target.value)} required dir="ltr" />
            <Button type="submit" loading={loading} className="w-full !bg-emerald-600 hover:!bg-emerald-700">
              {locale === "ar" ? "دخول الصيدلية" : "Enter pharmacy"}
            </Button>
          </form>
          <p className="mt-4 text-center text-[11px] text-muted-brand" dir="ltr">
            Demo: ammar.pharmacy@nexclin.ps / ammarking123
          </p>
        </div>
      </div>
    </div>
  );
}
