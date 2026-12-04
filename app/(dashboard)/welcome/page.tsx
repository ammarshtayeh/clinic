"use client";

import Link from "next/link";
import { useClinic } from "@/lib/hooks/use-clinic";
import { useLocale } from "@/lib/i18n/locale";
import {
  getSpecialty,
  specialtyPrimaryHref,
  specialtyPrimaryLabel,
  specialtyWelcomeBlurb,
} from "@/lib/specialties/registry";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, LayoutDashboard, Sparkles } from "lucide-react";

export default function SpecialtyWelcomePage() {
  const { clinic, profile, loading } = useClinic();
  const { t, locale } = useLocale();
  const spec = getSpecialty(clinic?.specialty);
  const primaryHref = specialtyPrimaryHref(clinic?.specialty);
  const primaryLabel = specialtyPrimaryLabel(clinic?.specialty, locale);
  const blurb = specialtyWelcomeBlurb(clinic?.specialty, locale);
  const Arrow = locale === "ar" ? ArrowLeft : ArrowRight;

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-slate-400">{t.loading}</div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-950">
      <div
        className="absolute inset-0 opacity-90"
        style={{
          background: `radial-gradient(ellipse 80% 60% at 100% 0%, ${spec.theme.accent}33, transparent), linear-gradient(160deg, ${spec.theme.sidebarFrom}, ${spec.theme.sidebarTo})`,
        }}
      />
      <div className="relative z-10 grid gap-8 p-8 md:grid-cols-[1.2fr_0.8fr] md:p-12">
        <div className="text-white">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-bold backdrop-blur">
            <Sparkles size={14} />
            {locale === "ar" ? spec.label_ar : spec.label_en}
          </div>
          <h1 className="text-3xl font-black leading-tight md:text-5xl">
            {t.welcome.title}
            {profile?.full_name ? `، ${profile.full_name.split(" ")[0]}` : ""}
          </h1>
          <p className="mt-3 max-w-xl text-base text-white/75 md:text-lg">{t.welcome.subtitle}</p>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/65">{blurb}</p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={primaryHref}>
              <Button
                size="lg"
                className="!text-slate-950 shadow-lg"
                style={{ background: "#fff" }}
              >
                {primaryLabel}
                <Arrow size={16} className="ms-1 inline" />
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button size="lg" variant="ghost" className="!border-white/20 !bg-white/10 !text-white hover:!bg-white/15">
                <LayoutDashboard size={16} className="me-1 inline" />
                {t.welcome.goDashboard}
              </Button>
            </Link>
          </div>
        </div>

        <div className="rounded-3xl border border-white/15 bg-white/10 p-6 backdrop-blur">
          <p className="mb-4 text-xs font-black uppercase tracking-widest text-white/50">{t.welcome.secondary}</p>
          <div className="space-y-2">
            {[
              { href: "/patients", label: t.nav.patients },
              { href: "/appointments", label: t.nav.appointments },
              { href: "/consent-forms", label: t.nav.consentForms },
              { href: "/consultation", label: t.nav.consultation },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center justify-between rounded-2xl bg-white/10 px-4 py-3 text-sm font-bold text-white transition hover:bg-white/20"
              >
                <span>{item.label}</span>
                <Arrow size={14} className="opacity-70" />
              </Link>
            ))}
          </div>
          <div
            className="mt-6 rounded-2xl px-4 py-3 text-center text-xs font-black text-white"
            style={{ background: spec.theme.accent }}
          >
            {spec.chartLabel}
          </div>
        </div>
      </div>
    </div>
  );
}
