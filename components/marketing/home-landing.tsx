"use client";

import Link from "next/link";
import {
  Stethoscope, ArrowLeft, ArrowRight, Smile, Eye, Ear, Flower2,
  FileText, BarChart3, ShieldCheck, Zap, Clock, Users, CalendarCheck,
  FlaskConical, Pill, Building2, Sparkles,
} from "lucide-react";
import { BRAND } from "@/lib/brand";
import { isMockMode } from "@/lib/mock/config";
import { useLocale } from "@/lib/i18n/locale";
import { LocaleThemeControls } from "@/components/layout/locale-theme-controls";
import { NexclinLogo } from "@/components/brand/nexclin-logo";
import { ClinicDayPreview } from "@/components/marketing/clinic-day-preview";

export function HomeLanding() {
  const { t, locale, dir } = useLocale();
  const Arrow = locale === "ar" ? ArrowLeft : ArrowRight;
  const ar = locale === "ar";

  const specialties = [
    { icon: Smile, title: t.home.dental, desc: t.home.dentalDesc, color: "#00C2CB" },
    { icon: Flower2, title: t.home.cosmetic, desc: t.home.cosmeticDesc, color: "#db2777" },
    { icon: Eye, title: t.home.eyes, desc: t.home.eyesDesc, color: "#2563eb" },
    { icon: Ear, title: t.home.ent, desc: t.home.entDesc, color: "#059669" },
    { icon: Stethoscope, title: t.home.derm, desc: t.home.dermDesc, color: "#0d9488" },
  ];

  const features = [
    { icon: Users, title: t.home.patients, desc: t.home.patientsDesc },
    { icon: CalendarCheck, title: t.home.appts, desc: t.home.apptsDesc },
    { icon: Smile, title: t.home.charts, desc: t.home.chartsDesc },
    { icon: FileText, title: t.home.billing, desc: t.home.billingDesc },
    { icon: BarChart3, title: t.reports.title, desc: t.reports.monthStats },
    { icon: ShieldCheck, title: t.home.secure, desc: t.home.secureDesc },
  ];

  const portals = [
    {
      href: "/login",
      icon: Stethoscope,
      title: ar ? "بوابة العيادة" : "Clinic portal",
      desc: ar ? "أطباء وموظفين — تخصصات متعددة" : "Doctors & staff — multi-specialty",
      cta: t.home.enterClinic,
      accent: "#00C2CB",
    },
    {
      href: "/login",
      icon: FlaskConical,
      title: ar ? "بوابة المختبر" : "Lab portal",
      desc: ar ? "طلبات · عينات · نتائج · جودة" : "Orders · samples · results · QC",
      cta: ar ? "دخول موحّد" : "Unified sign-in",
      accent: "#14b8a6",
    },
    {
      href: "/login",
      icon: Pill,
      title: ar ? "بوابة الصيدلية" : "Pharmacy portal",
      desc: ar ? "صرف · مخزون · نقطة بيع — معزول" : "Dispense · stock · POS — isolated",
      cta: ar ? "دخول موحّد" : "Unified sign-in",
      accent: "#10b981",
    },
    {
      href: "/login",
      icon: Building2,
      title: ar ? "إدارة المنصة" : "Platform admin",
      desc: ar ? "عيادات · اشتراكات · صيدليات" : "Clinics · subscriptions · pharmacies",
      cta: ar ? "دخول موحّد" : "Unified sign-in",
      accent: "#f59e0b",
    },
  ];

  const trust = [
    { icon: ShieldCheck, label: ar ? "موثوق للعيادات" : "Built for clinics" },
    { icon: Zap, label: ar ? "سريع ومنظم" : "Fast & organized" },
    { icon: Sparkles, label: ar ? "تجربة فاخرة" : "Premium experience" },
  ];

  return (
    <div className="nx-cinema min-h-screen text-white" dir={dir}>
      <div className="nx-cinema-mesh" aria-hidden />
      <div className="nx-cinema-grid" aria-hidden />
      <div
        className="nx-orb-blob nx-orb start-[-8%] top-[18%] h-72 w-72 bg-[#00C2CB]"
        aria-hidden
      />
      <div
        className="nx-orb-blob nx-orb end-[-6%] bottom-[12%] h-80 w-80 bg-[#0B3D56]"
        style={{ animationDelay: "-6s" }}
        aria-hidden
      />

      <header className="relative z-20 mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-5 md:px-8">
        <div className="nx-glass rounded-2xl px-3 py-2">
          <NexclinLogo variant="wordmark" plate="none" priority className="!h-9 !w-[8.75rem] brightness-110" />
        </div>
        <div className="flex items-center gap-3">
          <LocaleThemeControls compact />
          <Link
            href="/login"
            className="nx-cta-primary hidden items-center px-4 py-2 text-sm sm:inline-flex"
          >
            {t.home.enterClinic}
          </Link>
        </div>
      </header>

      <main className="relative z-10">
        <section className="page-enter mx-auto flex min-h-[min(86vh,780px)] max-w-4xl flex-col items-center justify-center px-6 pb-16 pt-4 text-center">
          <div className="nx-float relative">
            <div
              className="pointer-events-none absolute -inset-8 rounded-[2rem] bg-[#00C2CB]/15 blur-2xl nx-pulse-soft"
              aria-hidden
            />
            <NexclinLogo variant="full" href={null} plate="light" priority className="relative mx-auto" />
          </div>

          <p className="mt-8 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] font-semibold tracking-wide text-[#7ef0f6]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#00C2CB] shadow-[0_0_10px_#00C2CB]" />
            {ar ? "منصة رعاية صحية احترافية" : "Professional healthcare OS"}
          </p>

          <h1 className="font-display mt-5 text-4xl font-bold leading-[1.1] tracking-tight text-white md:text-5xl lg:text-6xl">
            {BRAND.name}
          </h1>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-slate-200 md:text-xl">
            {ar ? BRAND.tagline : BRAND.taglineEn}
          </p>
          <p className="mt-3 max-w-lg text-sm font-medium leading-relaxed text-slate-300 md:text-base">
            {ar ? BRAND.description : BRAND.descriptionEn}
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link href="/login" className="nx-cta-primary inline-flex items-center gap-2 px-8 py-3.5 text-sm">
              {t.home.enterClinic}
              <Arrow size={16} />
            </Link>
            <Link
              href="#portals"
              className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/[0.03] px-7 py-3.5 text-sm font-bold text-white/90 transition hover:border-[#00C2CB]/40 hover:bg-[#00C2CB]/10"
            >
              {ar ? "استكشف البوابات" : "Explore portals"}
            </Link>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
            {trust.map(({ icon: Icon, label }) => (
              <span
                key={label}
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[11px] font-semibold text-slate-300"
              >
                <Icon size={12} className="text-[#00C2CB]" />
                {label}
              </span>
            ))}
          </div>
        </section>

        <section id="portals" className="mx-auto max-w-6xl px-6 pb-20 md:px-8">
          <div className="mb-10 text-center">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#5ec8d1]">
              {ar ? "الوصول" : "Access"}
            </p>
            <h2 className="font-display text-2xl font-bold text-white md:text-3xl">
              {ar ? "مداخل المنصة" : "Platform portals"}
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-sm font-medium text-slate-300">
              {ar
                ? "كل منتج معزول وواضح: عيادة · مختبر · صيدلية · إدارة"
                : "Each product is isolated and clear: clinic · lab · pharmacy · admin"}
            </p>
          </div>
          <div className="page-enter-stagger grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {portals.map((p) => {
              const Icon = p.icon;
              return (
                <Link
                  key={p.title}
                  href={p.href}
                  className="nx-portal-card group relative z-[1] flex min-h-[11.5rem] flex-col p-6"
                  style={{ ["--portal-accent" as string]: p.accent }}
                >
                  <span
                    className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-[0_12px_28px_-12px_rgba(0,0,0,0.55)] transition group-hover:scale-105"
                    style={{ background: `linear-gradient(145deg, ${p.accent}, color-mix(in srgb, ${p.accent} 45%, #031016))` }}
                  >
                    <Icon size={20} />
                  </span>
                  <h3 className="font-display text-base font-bold text-white">{p.title}</h3>
                  <p className="mt-2 flex-1 text-sm font-medium leading-relaxed text-slate-300">{p.desc}</p>
                  <span
                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold"
                    style={{ color: p.accent }}
                  >
                    {p.cta}
                    <Arrow size={14} className="transition group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        <div className="mx-auto max-w-6xl px-6 pb-16 md:px-8">
          <ClinicDayPreview />

          <section className="mb-16 mt-2">
            <div className="mb-10 text-center">
              <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#5ec8d1]">
                {ar ? "التخصصات" : "Specialties"}
              </p>
              <h2 className="font-display text-2xl font-bold tracking-tight text-white md:text-3xl">{t.home.specialtiesTitle}</h2>
              <p className="mx-auto mt-2 max-w-lg text-sm font-medium text-slate-300">{t.home.specialtiesSub}</p>
            </div>
            <div className="page-enter-stagger grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {specialties.map(({ icon: Icon, title, desc, color }) => (
                <div
                  key={title}
                  className="rounded-2xl border border-white/12 bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-6 text-center transition duration-300 hover:-translate-y-1 hover:border-white/25"
                >
                  <div
                    className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-[0_12px_28px_-12px_rgba(0,0,0,0.55)]"
                    style={{ background: color }}
                  >
                    <Icon size={20} />
                  </div>
                  <h3 className="font-display text-sm font-bold text-white">{title}</h3>
                  <p className="mt-2 text-xs font-medium leading-relaxed text-slate-300">{desc}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="mb-16">
            <div className="mb-10 text-center">
              <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#5ec8d1]">
                {ar ? "القدرات" : "Capabilities"}
              </p>
              <h2 className="font-display text-2xl font-bold tracking-tight text-white md:text-3xl">{t.home.featuresTitle}</h2>
              <p className="mx-auto mt-2 max-w-lg text-sm font-medium text-slate-300">{t.home.featuresSub}</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {features.map(({ icon: Icon, title, desc }) => (
                <div
                  key={title}
                  className="group rounded-2xl border border-white/12 bg-gradient-to-br from-white/[0.06] via-white/[0.02] to-transparent p-6 transition duration-300 hover:-translate-y-0.5 hover:border-[#00C2CB]/40"
                >
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#00C2CB]/15 text-[#7ef0f6] transition group-hover:bg-[#00C2CB]/25">
                    <Icon size={18} />
                  </div>
                  <h3 className="font-display text-base font-bold text-white">{title}</h3>
                  <p className="mt-2 text-sm font-medium leading-relaxed text-slate-300">{desc}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="mb-14 grid gap-6 rounded-3xl border border-white/12 bg-gradient-to-br from-white/[0.06] to-white/[0.02] p-7 sm:grid-cols-3 sm:p-9">
            {[
              { icon: ShieldCheck, title: t.home.secure, desc: t.home.secureDesc },
              { icon: Zap, title: t.home.fast, desc: t.home.fastDesc },
              { icon: Clock, title: t.home.savesTime, desc: t.home.savesTimeDesc },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-start gap-3.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#00C2CB]/18 text-[#7ef0f6]">
                  <Icon size={18} />
                </span>
                <div>
                  <p className="font-display text-sm font-bold text-white">{title}</p>
                  <p className="mt-1 text-xs font-medium leading-relaxed text-slate-300">{desc}</p>
                </div>
              </div>
            ))}
          </section>

          <footer className="border-t border-white/[0.08] pt-10 pb-8">
            <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:justify-between sm:text-start">
              <div>
                <NexclinLogo variant="wordmark" href={null} plate="none" className="mx-auto !h-8 !w-[7.5rem] opacity-95 sm:mx-0" />
                <p className="mt-2 text-xs text-slate-500">
                  © {new Date().getFullYear()} {BRAND.name} · {BRAND.domain}
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs text-slate-500">
                <Link href="/login" className="transition hover:text-[#7ef0f6]">{ar ? "دخول موحّد" : "Sign in"}</Link>
                <Link href="/lab/login" className="transition hover:text-teal-300">{ar ? "مختبر (مباشر)" : "Lab (direct)"}</Link>
                <Link href="/pharmacy/login" className="transition hover:text-emerald-300">{ar ? "صيدلية (مباشر)" : "Pharmacy (direct)"}</Link>
                <Link href="/admin/login" className="transition hover:text-amber-300">{ar ? "إدارة (مباشر)" : "Admin (direct)"}</Link>
                <Link href="/register" className="transition hover:text-white/80">{ar ? "تسجيل عيادة" : "Register clinic"}</Link>
              </div>
            </div>
            <p className="mt-6 text-center text-[11px] text-slate-600">{t.home.footerNote}</p>
            {isMockMode() && (
              <p className="mt-2 text-center text-[10px] font-medium text-[#00C2CB]/60">{t.home.mockBadge}</p>
            )}
          </footer>
        </div>
      </main>
    </div>
  );
}
