"use client";

import { useClinic } from "@/lib/hooks/use-clinic";
import { BRAND } from "@/lib/brand";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { useLocale } from "@/lib/i18n/locale";

export function ClinicBlocked() {
  const supabase = createClient();
  const router = useRouter();
  const { t } = useLocale();

  const logout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  const description = t.blocked.description.replace("{brand}", BRAND.name);

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-900 p-6">
      <div className="max-w-md text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-rose-500/20 text-4xl">⛔</div>
        <h1 className="text-2xl font-black text-white">{t.blocked.title}</h1>
        <p className="mt-3 text-slate-400">{description}</p>
        <p className="mt-2 text-sm text-cyan-400">{BRAND.domain}</p>
        <Button onClick={logout} variant="ghost" className="mt-8 !text-white !border-white/20">{t.logout}</Button>
      </div>
    </div>
  );
}