"use client";

import { useEffect, useState } from "react";
import { PageHeader, Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { loadLabDb, resetLabDb, saveSettings } from "@/lib/lab/store";
import type { LabSettings } from "@/lib/lab/types";
import { useLocale } from "@/lib/i18n/locale";
import { toast } from "@/lib/toast-store";
import { RequireLabModule } from "@/components/lab/auth/require-lab-module";

export default function LabSettingsPage() {
  const { locale } = useLocale();
  const [settings, setSettings] = useState<LabSettings | null>(null);

  useEffect(() => {
    setSettings(loadLabDb().settings);
  }, []);

  if (!settings) return null;

  const patch = <K extends keyof LabSettings>(key: K, value: LabSettings[K]) => {
    setSettings({ ...settings, [key]: value });
  };

  const save = () => {
    saveSettings(settings);
    toast.success(locale === "ar" ? "تم حفظ إعدادات المختبر" : "Lab settings saved");
  };

  const reset = () => {
    const db = resetLabDb();
    setSettings(db.settings);
    toast.success(locale === "ar" ? "تمت إعادة بيانات العرض التجريبية" : "Demo lab data reset");
  };

  return (
    <RequireLabModule module="settings">
    <div className="space-y-6">
      <PageHeader
        title={locale === "ar" ? "إعدادات المختبر" : "Lab settings"}
        description={locale === "ar" ? "الهوية، الجودة، وتذييل التقارير" : "Identity, QC policy, and report footer"}
        action={<Button onClick={save}>{locale === "ar" ? "حفظ الإعدادات" : "Save settings"}</Button>}
      />

      <Card title={locale === "ar" ? "هوية المنشأة" : "Facility identity"}>
        <div className="grid gap-3 sm:grid-cols-2">
          <Input label={locale === "ar" ? "الاسم عربي" : "Arabic name"} value={settings.facility_name_ar} onChange={(e) => patch("facility_name_ar", e.target.value)} />
          <Input label={locale === "ar" ? "الاسم إنجليزي" : "English name"} value={settings.facility_name_en} onChange={(e) => patch("facility_name_en", e.target.value)} />
          <Input label={locale === "ar" ? "رقم الترخيص" : "License #"} dir="ltr" value={settings.license_number} onChange={(e) => patch("license_number", e.target.value)} />
          <Input label={locale === "ar" ? "العملة" : "Currency"} dir="ltr" value={settings.default_currency} onChange={(e) => patch("default_currency", e.target.value)} />
          <Input label={locale === "ar" ? "الهاتف" : "Phone"} dir="ltr" value={settings.phone} onChange={(e) => patch("phone", e.target.value)} />
          <Input label="Email" dir="ltr" value={settings.email} onChange={(e) => patch("email", e.target.value)} />
          <Input label={locale === "ar" ? "العنوان" : "Address"} value={settings.address} onChange={(e) => patch("address", e.target.value)} className="sm:col-span-2" />
          <Input label={locale === "ar" ? "ساعات العمل" : "Working hours"} value={settings.working_hours} onChange={(e) => patch("working_hours", e.target.value)} className="sm:col-span-2" />
        </div>
      </Card>

      <Card title={locale === "ar" ? "سياسات الجودة والنتائج" : "QC & release policy"}>
        <div className="space-y-3">
          <label className="flex items-center gap-3 text-sm font-semibold text-body">
            <input type="checkbox" checked={settings.qc_required} onChange={(e) => patch("qc_required", e.target.checked)} className="h-4 w-4 accent-teal-600" />
            {locale === "ar" ? "إلزام ضبط الجودة قبل الاعتماد" : "Require QC before validation"}
          </label>
          <label className="flex items-center gap-3 text-sm font-semibold text-body">
            <input type="checkbox" checked={settings.doctor_signoff_required} onChange={(e) => patch("doctor_signoff_required", e.target.checked)} className="h-4 w-4 accent-teal-600" />
            {locale === "ar" ? "إلزام التوقيع الطبي قبل الإصدار" : "Require doctor sign-off before release"}
          </label>
          <label className="flex items-center gap-3 text-sm font-semibold text-body">
            <input
              type="checkbox"
              checked={settings.allow_same_user_approve}
              onChange={(e) => patch("allow_same_user_approve", e.target.checked)}
              className="h-4 w-4 accent-teal-600"
            />
            {locale === "ar"
              ? "السماح لنفس المستخدم بإدخال واعتماد النتيجة (منشآت صغيرة — يعطّل Four-eyes)"
              : "Allow same user to enter and approve (small labs — disables four-eyes)"}
          </label>
          <label className="flex items-center gap-3 text-sm font-semibold text-body">
            <input type="checkbox" checked={settings.auto_release_normal} onChange={(e) => patch("auto_release_normal", e.target.checked)} className="h-4 w-4 accent-teal-600" />
            {locale === "ar" ? "إصدار تلقائي للنتائج الطبيعية" : "Auto-release normal results"}
          </label>
          <Input label={locale === "ar" ? "تذييل التقرير عربي" : "Report footer (AR)"} value={settings.report_footer_ar} onChange={(e) => patch("report_footer_ar", e.target.value)} />
          <Input label={locale === "ar" ? "تذييل التقرير إنجليزي" : "Report footer (EN)"} value={settings.report_footer_en} onChange={(e) => patch("report_footer_en", e.target.value)} />
        </div>
      </Card>

      <Card title={locale === "ar" ? "بيانات العرض" : "Demo data"}>
        <p className="mb-3 text-sm text-muted-brand">
          {locale === "ar"
            ? "بيانات المختبر محفوظة محليًا ومنفصلة تمامًا عن قاعدة عيادة الأسنان."
            : "Lab data is stored locally and fully isolated from the dental clinic database."}
        </p>
        <Button variant="ghost" onClick={reset}>{locale === "ar" ? "إعادة ضبط بيانات المختبر التجريبية" : "Reset lab demo data"}</Button>
      </Card>
    </div>
    </RequireLabModule>
  );
}
