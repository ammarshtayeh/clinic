"use client";

import { useEffect, useState, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import { useClinic } from "@/lib/hooks/use-clinic";
import { useLocale } from "@/lib/i18n/locale";
import { PageHeader, Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "@/lib/toast-store";
import { logAudit } from "@/lib/audit";
import { BRAND } from "@/lib/brand";
import { readClinicPrefs, writeClinicPrefs, type ClinicPrefs } from "@/lib/clinic-prefs";
import { getSpecialty } from "@/lib/specialties/registry";
import { Upload, Lock, Building2, Palette, Clock } from "lucide-react";
import Image from "next/image";
import { AuditLogPanel } from "@/components/srs/audit-log-panel";
import { SRS_FRONTEND_COMPLIANCE } from "@/lib/srs/compliance";

export default function SettingsPage() {
  const { clinic, membership, refresh } = useClinic();
  const { t, locale } = useLocale();
  const supabase = createClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);
  const [prefsLoading, setPrefsLoading] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", email: "", address: "", city: "" });
  const [pwForm, setPwForm] = useState({ current: "", newPw: "", confirm: "" });
  const [prefs, setPrefs] = useState<ClinicPrefs>(readClinicPrefs(""));
  const isOwner = membership?.role === "owner";
  const spec = getSpecialty(clinic?.specialty);

  useEffect(() => {
    if (clinic) {
      setForm({
        name: clinic.name ?? "", phone: clinic.phone ?? "",
        email: clinic.email ?? "", address: clinic.address ?? "", city: clinic.city ?? "",
      });
      const loaded = readClinicPrefs(clinic.id);
      if (!loaded.accent) loaded.accent = spec.theme.accent;
      setPrefs(loaded);
      if (loaded.accent) document.documentElement.style.setProperty("--clinic-accent", loaded.accent);
    }
  }, [clinic, spec.theme.accent]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clinic || !isOwner) return;
    setLoading(true);
    await supabase.from("clinics").update({
      name: form.name, phone: form.phone || null, email: form.email || null,
      address: form.address || null, city: form.city || null,
    }).eq("id", clinic.id);
    await logAudit(clinic.id, "update_clinic_settings", "clinic", clinic.id);
    toast.success(t.settings.saved);
    setLoading(false);
    refresh();
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !clinic) return;
    const ext = file.name.split(".").pop();
    const path = `${clinic.id}/logo.${ext}`;
    const { error } = await supabase.storage.from("clinic-logos").upload(path, file, { upsert: true });
    if (error) {
      // Mock / missing bucket: store as object URL for demo
      const url = URL.createObjectURL(file);
      await supabase.from("clinics").update({ logo_url: url }).eq("id", clinic.id);
      toast.success(t.settings.logoOk);
      refresh();
      return;
    }
    const { data: { publicUrl } } = supabase.storage.from("clinic-logos").getPublicUrl(path);
    await supabase.from("clinics").update({ logo_url: `${publicUrl}?t=${Date.now()}` }).eq("id", clinic.id);
    toast.success(t.settings.logoOk);
    refresh();
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pwForm.newPw !== pwForm.confirm) { toast.error(t.settings.pwMismatch); return; }
    setPwLoading(true);
    const { error } = await supabase.auth.updateUser({ password: pwForm.newPw });
    setPwLoading(false);
    if (error) { toast.error(error.message); return; }
    toast.success(t.settings.pwChanged);
    setPwForm({ current: "", newPw: "", confirm: "" });
  };

  const handlePrefsSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clinic) return;
    setPrefsLoading(true);
    const next = writeClinicPrefs(clinic.id, prefs);
    setPrefs(next);
    setPrefsLoading(false);
    toast.success(t.settings.saved);
  };

  return (
    <div>
      <PageHeader
        title={t.settings.title}
        description={`${t.settings.manageClinic} ${clinic?.name ?? BRAND.name}`}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        {isOwner && (
          <Card title={t.settings.clinicInfo} action={<Building2 size={20} className="text-slate-400" />}>
            <div className="mb-6 flex items-center gap-4">
              {clinic?.logo_url ? (
                <Image src={clinic.logo_url} alt="" width={64} height={64} className="h-16 w-16 rounded-2xl object-cover ring-2 ring-cyan-200" />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-cyan-600 text-2xl font-black text-white">
                  {BRAND.mark}
                </div>
              )}
              <div>
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
                <Button size="sm" variant="ghost" onClick={() => fileRef.current?.click()}>
                  <Upload size={14} className="inline" /> {t.settings.uploadLogo}
                </Button>
              </div>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <Input label={t.settings.clinicName} value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required />
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label={t.settings.phone} value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} dir="ltr" />
                <Input label={t.settings.email} type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} dir="ltr" />
              </div>
              <Input label={t.settings.address} value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} />
              <Input label={t.settings.city} value={form.city} onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))} />
              <Button type="submit" loading={loading}>{t.settings.saveChanges}</Button>
            </form>
          </Card>
        )}

        <Card title={t.settings.password} action={<Lock size={20} className="text-slate-400" />}>
          <form onSubmit={handlePasswordChange} className="space-y-4">
            <Input label={t.settings.newPassword} type="password" value={pwForm.newPw} onChange={(e) => setPwForm((f) => ({ ...f, newPw: e.target.value }))} required dir="ltr" />
            <Input label={t.settings.confirmPassword} type="password" value={pwForm.confirm} onChange={(e) => setPwForm((f) => ({ ...f, confirm: e.target.value }))} required dir="ltr" />
            <Button type="submit" loading={pwLoading}>{t.settings.changePassword}</Button>
          </form>
        </Card>

        {isOwner && (
          <Card title={t.settings.ops} className="lg:col-span-2" action={<Clock size={20} className="text-slate-400" />}>
            <form onSubmit={handlePrefsSave} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <label className="block text-sm">
                  <span className="mb-1 flex items-center gap-2 font-semibold text-slate-600 dark:text-slate-300">
                    <Palette size={14} /> {t.settings.accentColor}
                  </span>
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={prefs.accent || spec.theme.accent}
                      onChange={(e) => setPrefs((p) => ({ ...p, accent: e.target.value }))}
                      className="h-11 w-14 cursor-pointer rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700"
                    />
                    <Input
                      value={prefs.accent || spec.theme.accent}
                      onChange={(e) => setPrefs((p) => ({ ...p, accent: e.target.value }))}
                      dir="ltr"
                    />
                  </div>
                </label>
                <Input
                  label={t.settings.workingHours}
                  value={prefs.workingHours}
                  onChange={(e) => setPrefs((p) => ({ ...p, workingHours: e.target.value }))}
                />
                <Input
                  label={t.settings.rooms}
                  value={prefs.rooms}
                  onChange={(e) => setPrefs((p) => ({ ...p, rooms: e.target.value }))}
                />
                <Input
                  label={t.settings.currency}
                  value={prefs.currency}
                  onChange={(e) => setPrefs((p) => ({ ...p, currency: e.target.value }))}
                  dir="ltr"
                />
                <Input
                  label={t.settings.timezone}
                  value={prefs.timezone}
                  onChange={(e) => setPrefs((p) => ({ ...p, timezone: e.target.value }))}
                  dir="ltr"
                />
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Button type="submit" loading={prefsLoading}>{t.settings.saveChanges}</Button>
                <a href="/onboarding" className="text-sm font-bold text-cyan-600 hover:underline">
                  {t.settings.reopenOnboarding}
                </a>
              </div>
            </form>
          </Card>
        )}

        <Card title={t.settings.about} className="lg:col-span-2">
          <div className="flex items-center gap-4 rounded-2xl bg-gradient-to-l from-slate-900 to-slate-800 p-6 text-white">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-cyan-600 text-xl font-black">
              {BRAND.mark}
            </div>
            <div>
              <p className="text-lg font-black">{BRAND.name}</p>
              <p className="text-sm text-slate-400">
                {BRAND.domain} · {locale === "ar" ? BRAND.tagline : BRAND.taglineEn}
              </p>
            </div>
          </div>
        </Card>

        <div className="lg:col-span-2">
          <AuditLogPanel organizationId={clinic?.id} />
        </div>

        <Card
          title={locale === "ar" ? "امتثال SRS (فرونت فقط)" : "SRS compliance (frontend only)"}
          className="lg:col-span-2"
        >
          <ul className="grid gap-2 sm:grid-cols-2">
            {SRS_FRONTEND_COMPLIANCE.map((item) => (
              <li key={item.id} className="nx-list-row !items-start">
                <div>
                  <p className="text-sm font-bold text-heading">{item.title}</p>
                  <p className="nx-caption mt-0.5">{item.srs} · {item.note}</p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    item.status === "done"
                      ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                      : item.status === "partial"
                        ? "bg-amber-500/15 text-amber-800 dark:text-amber-200"
                        : "bg-[color:var(--step-idle-bg)] text-muted-brand"
                  }`}
                >
                  {item.status}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
