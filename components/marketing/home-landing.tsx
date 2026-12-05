"use client";

import Link from "next/link";
import {
  Stethoscope, ArrowLeft, ArrowRight, Smile, Eye, Ear, Flower2,
  FileText, BarChart3, ShieldCheck, Zap, Clock, Users, CalendarCheck,
  FlaskConical, Pill, Building2,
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
      tone: "cyan" as const,
    },
    {
      href: "/lab/login",
      icon: FlaskConical,
      title: ar ? "بوابة المختبر" : "Lab portal",
      desc: ar ? "طلبات · عينات · نتائج · جودة" : "Orders · samples · results · QC",
      cta: ar ? "دخول المختبر" : "Enter lab",
      tone: "teal" as const,
    },
    {
      href: "/pharmacy/login",
      icon: Pill,
      title: ar ? "بوابة الصيدلية" : "Pharmacy portal",
      desc: ar ? "صرف · مخزون · نقطة بيع — معزول" : "Dispense · stock · POS — isolated",
      cta: ar ? "دخول الصيدلية" : "Enter pharmacy",
      tone: "emerald" as const,
    },
    {
      href: "/admin/login",
      icon: Building2,
      title: ar ? "إدارة المنصة" : "Platform admin",
      desc: ar ? "عيادات · اشتراكات · صيدليات" : "Clinics · subscriptions · pharmacies",
      cta: t.home.enterAdmin,
      tone: "amber" as const,
    },
  ];

  const toneClass = {
    cyan: "border-[#00C2CB]/35 hover:border-[#00C2CB]/70 hover:bg-[#00C2CB]/08",
    teal: "border-teal-400/35 hover:border-teal-300/70 hover:bg-teal-500/10",
    emerald: "border-emerald-400/35 hover:border-emerald-300/70 hover:bg-emerald-500/10",
    amber: "border-amber-400/30 hover:border-amber-300/60 hover:bg-amber-500/10",
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#03070c] text-white" dir={dir}>
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_45%_at_50%_-5%,rgba(0,194,203,0.18),transparent_55%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_45%_35%_at_85%_75%,rgba(8,46,71,0.5),transparent)]" />
      </div>

      <header className="relative z-10 mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-5 md:px-8">
        <NexclinLogo variant="wordmark" plate="none" priority className="!h-10 !w-[9.5rem] rounded-lg brightness-110" />
        <div className="flex items-center gap-3">
          <LocaleThemeControls compact />
          <Link
            href="/login"
            className="hidden rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-semibold text-white/90 transition hover:border-[#00C2CB]/40 hover:bg-[#00C2CB]/10 sm:inline-flex"
          >
            {t.home.enterClinic}
          </Link>
        </div>
      </header>

      <main className="relative z-10">
        {/* Hero — brand first, one job */}
        <section className="page-enter mx-auto flex min-h-[min(78vh,720px)] max-w-3xl flex-col items-center justify-center px-6 pb-12 pt-6 text-center">
          <NexclinLogo variant="full" href={null} plate="light" priority className="mx-auto" />
          <h1 className="font-display mt-8 text-3xl font-bold leading-tight tracking-tight text-white md:text-4xl">
            {BRAND.name}
          </h1>
          <p className="mt-3 max-w-lg text-base leading-relaxed text-slate-300 md:text-lg">
            {ar ? BRAND.tagline : BRAND.taglineEn}
          </p>
          <p className="mt-2 max-w-md text-sm text-slate-400">
            {ar ? BRAND.description : BRAND.descriptionEn}
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-2xl bg-[#00C2CB] px-7 py-3 text-sm font-bold text-[#031016] transition hover:brightness-110"
            >
              {t.home.enterClinic}
              <Arrow size={16} />
            </Link>
            <Link
              href="#portals"
              className="inline-flex items-center gap-2 rounded-2xl border border-white/15 px-7 py-3 text-sm font-bold text-white/90 transition hover:border-white/30 hover:bg-white/5"
            >
              {ar ? "كل البوابات" : "All portals"}
            </Link>
          </div>
        </section>

        {/* Portals — clear entry map */}
        <section id="portals" className="mx-auto max-w-6xl px-6 pb-16 md:px-8">
          <div className="mb-6 text-center">
            <h2 className="font-display text-xl font-bold text-white md:text-2xl">
              {ar ? "مداخل المنصة" : "Platform portals"}
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              {ar
                ? "كل منتج معزول: عيادة · مختبر · صيدلية · إدارة"
                : "Each product is isolated: clinic · lab · pharmacy · admin"}
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {portals.map((p) => {
              const Icon = p.icon;
              return (
                <Link
                  key={p.href}
                  href={p.href}
                  className={`group flex flex-col rounded-2xl border bg-white/[0.03] p-5 transition ${toneClass[p.tone]}`}
                >
                  <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 text-white">
                    <Icon size={18} />
                  </span>
                  <h3 className="font-display text-sm font-bold text-white">{p.title}</h3>
                  <p className="mt-1 flex-1 text-xs leading-relaxed text-slate-400">{p.desc}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#7ef0f6]">
                    {p.cta}
                    <Arrow size={12} className="transition group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        <div className="mx-auto max-w-6xl px-6 pb-16 md:px-8">
          <ClinicDayPreview />

          <section className="mb-16 mt-16">
            <div className="mb-8 text-center">
              <h2 className="font-display text-2xl font-bold tracking-tight text-white md:text-3xl">{t.home.specialtiesTitle}</h2>
              <p className="mt-2 text-sm text-slate-400">{t.home.specialtiesSub}</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {specialties.map(({ icon: Icon, title, desc, color }) => (
                <div key={title} className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5 text-center transition hover:border-white/15">
                  <div
                    className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl text-white"
                    style={{ background: color }}
                  >
                    <Icon size={18} />
                  </div>
                  <h3 className="font-display text-sm font-bold text-white">{title}</h3>
                  <p className="mt-1 text-[12px] leading-relaxed text-slate-400">{desc}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="mb-16">
            <div className="mb-8 text-center">
              <h2 className="font-display text-2xl font-bold tracking-tight text-white md:text-3xl">{t.home.featuresTitle}</h2>
              <p className="mt-2 text-sm text-slate-400">{t.home.featuresSub}</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {features.map(({ icon: Icon, title, desc }) => (
                <div key={title} className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5 transition hover:bg-white/[0.04]">
                  <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-[#00C2CB]/12 text-[#7ef0f6]">
                    <Icon size={18} />
                  </div>
                  <h3 className="font-display text-sm font-semibold text-white">{title}</h3>
                  <p className="mt-1 text-sm text-slate-400">{desc}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="mb-12 grid gap-6 border-t border-white/[0.08] pt-10 sm:grid-cols-3">
            {[
              { icon: ShieldCheck, title: t.home.secure, desc: t.home.secureDesc },
              { icon: Zap, title: t.home.fast, desc: t.home.fastDesc },
              { icon: Clock, title: t.home.savesTime, desc: t.home.savesTimeDesc },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#00C2CB]/12 text-[#00C2CB]">
                  <Icon size={16} />
                </span>
                <div>
                  <p className="font-display text-sm font-semibold text-white">{title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-400">{desc}</p>
                </div>
              </div>
            ))}
          </section>

          <footer className="border-t border-white/[0.08] pt-10 pb-6">
            <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:justify-between sm:text-start">
              <div>
                <NexclinLogo variant="wordmark" href={null} plate="none" className="mx-auto !h-8 !w-[7.5rem] opacity-95 sm:mx-0" />
                <p className="mt-2 text-xs text-slate-500">
                  © {new Date().getFullYear()} {BRAND.name} · {BRAND.domain}
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs text-slate-500">
                <Link href="/login" className="hover:text-[#7ef0f6]">{ar ? "عيادة" : "Clinic"}</Link>
                <Link href="/lab/login" className="hover:text-teal-300">{ar ? "مختبر" : "Lab"}</Link>
                <Link href="/pharmacy/login" className="hover:text-emerald-300">{ar ? "صيدلية" : "Pharmacy"}</Link>
                <Link href="/admin/login" className="hover:text-amber-300">{ar ? "إدارة" : "Admin"}</Link>
                <Link href="/register" className="hover:text-white/80">{ar ? "تسجيل عيادة" : "Register clinic"}</Link>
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
