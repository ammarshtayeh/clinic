"use client";

import Link from "next/link";
import {
  Stethoscope, Shield, ArrowLeft, ArrowRight, Sparkles, Users, CalendarCheck,
  Smile, Eye, Ear, Flower2, FileText, BarChart3, ShieldCheck, Zap, Clock,
} from "lucide-react";
import { BRAND } from "@/lib/brand";
import { isMockMode } from "@/lib/mock/config";
import { useLocale } from "@/lib/i18n/locale";
import { LocaleThemeControls } from "@/components/layout/locale-theme-controls";

export function HomeLanding() {
  const { t, locale, dir } = useLocale();
  const Arrow = locale === "ar" ? ArrowLeft : ArrowRight;

  const specialties = [
    { icon: Smile, title: t.home.dental, desc: t.home.dentalDesc, color: "#0891b2" },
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
    <div className="relative min-h-screen overflow-hidden bg-[#050b14]" dir={dir}>
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(6,182,212,0.22),transparent)]" />
        <div className="absolute -start-24 top-24 h-[28rem] w-[28rem] rounded-full bg-cyan-500/10 blur-3xl animate-pulse" />
        <div className="absolute -end-20 bottom-10 h-[24rem] w-[24rem] rounded-full bg-teal-500/10 blur-3xl" />
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(148,163,184,0.35) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.35) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
      </div>

      <header className="relative z-10 flex flex-wrap items-center justify-between gap-4 px-6 py-6 md:px-12">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-cyan-700 text-xl font-black text-white shadow-lg shadow-cyan-500/30">
            {BRAND.mark}
          </div>
          <div>
            <p className="text-xl font-black tracking-tight text-white">{BRAND.name}</p>
            <p className="text-xs text-slate-500">{locale === "ar" ? BRAND.tagline : BRAND.taglineEn}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {isMockMode() && (
            <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-bold text-amber-300">
              {t.home.mockBadge}
            </span>
          )}
          <LocaleThemeControls compact />
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-6 pb-20 pt-8 md:pt-14">
        <section className="mb-16 text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-semibold text-cyan-300 backdrop-blur">
            <Sparkles size={14} />
            {locale === "ar" ? BRAND.tagline : BRAND.taglineEn}
          </div>
          <h1 className="mx-auto max-w-3xl text-4xl font-black leading-[1.1] tracking-tight text-white md:text-6xl">
            <span className="block">{t.home.heroLine1}</span>
            <span className="mt-1 block bg-gradient-to-l from-cyan-300 via-teal-300 to-cyan-100 bg-clip-text text-transparent">
              {t.home.heroLine2}
            </span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base text-slate-400 md:text-lg">{t.home.heroSub}</p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-l from-cyan-400 to-cyan-600 px-6 py-3 text-sm font-black text-slate-950 shadow-lg shadow-cyan-500/25 transition hover:brightness-110"
            >
              {t.home.enterClinic}
              <Arrow size={16} />
            </Link>
            <Link
              href="/admin/login"
              className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-6 py-3 text-sm font-bold text-white backdrop-blur transition hover:border-amber-400/40 hover:bg-amber-500/10"
            >
              {t.home.enterAdmin}
            </Link>
          </div>
        </section>

        <section className="mb-20">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-black text-white md:text-3xl">{t.home.specialtiesTitle}</h2>
            <p className="mt-2 text-sm text-slate-400">{t.home.specialtiesSub}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {specialties.map(({ icon: Icon, title, desc, color }, i) => (
              <div
                key={title}
                className="group rounded-3xl border border-white/[0.07] bg-white/[0.03] p-5 transition duration-300 hover:-translate-y-1 hover:border-white/20 hover:bg-white/[0.06]"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <div
                  className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-lg transition group-hover:scale-110"
                  style={{ background: color }}
                >
                  <Icon size={22} />
                </div>
                <h3 className="font-black text-white">{title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-16 grid gap-6 md:grid-cols-2">
          <Link
            href="/login"
            className="group relative overflow-hidden rounded-[1.75rem] border border-cyan-500/25 bg-gradient-to-br from-slate-900 to-slate-950 p-8 transition hover:border-cyan-400/50 hover:shadow-2xl hover:shadow-cyan-500/10"
          >
            <div className="absolute -start-10 -top-10 h-40 w-40 rounded-full bg-cyan-500/15 blur-3xl transition group-hover:bg-cyan-500/25" />
            <div className="relative">
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-cyan-700 text-white shadow-lg">
                <Stethoscope size={26} />
              </div>
              <h2 className="text-2xl font-black text-white">
                {locale === "ar" ? BRAND.clinicPortal.title : BRAND.clinicPortal.titleEn}
              </h2>
              <p className="mt-2 text-sm text-slate-400">
                {locale === "ar" ? BRAND.clinicPortal.subtitle : BRAND.clinicPortal.subtitleEn}
              </p>
              <span className="mt-8 inline-flex items-center gap-2 text-sm font-bold text-cyan-400">
                {t.home.bookCta}
                <Arrow size={16} className="transition group-hover:translate-x-0 group-hover:rtl:-translate-x-1" />
              </span>
            </div>
          </Link>

          <Link
            href="/admin/login"
            className="group relative overflow-hidden rounded-[1.75rem] border border-amber-500/20 bg-gradient-to-br from-slate-900 to-[#16110a] p-8 transition hover:border-amber-400/40 hover:shadow-2xl hover:shadow-amber-500/10"
          >
            <div className="absolute -end-10 -top-10 h-40 w-40 rounded-full bg-amber-500/10 blur-3xl transition group-hover:bg-amber-500/20" />
            <div className="relative">
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 text-slate-900 shadow-lg">
                <Shield size={26} />
              </div>
              <h2 className="text-2xl font-black text-white">
                {locale === "ar" ? BRAND.adminPortal.title : BRAND.adminPortal.titleEn}
              </h2>
              <p className="mt-2 text-sm text-slate-400">
                {locale === "ar" ? BRAND.adminPortal.subtitle : BRAND.adminPortal.subtitleEn}
              </p>
              <span className="mt-8 inline-flex items-center gap-2 text-sm font-bold text-amber-400">
                {t.home.adminCta}
                <Arrow size={16} />
              </span>
            </div>
          </Link>
        </section>

        <section className="mb-16">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-black text-white md:text-3xl">{t.home.featuresTitle}</h2>
            <p className="mt-2 text-sm text-slate-400">{t.home.featuresSub}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="rounded-3xl border border-white/[0.06] bg-white/[0.02] p-6 transition hover:border-cyan-400/25 hover:bg-white/[0.04]"
              >
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-500/10 text-cyan-400">
                  <Icon size={22} />
                </div>
                <h3 className="font-bold text-white">{title}</h3>
                <p className="mt-1 text-sm text-slate-400">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-4 rounded-[1.75rem] border border-white/[0.06] bg-white/[0.02] p-8 sm:grid-cols-3">
          {[
            { icon: ShieldCheck, title: t.home.secure, desc: t.home.secureDesc },
            { icon: Zap, title: t.home.fast, desc: t.home.fastDesc },
            { icon: Clock, title: t.home.savesTime, desc: t.home.savesTimeDesc },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-500/10 text-teal-300">
                <Icon size={20} />
              </span>
              <div>
                <p className="font-bold text-white">{title}</p>
                <p className="text-xs text-slate-400">{desc}</p>
              </div>
            </div>
          ))}
        </section>

        <p className="mt-12 text-center text-xs text-slate-600">
          © {new Date().getFullYear()} {BRAND.name} · {t.home.footerNote}
        </p>
      </main>
    </div>
  );
}
