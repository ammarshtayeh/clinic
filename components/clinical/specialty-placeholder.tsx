"use client";

import { getSpecialty, type SpecialtyCode } from "@/lib/specialties/registry";
import { Sparkles, Eye, Ear, Scan, Construction } from "lucide-react";

const ICONS = {
  cosmetic: Sparkles,
  ophthalmology: Eye,
  ent: Ear,
  dermatology: Scan,
} as const;

export function SpecialtyChartPlaceholder({ specialty }: { specialty: SpecialtyCode }) {
  const spec = getSpecialty(specialty);
  const Icon = ICONS[specialty as keyof typeof ICONS] ?? Construction;

  const features: Record<string, string[]> = {
    cosmetic: ["خطط علاجية متعددة الجلسات", "تتبع البوتوكس والفيلر", "صور قبل/بعد", "جدولة المراجعات"],
    ophthalmology: ["حدة البصر لكل عين", "ضغط العين IOP", "فحص قاع العين", "وصفات نظارات وعدسات"],
    ent: ["فحص الأذن والأنف والحنجرة", "اختبارات السمع", "منظار الحنجرة", "متابعة الالتهابات"],
    dermatology: ["خريطة آفات الجسم", "متابعة الشامات", "سجل الخزعات", "جلسات الليزر والعلاج"],
  };

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
      <div className="mx-auto max-w-lg text-center">
        <div
          className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl text-white shadow-lg"
          style={{ background: `linear-gradient(135deg, ${spec.theme.accentLight}, ${spec.theme.accentDark})` }}
        >
          <Icon size={28} />
        </div>
        <h2 className="text-2xl font-black text-slate-900">{spec.chartLabel}</h2>
        <p className="mt-2 text-sm text-slate-500">{spec.chartDescription}</p>

        <div className="mt-8 grid gap-3 text-right sm:grid-cols-2">
          {(features[specialty] ?? []).map((f) => (
            <div key={f} className="rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700">
              <span className="ml-2 inline-block h-2 w-2 rounded-full" style={{ background: spec.theme.accent }} />
              {f}
            </div>
          ))}
        </div>

        <div
          className="mt-8 inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold"
          style={{ background: spec.theme.badgeBg, color: spec.theme.badgeText }}
        >
          <Construction size={14} />
          الوحدة السريرية قيد التفعيل — الهيكل جاهز والبيانات المشتركة تعمل
        </div>
      </div>
    </div>
  );
}
