"use client";

import { isUsingMockData } from "@/lib/supabase/client";
import { MOCK_ACCOUNTS } from "@/lib/brand";
import { useLocale } from "@/lib/i18n/locale";

export function MockBanner() {
  const { locale } = useLocale();
  const ar = locale === "ar";
  if (!isUsingMockData()) return null;

  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-300/70 bg-gradient-to-l from-amber-50 to-amber-100/80 px-4 py-3 text-sm dark:border-amber-500/30 dark:from-amber-950/50 dark:to-amber-900/30">
      <div>
        <span className="font-black text-amber-900 dark:text-amber-200">
          {ar ? "وضع تجريبي" : "Demo mode"}
        </span>
        <span className="ms-2 font-semibold text-amber-800 dark:text-amber-200/80">
          {ar
            ? "— البيانات محفوظة محلياً في المتصفح"
            : "— data is stored locally in this browser"}
        </span>
      </div>
      <div className="nx-caption !text-amber-700 dark:!text-amber-300/80" dir="ltr">
        owner: {MOCK_ACCOUNTS.owner.email} · doctor: {MOCK_ACCOUNTS.doctor.email} · admin: {MOCK_ACCOUNTS.admin.email}
      </div>
    </div>
  );
}
