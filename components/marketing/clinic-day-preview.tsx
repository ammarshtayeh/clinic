"use client";

import type { ReactNode } from "react";
import { useLocale } from "@/lib/i18n/locale";

function Frame({
  title,
  children,
  className = "",
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[#0a1520] to-[#060d14] shadow-cinema transition hover:-translate-y-1 hover:border-[#00C2CB]/35 ${className}`}>
      <div className="flex items-center gap-2 border-b border-white/[0.07] bg-white/[0.02] px-4 py-2.5">
        <span className="h-2 w-2 rounded-full bg-[#00C2CB] shadow-[0_0_8px_#00C2CB]" />
        <span className="font-display text-[11px] font-semibold tracking-wide text-slate-300">{title}</span>
      </div>
      <div className="p-4">{children}</div>
    </div>
  );
}

export function ClinicDayPreview() {
  const { t, locale } = useLocale();

  const slots = locale === "ar"
    ? [
        { time: "09:00", name: "سارة م.", status: "داخل", tone: "bg-[#00C2CB]/20 text-[#7ef0f6]" },
        { time: "09:30", name: "أحمد خ.", status: "انتظار", tone: "bg-amber-500/15 text-amber-200" },
        { time: "10:15", name: "ليان ع.", status: "مؤكد", tone: "bg-white/10 text-slate-300" },
        { time: "11:00", name: "نور ح.", status: "متابعة", tone: "bg-white/10 text-slate-300" },
      ]
    : [
        { time: "09:00", name: "Sara M.", status: "In chair", tone: "bg-[#00C2CB]/20 text-[#7ef0f6]" },
        { time: "09:30", name: "Ahmad K.", status: "Waiting", tone: "bg-amber-500/15 text-amber-200" },
        { time: "10:15", name: "Layan A.", status: "Confirmed", tone: "bg-white/10 text-slate-300" },
        { time: "11:00", name: "Nour H.", status: "Follow-up", tone: "bg-white/10 text-slate-300" },
      ];

  return (
    <section className="mb-20">
      <div className="mb-10 text-center">
        <h2 className="font-display text-2xl font-bold tracking-tight text-white md:text-3xl">{t.home.dayTitle}</h2>
        <p className="mt-2 text-sm text-slate-300">{t.home.daySub}</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Frame title={t.home.daySchedule}>
          <p className="mb-3 text-[11px] text-slate-400">{t.home.dayScheduleDesc}</p>
          <div className="space-y-2">
            {slots.map((s) => (
              <div key={s.time} className="flex items-center gap-3 rounded-xl bg-white/[0.03] px-3 py-2.5">
                <span className="w-12 shrink-0 font-mono text-xs text-[#5ec8d1]" dir="ltr">{s.time}</span>
                <span className="min-w-0 flex-1 truncate text-sm font-medium text-white">{s.name}</span>
                <span className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${s.tone}`}>{s.status}</span>
              </div>
            ))}
          </div>
        </Frame>

        <Frame title={t.home.dayChart}>
          <p className="mb-3 text-[11px] text-slate-400">{t.home.dayChartDesc}</p>
          <div className="rounded-xl border border-white/10 bg-[#050b12] p-3">
            <div className="mb-2 flex justify-center gap-1">
              {Array.from({ length: 8 }).map((_, i) => (
                <span
                  key={`u${i}`}
                  className="h-7 w-5 rounded-sm border border-[#00C2CB]/35 bg-gradient-to-b from-[#0c2a32] to-[#071820]"
                  style={{ opacity: i === 3 || i === 5 ? 1 : 0.55, boxShadow: i === 3 ? "0 0 0 1px #00C2CB" : undefined }}
                />
              ))}
            </div>
            <div className="mx-auto mb-2 h-px w-[80%] bg-white/10" />
            <div className="flex justify-center gap-1">
              {Array.from({ length: 8 }).map((_, i) => (
                <span
                  key={`l${i}`}
                  className="h-7 w-5 rounded-sm border border-white/15 bg-gradient-to-b from-[#0c1820] to-[#050b12]"
                  style={{ opacity: i === 2 ? 1 : 0.5, borderColor: i === 2 ? "#db2777" : undefined }}
                />
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between text-[10px] text-slate-500">
              <span>{locale === "ar" ? "سن 16 · حشوة" : "Tooth 16 · Filling"}</span>
              <span className="text-[#00C2CB]">{locale === "ar" ? "محدد" : "Selected"}</span>
            </div>
          </div>
        </Frame>

        <Frame title={t.home.dayBilling}>
          <p className="mb-3 text-[11px] text-slate-400">{t.home.dayBillingDesc}</p>
          <div className="space-y-3 rounded-xl border border-white/10 bg-[#050b12] p-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-300">{locale === "ar" ? "موافقة علاج" : "Consent"}</span>
              <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                {locale === "ar" ? "موقّعة" : "Signed"}
              </span>
            </div>
            <div className="h-px bg-white/10" />
            <div className="space-y-2 text-xs text-slate-400">
              <div className="flex justify-between">
                <span>{locale === "ar" ? "جلسة فحص" : "Consult"}</span>
                <span dir="ltr">150</span>
              </div>
              <div className="flex justify-between">
                <span>{locale === "ar" ? "إجراء سريري" : "Procedure"}</span>
                <span dir="ltr">420</span>
              </div>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-[#00C2CB]/10 px-3 py-2 text-sm font-bold text-[#7ef0f6]">
              <span>{locale === "ar" ? "الإجمالي" : "Total"}</span>
              <span dir="ltr">570</span>
            </div>
          </div>
        </Frame>
      </div>
    </section>
  );
}
