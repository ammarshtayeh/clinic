"use client";

import { useEffect, useState } from "react";
import { Pill } from "lucide-react";
import { PageHeader, Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { HelpTip } from "@/components/ui/help-tip";
import { loadPharmDb, provisionPharmacy } from "@/lib/pharmacy/store";
import type { PharmacyAccount, PharmCredential } from "@/lib/pharmacy/types";
import { toast } from "@/lib/toast-store";
import { useLocale } from "@/lib/i18n/locale";

export default function AdminPharmaciesPage() {
  const { locale } = useLocale();
  const ar = locale === "ar";
  const [pharmacy, setPharmacy] = useState<PharmacyAccount | null>(null);
  const [creds, setCreds] = useState<PharmCredential[]>([]);
  const [form, setForm] = useState({
    pharmacy_name: "صيدلية عمار",
    city: "رام الله",
    phone: "02-2988000",
    pharmacist_name: "عمار — الصيدلي",
    email: "ammar.pharmacy@nexclin.ps",
    password: "ammarking123",
  });
  const [handed, setHanded] = useState<{ email: string; password: string } | null>(null);

  useEffect(() => {
    const db = loadPharmDb();
    setPharmacy(db.pharmacy);
    setCreds(db.credentials);
  }, []);

  const create = (e: React.FormEvent) => {
    e.preventDefault();
    const { pharmacy: p, credential } = provisionPharmacy(form);
    setPharmacy(p);
    setCreds(loadPharmDb().credentials);
    setHanded({ email: credential.email, password: credential.password });
    toast.success(ar ? "تم إنشاء حساب الصيدلية — سلّم البيانات لعمار" : "Pharmacy account created — hand credentials to Ammar");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        dark
        title={ar ? "صيدليات المنصة" : "Platform pharmacies"}
        description={ar ? "إنشاء حساب صيدلية مستقل وتسليمه للصيدلي" : "Create an isolated pharmacy account and hand it to the pharmacist"}
        action={
          <HelpTip
            tipAr="الحساب معزول تماماً عن العيادات والمختبر. الصيدلي يدخل عبر /pharmacy/login فقط."
            tipEn="Account is fully isolated from clinics and lab. Pharmacist signs in only at /pharmacy/login."
          />
        }
      />

      <Card dark title={ar ? "إنشاء / تحديث صيدلية لعمار" : "Create / update pharmacy for Ammar"}>
        <form onSubmit={create} className="grid gap-3 sm:grid-cols-2">
          <Input label={ar ? "اسم الصيدلية" : "Pharmacy name"} value={form.pharmacy_name} onChange={(e) => setForm((f) => ({ ...f, pharmacy_name: e.target.value }))} required />
          <Input label={ar ? "المدينة" : "City"} value={form.city} onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))} />
          <Input label={ar ? "هاتف" : "Phone"} value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} dir="ltr" />
          <Input label={ar ? "اسم الصيدلي" : "Pharmacist name"} value={form.pharmacist_name} onChange={(e) => setForm((f) => ({ ...f, pharmacist_name: e.target.value }))} />
          <Input label={ar ? "بريد الدخول" : "Login email"} type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} required dir="ltr" />
          <Input label={ar ? "كلمة المرور" : "Password"} value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} required dir="ltr" />
          <div className="sm:col-span-2">
            <Button type="submit"><Pill size={14} /> {ar ? "إنشاء وتجهيز للتسليم" : "Create & ready to hand off"}</Button>
          </div>
        </form>
        {handed && (
          <div className="mt-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-100">
            <p className="font-bold">{ar ? "سلّم لعمار:" : "Hand to Ammar:"}</p>
            <p className="mt-1 font-mono" dir="ltr">URL: /pharmacy/login</p>
            <p className="font-mono" dir="ltr">Email: {handed.email}</p>
            <p className="font-mono" dir="ltr">Password: {handed.password}</p>
          </div>
        )}
      </Card>

      {pharmacy && (
        <Card dark title={ar ? "الصيدلية الحالية" : "Current pharmacy"}>
          <p className="font-bold text-white">{pharmacy.name}</p>
          <p className="text-xs text-slate-400">{pharmacy.city} · {pharmacy.phone} · {pharmacy.license_no}</p>
          <ul className="mt-3 space-y-1 text-sm text-slate-300">
            {creds.map((c) => (
              <li key={c.userId} dir="ltr">{c.full_name} · {c.email} · {c.role}</li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
