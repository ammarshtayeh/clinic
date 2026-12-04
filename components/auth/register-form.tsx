"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { BRAND } from "@/lib/brand";
import { NexclinLogo } from "@/components/brand/nexclin-logo";
import { toast } from "@/lib/toast-store";
import { useLocale } from "@/lib/i18n/locale";

export function RegisterForm() {
  const [form, setForm] = useState({ fullName: "", clinicName: "", phone: "", email: "", password: "", confirmPassword: "" });
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();
  const { t } = useLocale();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) { toast.error(t.auth.passwordMismatch); return; }
    if (form.password.length < 6) { toast.error(t.auth.passwordMin); return; }
    setLoading(true);

    const { error } = await supabase.auth.signUp({
      email: form.email, password: form.password,
      options: { data: { full_name: form.fullName, clinic_name: form.clinicName, phone: form.phone } },
    });

    if (error) { toast.error(error.message); setLoading(false); return; }
    await fetch("/api/clinic/seed", { method: "POST" });
    toast.success(t.auth.clinicCreated);
    router.push("/dashboard");
  };

  return (
    <div className="auth-bg flex min-h-screen items-center justify-center p-6">
      <div className="page-enter w-full max-w-lg premium-card">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex justify-center">
            <NexclinLogo variant="compact" href={null} className="!h-14 !w-14" />
          </div>
          <h1 className="text-2xl font-black tracking-[0.06em]">{BRAND.name}</h1>
          <p className="text-sm text-slate-500">{t.auth.registerSub}</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label={t.auth.yourName} value={form.fullName} onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))} required />
          <Input label={t.admin.clinicName} value={form.clinicName} onChange={(e) => setForm((f) => ({ ...f, clinicName: e.target.value }))} required />
          <Input label={t.admin.phone} value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} dir="ltr" />
          <Input label={t.auth.email} type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} required dir="ltr" />
          <Input label={t.auth.password} type="password" value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} required dir="ltr" />
          <Input label={t.auth.confirmPassword} type="password" value={form.confirmPassword} onChange={(e) => setForm((f) => ({ ...f, confirmPassword: e.target.value }))} required dir="ltr" />
          <Button type="submit" loading={loading} className="w-full" size="lg">{t.auth.createAccount}</Button>
          <p className="text-center text-sm text-slate-500">{t.auth.haveAccount} <Link href="/login" className="font-bold text-cyan-600">{t.auth.signIn}</Link></p>
        </form>
      </div>
    </div>
  );
}