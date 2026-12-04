"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "@/lib/toast-store";
import { useLocale } from "@/lib/i18n/locale";

export function ResetPasswordForm() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();
  const { t } = useLocale();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) { toast.error(t.auth.passwordMismatch); return; }
    if (password.length < 6) { toast.error(t.auth.passwordMin); return; }
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) { toast.error(error.message); return; }
    toast.success(t.auth.passwordChanged);
    router.push("/dashboard");
  };

  return (
    <div className="auth-bg flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-md premium-card">
        <h2 className="text-xl font-black text-slate-900">{t.auth.resetPasswordTitle}</h2>
        <p className="mt-2 text-sm text-slate-500">{t.auth.resetPasswordSub}</p>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <Input label={t.auth.newPassword} type="password" value={password} onChange={(e) => setPassword(e.target.value)} required dir="ltr" />
          <Input label={t.auth.confirmPassword} type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required dir="ltr" />
          <Button type="submit" loading={loading} className="w-full">{t.auth.savePassword}</Button>
        </form>
      </div>
    </div>
  );
}