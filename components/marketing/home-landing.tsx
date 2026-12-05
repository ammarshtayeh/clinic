"use client";

import Link from "next/link";
import {
  Stethoscope, ArrowLeft, ArrowRight,
  Smile, Eye, Ear, Flower2, FileText, BarChart3, ShieldCheck, Zap, Clock, Users, CalendarCheck,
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

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#03070c] text-white" dir={dir}>
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_85%_50%_at_50%_-8%,rgba(0,194,203,0.22),transparent_55%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_40%_at_80%_70%,rgba(8,46,71,0.55),transparent)]" />
        <div className="absolute -start-32 top-40 h-[32rem] w-[32rem] rounded-full bg-[#00C2CB]/12 blur-[120px]" />
        <div className="absolute -end-24 bottom-0 h-[28rem] w-[28rem] rounded-full bg-[#082E47]/70 blur-[100px]" />
        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(168,221,227,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(168,221,227,0.5) 1px, transparent 1px)",
            backgroundSize: "72px 72px",
          }}
        />
      </div>

      <header className="relative z-10 flex flex-wrap items-center justify-between gap-4 px-6 py-5 md:px-12">
        <NexclinLogo variant="wordmark" priority className="!h-10 !w-[9.5rem] rounded-lg" />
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
        <section className="page-enter-stagger mx-auto flex min-h-[calc(100vh-5.5rem)] max-w-5xl flex-col items-center justify-center px-6 pb-16 pt-4 text-center md:pb-20">
          <div>
            <NexclinLogo variant="full" href={null} priority className="mx-auto drop-shadow-[0_0_48px_rgba(0,194,203,0.25)]" />
          </div>

          <h1 className="font-display mt-8 max-w-2xl text-2xl font-semibold leading-relaxed tracking-tight text-white md:text-3xl">
            {t.home.heroLine1}{" "}
            <span className="bg-gradient-to-l from-[#7ef0f6] via-[#00C2CB] to-[#a8dde3] bg-clip-text text-transparent">
              {t.home.heroLine2}
            </span>
          </h1>

          <p className="mt-4 max-w-xl text-base text-slate-300 md:text-lg">
            {t.home.heroSub}
          </p>

          <div className="mt-10 flex flex-col items-center gap-4">
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-l from-[#00C2CB] to-[#0891a8] px-8 py-3.5 text-sm font-bold text-[#031016] shadow-[0_12px_40px_-12px_rgba(0,194,203,0.55)] transition hover:brightness-110"
              >
                {t.home.enterClinic}
                <Arrow size={16} />
              </Link>
              <Link
                href="/lab/login"
                className="inline-flex items-center gap-2 rounded-2xl border border-teal-400/40 bg-teal-950/60 px-8 py-3.5 text-sm font-bold text-teal-100 transition hover:border-teal-300 hover:bg-teal-900/70"
              >
                {locale === "ar" ? "دخول المختبر" : "Enter lab"}
                <Arrow size={16} />
              </Link>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
              <Link
                href="/lab"
                className="text-xs font-medium text-slate-500 underline-offset-4 transition hover:text-teal-300 hover:underline"
              >
                {locale === "ar" ? "نظام المختبرات والمراكز الطبية" : "Labs & medical centers product"}
              </Link>
              <Link
                href="/admin/login"
                className="text-xs font-medium text-slate-500 underline-offset-4 transition hover:text-amber-400/90 hover:underline"
              >
                {t.home.platformLink}
              </Link>
            </div>
          </div>
        </section>

        <div className="page-enter-stagger mx-auto max-w-6xl px-6 pb-20">
          <ClinicDayPreview />

          <section className="mb-20">
            <div className="mb-8 text-center">
              <h2 className="font-display text-2xl font-bold tracking-tight text-white md:text-3xl">{t.home.specialtiesTitle}</h2>
              <p className="mt-2 text-sm text-slate-300">{t.home.specialtiesSub}</p>
            </div>
            <div className="flex flex-col divide-y divide-white/[0.06] border-y border-white/[0.08] sm:flex-row sm:divide-x sm:divide-y-0 sm:divide-white/[0.06]">
              {specialties.map(({ icon: Icon, title, desc, color }) => (
                <div
                  key={title}
                  className="group flex-1 px-5 py-6 transition duration-300 hover:bg-[#00C2CB]/[0.04] sm:text-center"
                >
                  <div
                    className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl text-white sm:mx-auto"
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
            <div className="mb-10 text-center">
              <h2 className="font-display text-2xl font-bold tracking-tight text-white md:text-3xl">{t.home.featuresTitle}</h2>
              <p className="mt-2 text-sm text-slate-300">{t.home.featuresSub}</p>
            </div>
            <div className="grid gap-px overflow-hidden bg-white/[0.06] sm:grid-cols-2 lg:grid-cols-3">
              {features.map(({ icon: Icon, title, desc }) => (
                <div key={title} className="bg-[#03070c] p-6 transition hover:bg-[#071018]">
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-[#00C2CB]/12 text-[#7ef0f6]">
                    <Icon size={20} />
                  </div>
                  <h3 className="font-display font-semibold text-white">{title}</h3>
                  <p className="mt-1 text-sm text-slate-300">{desc}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="grid gap-8 border-t border-white/[0.08] py-10 sm:grid-cols-3">
            {[
              { icon: ShieldCheck, title: t.home.secure, desc: t.home.secureDesc },
              { icon: Zap, title: t.home.fast, desc: t.home.fastDesc },
              { icon: Clock, title: t.home.savesTime, desc: t.home.savesTimeDesc },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#00C2CB]/12 text-[#00C2CB]">
                  <Icon size={18} />
                </span>
                <div>
                  <p className="font-display font-semibold text-white">{title}</p>
                  <p className="text-xs leading-relaxed text-slate-300">{desc}</p>
                </div>
              </div>
            ))}
          </section>

          <footer className="mt-8 border-t border-white/[0.08] pt-10 text-center">
            <NexclinLogo variant="wordmark" href={null} className="mx-auto !h-9 !w-[8.5rem] opacity-95" />
            <p className="mt-4 text-xs text-slate-400">
              © {new Date().getFullYear()} {BRAND.name} · {BRAND.domain} · {t.home.footerNote}
            </p>
            {isMockMode() && (
              <p className="mt-2 text-[10px] font-medium text-[#00C2CB]/70">{t.home.mockBadge}</p>
            )}
          </footer>
        </div>
      </main>
    </div>
  );
}
