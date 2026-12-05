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
    <div
      className="relative min-h-screen overflow-hidden text-white"
      dir={dir}
      style={{
        background:
          "radial-gradient(ellipse 90% 55% at 50% -8%, rgba(0,194,203,0.22), transparent 55%), radial-gradient(ellipse 50% 40% at 100% 20%, rgba(11,61,86,0.45), transparent 50%), radial-gradient(ellipse 45% 35% at 0% 80%, rgba(10,122,132,0.18), transparent 50%), linear-gradient(180deg, #041018 0%, #071821 42%, #050b12 100%)",
      }}
    >
      {/* Soft atmospheric glow only — no grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-70"
        aria-hidden
        style={{
          background:
            "radial-gradient(circle at 50% 28%, rgba(45,224,234,0.08), transparent 38%)",
        }}
      />
      <div
        className="nx-orb-blob nx-orb pointer-events-none absolute start-[-12%] top-[22%] h-[22rem] w-[22rem] bg-[#00C2CB]/50"
        aria-hidden
      />
      <div
        className="nx-orb-blob nx-orb pointer-events-none absolute end-[-10%] bottom-[8%] h-[26rem] w-[26rem] bg-[#0B3D56]/70"
        style={{ animationDelay: "-7s" }}
        aria-hidden
      />

      <header className="relative z-20 mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-5 md:px-8">
        <NexclinLogo variant="wordmark" plate="none" priority className="!h-9 !w-[8.75rem] brightness-110" />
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
        <section className="page-enter mx-auto flex min-h-[min(86vh,760px)] max-w-3xl flex-col items-center justify-center px-6 pb-14 pt-6 text-center">
          <div className="nx-float relative">
            <div
              className="pointer-events-none absolute -inset-12 rounded-full bg-[#00C2CB]/20 blur-3xl nx-pulse-soft"
              aria-hidden
            />
            <NexclinLogo
              variant="full"
              href={null}
              plate="light"
              priority
              className="relative mx-auto drop-shadow-[0_24px_60px_rgba(0,194,203,0.28)]"
            />
          </div>

          <h1 className="font-display mt-9 text-5xl font-bold leading-[1.05] tracking-tight text-white md:text-6xl">
            {BRAND.name}
          </h1>
          <p className="mt-4 max-w-xl text-xl font-semibold leading-relaxed text-[#e6f7f9] md:text-2xl">
            {ar ? BRAND.tagline : BRAND.taglineEn}
          </p>
          <p className="mt-3 max-w-md text-sm font-medium leading-relaxed text-[#9ec4cf] md:text-[0.95rem]">
            {ar ? BRAND.description : BRAND.descriptionEn}
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link href="/login" className="nx-cta-primary inline-flex items-center gap-2 px-9 py-3.5 text-sm">
              {t.home.enterClinic}
              <Arrow size={16} />
            </Link>
            <Link
              href="#portals"
              className="inline-flex items-center gap-2 rounded-2xl border border-white/18 bg-white/[0.05] px-7 py-3.5 text-sm font-bold text-white/95 backdrop-blur-sm transition hover:border-[#00C2CB]/45 hover:bg-[#00C2CB]/12"
            >
              {ar ? "استكشف البوابات" : "Explore portals"}
            </Link>
          </div>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-2">
            {trust.map(({ icon: Icon, label }) => (
              <span
                key={label}
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#08161e]/55 px-3.5 py-1.5 text-[11px] font-semibold text-[#c5dde4] backdrop-blur-md"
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
            <p className="mx-auto mt-2 max-w-lg text-sm font-medium text-[#9ec4cf]">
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
                  className="group relative z-[1] flex min-h-[11.5rem] flex-col overflow-hidden rounded-[1.35rem] border border-white/12 bg-[#0a1620]/75 p-6 shadow-[0_20px_50px_-30px_rgba(0,0,0,0.7)] backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:border-[color:var(--portal-accent)]/50 hover:shadow-[0_24px_50px_-24px_color-mix(in_srgb,var(--portal-accent)_40%,transparent)]"
                  style={{ ["--portal-accent" as string]: p.accent }}
                >
                  <span
                    className="pointer-events-none absolute inset-0 opacity-0 transition duration-300 group-hover:opacity-100"
                    style={{
                      background: `radial-gradient(circle at 18% 0%, color-mix(in srgb, ${p.accent} 22%, transparent), transparent 58%)`,
                    }}
                    aria-hidden
                  />
                  <span
                    className="relative mb-5 flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-[0_12px_28px_-12px_rgba(0,0,0,0.55)] transition group-hover:scale-105"
                    style={{ background: `linear-gradient(145deg, ${p.accent}, color-mix(in srgb, ${p.accent} 45%, #031016))` }}
                  >
                    <Icon size={20} />
                  </span>
                  <h3 className="relative font-display text-base font-bold text-white">{p.title}</h3>
                  <p className="relative mt-2 flex-1 text-sm font-medium leading-relaxed text-[#9ec4cf]">{p.desc}</p>
                  <span
                    className="relative mt-5 inline-flex items-center gap-1.5 text-sm font-bold"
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
              <p className="mx-auto mt-2 max-w-lg text-sm font-medium text-[#9ec4cf]">{t.home.specialtiesSub}</p>
            </div>
            <div className="page-enter-stagger grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {specialties.map(({ icon: Icon, title, desc, color }) => (
                <div
                  key={title}
                  className="rounded-[1.25rem] border border-white/10 bg-[#0a1620]/70 p-6 text-center backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:border-white/22"
                >
                  <div
                    className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-[0_12px_28px_-12px_rgba(0,0,0,0.55)]"
                    style={{ background: color }}
                  >
                    <Icon size={20} />
                  </div>
                  <h3 className="font-display text-sm font-bold text-white">{title}</h3>
                  <p className="mt-2 text-xs font-medium leading-relaxed text-[#9ec4cf]">{desc}</p>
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
              <p className="mx-auto mt-2 max-w-lg text-sm font-medium text-[#9ec4cf]">{t.home.featuresSub}</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {features.map(({ icon: Icon, title, desc }) => (
                <div
                  key={title}
                  className="group rounded-[1.25rem] border border-white/10 bg-[#0a1620]/70 p-6 backdrop-blur-md transition duration-300 hover:-translate-y-0.5 hover:border-[#00C2CB]/35"
                >
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#00C2CB]/15 text-[#7ef0f6] transition group-hover:bg-[#00C2CB]/25">
                    <Icon size={18} />
                  </div>
                  <h3 className="font-display text-base font-bold text-white">{title}</h3>
                  <p className="mt-2 text-sm font-medium leading-relaxed text-[#9ec4cf]">{desc}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="mb-14 grid gap-6 rounded-[1.5rem] border border-white/10 bg-[#0a1620]/75 p-7 backdrop-blur-md sm:grid-cols-3 sm:p-9">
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
                  <p className="mt-1 text-xs font-medium leading-relaxed text-[#9ec4cf]">{desc}</p>
                </div>
              </div>
            ))}
          </section>

          <footer className="border-t border-white/[0.08] pt-10 pb-8">
            <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:justify-between sm:text-start">
              <div>
                <NexclinLogo variant="wordmark" href={null} plate="none" className="mx-auto !h-8 !w-[7.5rem] opacity-95 sm:mx-0" />
                <p className="mt-2 text-xs text-[#6f93a0]">
                  © {new Date().getFullYear()} {BRAND.name} · {BRAND.domain}
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs text-[#6f93a0]">
                <Link href="/login" className="transition hover:text-[#7ef0f6]">{ar ? "دخول موحّد" : "Sign in"}</Link>
                <Link href="/lab/login" className="transition hover:text-teal-300">{ar ? "مختبر (مباشر)" : "Lab (direct)"}</Link>
                <Link href="/pharmacy/login" className="transition hover:text-emerald-300">{ar ? "صيدلية (مباشر)" : "Pharmacy (direct)"}</Link>
                <Link href="/admin/login" className="transition hover:text-amber-300">{ar ? "إدارة (مباشر)" : "Admin (direct)"}</Link>
                <Link href="/register" className="transition hover:text-white/80">{ar ? "تسجيل عيادة" : "Register clinic"}</Link>
              </div>
            </div>
            <p className="mt-6 text-center text-[11px] text-[#567888]">{t.home.footerNote}</p>
            {isMockMode() && (
              <p className="mt-2 text-center text-[10px] font-medium text-[#00C2CB]/60">{t.home.mockBadge}</p>
            )}
          </footer>
        </div>
      </main>
    </div>
  );
}
