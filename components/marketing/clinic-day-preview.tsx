"use client";

import type { ReactNode } from "react";
import { CalendarDays, Receipt, Smile } from "lucide-react";
import { useLocale } from "@/lib/i18n/locale";

function Frame({
  title,
  icon,
  children,
  className = "",
}: {
  title: string;
  icon: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`group overflow-hidden rounded-2xl border border-white/12 bg-gradient-to-b from-[#0d1a24] to-[#070e14] shadow-[0_20px_48px_-28px_rgba(0,194,203,0.45)] transition duration-300 hover:-translate-y-1 hover:border-[#00C2CB]/40 ${className}`}
    >
      <div className="flex items-center gap-2.5 border-b border-white/[0.08] bg-white/[0.03] px-4 py-3">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#00C2CB]/15 text-[#7ef0f6]">
          {icon}
        </span>
        <span className="font-display text-xs font-bold tracking-wide text-white">{title}</span>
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
        { time: "09:30", name: "أحمد خ.", status: "انتظار", tone: "bg-amber-500/20 text-amber-100" },
        { time: "10:15", name: "ليان ع.", status: "مؤكد", tone: "bg-white/10 text-slate-200" },
        { time: "11:00", name: "نور ح.", status: "متابعة", tone: "bg-white/10 text-slate-200" },
      ]
    : [
        { time: "09:00", name: "Sara M.", status: "In chair", tone: "bg-[#00C2CB]/20 text-[#7ef0f6]" },
        { time: "09:30", name: "Ahmad K.", status: "Waiting", tone: "bg-amber-500/20 text-amber-100" },
        { time: "10:15", name: "Layan A.", status: "Confirmed", tone: "bg-white/10 text-slate-200" },
        { time: "11:00", name: "Nour H.", status: "Follow-up", tone: "bg-white/10 text-slate-200" },
      ];

  return (
    <section className="mb-20">
      <div className="mb-8 text-center">
        <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#5ec8d1]">
          {locale === "ar" ? "تجربة العمل" : "Workflow"}
        </p>
        <h2 className="font-display text-2xl font-bold tracking-tight text-white md:text-3xl">{t.home.dayTitle}</h2>
        <p className="mx-auto mt-2 max-w-lg text-sm font-medium text-[#9ec4cf]">{t.home.daySub}</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Frame title={t.home.daySchedule} icon={<CalendarDays size={14} />}>
          <p className="mb-3 text-[11px] font-semibold text-slate-400">{t.home.dayScheduleDesc}</p>
          <div className="space-y-2">
            {slots.map((s) => (
              <div
                key={s.time}
                className="flex items-center gap-3 rounded-xl border border-white/[0.05] bg-white/[0.035] px-3 py-2.5"
              >
                <span className="w-12 shrink-0 font-mono text-xs font-semibold text-[#7ef0f6]" dir="ltr">{s.time}</span>
                <span className="min-w-0 flex-1 truncate text-sm font-semibold text-white">{s.name}</span>
                <span className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${s.tone}`}>{s.status}</span>
              </div>
            ))}
          </div>
        </Frame>

        <Frame title={t.home.dayChart} icon={<Smile size={14} />}>
          <p className="mb-3 text-[11px] font-semibold text-slate-400">{t.home.dayChartDesc}</p>
          <div className="rounded-xl border border-white/10 bg-[#050b12] p-4">
            <div className="mb-2 flex justify-center gap-1.5">
              {Array.from({ length: 8 }).map((_, i) => (
                <span
                  key={`u${i}`}
                  className="h-8 w-5 rounded-md border border-[#00C2CB]/35 bg-gradient-to-b from-[#123640] to-[#071820]"
                  style={{
                    opacity: i === 3 || i === 5 ? 1 : 0.55,
                    boxShadow: i === 3 ? "0 0 0 1.5px #00C2CB, 0 0 12px rgba(0,194,203,0.35)" : undefined,
                  }}
                />
              ))}
            </div>
            <div className="mx-auto mb-2 h-px w-[78%] bg-white/10" />
            <div className="flex justify-center gap-1.5">
              {Array.from({ length: 8 }).map((_, i) => (
                <span
                  key={`l${i}`}
                  className="h-8 w-5 rounded-md border border-white/15 bg-gradient-to-b from-[#0c1820] to-[#050b12]"
                  style={{
                    opacity: i === 2 ? 1 : 0.5,
                    borderColor: i === 2 ? "#db2777" : undefined,
                    boxShadow: i === 2 ? "0 0 0 1.5px #db2777" : undefined,
                  }}
                />
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between text-[11px] font-semibold text-slate-400">
              <span>{locale === "ar" ? "سن 16 · حشوة" : "Tooth 16 · Filling"}</span>
              <span className="text-[#00C2CB]">{locale === "ar" ? "محدد" : "Selected"}</span>
            </div>
          </div>
        </Frame>

        <Frame title={t.home.dayBilling} icon={<Receipt size={14} />}>
          <p className="mb-3 text-[11px] font-semibold text-slate-400">{t.home.dayBillingDesc}</p>
          <div className="space-y-3 rounded-xl border border-white/10 bg-[#050b12] p-4">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-slate-200">{locale === "ar" ? "موافقة علاج" : "Consent"}</span>
              <span className="rounded-md bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-200">
                {locale === "ar" ? "موقّعة" : "Signed"}
              </span>
            </div>
            <div className="h-px bg-white/10" />
            <div className="space-y-2 text-xs font-semibold text-slate-300">
              <div className="flex justify-between">
                <span>{locale === "ar" ? "جلسة فحص" : "Consult"}</span>
                <span dir="ltr">150</span>
              </div>
              <div className="flex justify-between">
                <span>{locale === "ar" ? "إجراء سريري" : "Procedure"}</span>
                <span dir="ltr">420</span>
              </div>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-[#00C2CB]/12 px-3 py-2.5 text-sm font-bold text-[#7ef0f6]">
              <span>{locale === "ar" ? "الإجمالي" : "Total"}</span>
              <span dir="ltr">570</span>
            </div>
          </div>
        </Frame>
      </div>
    </section>
  );
}
