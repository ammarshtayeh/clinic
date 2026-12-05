"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useClinic } from "@/lib/hooks/use-clinic";
import { useLocale } from "@/lib/i18n/locale";
import { PageHeader, Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SPECIALTY_LIST, type SpecialtyCode } from "@/lib/specialties/registry";
import { toast } from "@/lib/toast-store";
import { HelpTip } from "@/components/ui/help-tip";

const STEPS = 5;

export default function OnboardingPage() {
  const { clinic, refresh } = useClinic();
  const { t, locale } = useLocale();
  const stepLabels =
    locale === "ar"
      ? ["عيادة", "تخصص", "ساعات", "إعدادات", "تأكيد"]
      : ["Clinic", "Specialty", "Hours", "Settings", "Confirm"];
  const router = useRouter();
  const supabase = createClient();
  const [step, setStep] = useState(1);
  const [name, setName] = useState(clinic?.name ?? "");
  const [phone, setPhone] = useState(clinic?.phone ?? "");
  const [specialty, setSpecialty] = useState<SpecialtyCode>((clinic?.specialty as SpecialtyCode) ?? "dental");
  const [currency, setCurrency] = useState("ILS");
  const [timezone, setTimezone] = useState("Asia/Hebron");
  const [rooms, setRooms] = useState("غرفة 1, غرفة 2");
  const [saving, setSaving] = useState(false);

  const finish = async () => {
    if (!clinic) return;
    setSaving(true);
    await supabase.from("clinics").update({
      name: name.trim() || clinic.name,
      phone: phone || null,
      specialty,
    }).eq("id", clinic.id);
    await supabase.from("clinic_settings").insert({
      clinic_id: clinic.id,
      working_hours: { sun: ["09:00", "17:00"], mon: ["09:00", "17:00"] },
      rooms: rooms.split(",").map((r) => r.trim()).filter(Boolean),
      currency,
      timezone,
    });
    setSaving(false);
    toast.success(t.save);
    await refresh();
    router.push("/dashboard");
  };

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader
        title={t.onboarding.title}
        description={`${step} / ${STEPS}`}
        action={
          <HelpTip
            tipAr="٥ خطوات فقط ثم تنتقل مباشرة إلى لوحة اليوم — التخصص يحدد المخطط السريري."
            tipEn="Only 5 steps, then you land on today’s board — specialty picks your clinical chart."
          />
        }
      />
      <div className="mb-4 flex flex-wrap gap-2">
        {Array.from({ length: STEPS }, (_, i) => {
          const n = i + 1;
          const state = n === step ? "ui-step-active" : n < step ? "ui-step-done" : "ui-step-idle";
          return (
            <span key={n} className={`ui-step ${state}`}>
              <span className="opacity-70">{n}</span>
              <span>{stepLabels[i]}</span>
            </span>
          );
        })}
      </div>
      <Card>
        {step === 1 && (
          <div className="space-y-3">
            <label className="block text-sm font-semibold">{t.onboarding.clinicName}<input className="mt-1 w-full rounded-xl border px-3 py-2" value={name} onChange={(e) => setName(e.target.value)} /></label>
            <label className="block text-sm font-semibold">{t.onboarding.phone}<input className="mt-1 w-full rounded-xl border px-3 py-2" dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} /></label>
          </div>
        )}
        {step === 2 && (
          <div className="grid gap-2 sm:grid-cols-2">
            {SPECIALTY_LIST.map((s) => (
              <button key={s.id} type="button" onClick={() => setSpecialty(s.id)}
                className={`rounded-2xl border px-3 py-3 text-sm font-bold ${specialty === s.id ? "border-cyan-500 bg-cyan-50 text-cyan-800" : "border-slate-200"}`}>
                {locale === "ar" ? s.label_ar : s.label_en}
              </button>
            ))}
          </div>
        )}
        {step === 3 && (
          <div className="space-y-3 text-sm">
            <p className="font-semibold">{t.settings.workingHours}</p>
            <p className="text-slate-500">{t.onboarding.hoursHint}</p>
            <label className="block font-semibold">{t.settings.rooms}
              <input className="mt-1 w-full rounded-xl border px-3 py-2" value={rooms} onChange={(e) => setRooms(e.target.value)} />
            </label>
          </div>
        )}
        {step === 4 && (
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm font-semibold">{t.settings.currency}
              <select className="mt-1 w-full rounded-xl border px-3 py-2" value={currency} onChange={(e) => setCurrency(e.target.value)}>
                {["ILS", "JOD", "SAR", "AED", "USD"].map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
            <label className="block text-sm font-semibold">{t.settings.timezone}
              <select className="mt-1 w-full rounded-xl border px-3 py-2" value={timezone} onChange={(e) => setTimezone(e.target.value)}>
                {["Asia/Hebron", "Asia/Amman", "Asia/Riyadh", "Asia/Dubai"].map((z) => <option key={z} value={z}>{z}</option>)}
              </select>
            </label>
          </div>
        )}
        {step === 5 && (
          <div className="space-y-2 text-sm">
            <p><strong>{name}</strong> · {specialty}</p>
            <p>{currency} · {timezone}</p>
            <p>{rooms}</p>
          </div>
        )}

        <div className="mt-6 flex gap-2">
          {step > 1 && <Button variant="ghost" onClick={() => setStep((s) => (s - 1) as typeof step)}>{t.previous}</Button>}
          {step < STEPS ? (
            <Button className="flex-1" onClick={() => setStep((s) => (s + 1) as typeof step)}>{t.next}</Button>
          ) : (
            <Button className="flex-1" loading={saving} onClick={finish}>{t.confirm}</Button>
          )}
        </div>
      </Card>
    </div>
  );
}
