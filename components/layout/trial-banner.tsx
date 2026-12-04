"use client";

import Link from "next/link";
import { useClinic } from "@/lib/hooks/use-clinic";
import { daysLeftInTrial, isTrialing } from "@/lib/subscriptions/service";
import { useLocale } from "@/lib/i18n/locale";

export function TrialBanner() {
  const { clinic } = useClinic();
  const { t } = useLocale();
  if (!isTrialing(clinic)) return null;
  const days = daysLeftInTrial(clinic);
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-900/40 dark:bg-amber-950/40 dark:text-amber-100">
      <p className="font-semibold">
        {t.onboarding.trialBanner}{" "}
        <span dir="ltr">{clinic?.trial_ends_at?.slice(0, 10)}</span>
        {days != null ? ` (${days}d)` : ""}
      </p>
      <Link href="/settings" className="rounded-xl bg-amber-600 px-3 py-1.5 text-xs font-bold text-white">
        {t.onboarding.upgrade}
      </Link>
    </div>
  );
}
