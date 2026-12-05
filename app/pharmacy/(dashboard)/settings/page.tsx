"use client";

import { useEffect, useState } from "react";
import { Card, PageHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { loadPharmDb, resetPharmDb, savePharmDb } from "@/lib/pharmacy/store";
import { toast } from "@/lib/toast-store";
import { useLocale } from "@/lib/i18n/locale";

export default function PharmacySettingsPage() {
  const { locale } = useLocale();
  const ar = locale === "ar";
  const [tax, setTax] = useState(16);
  const [name, setName] = useState("");

  useEffect(() => {
    const db = loadPharmDb();
    setTax(Math.round(db.settings.tax_rate * 100));
    setName(db.pharmacy.name);
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader title={ar ? "إعدادات الصيدلية" : "Pharmacy settings"} description={ar ? "معزولة عن باقي بوابات NEXCLIN" : "Isolated from other NEXCLIN portals"} />
      <Card>
        <form
          className="grid max-w-md gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            const db = loadPharmDb();
            db.pharmacy.name = name;
            db.settings.tax_rate = tax / 100;
            savePharmDb(db);
            toast.success(ar ? "تم الحفظ" : "Saved");
          }}
        >
          <Input label={ar ? "اسم الصيدلية" : "Pharmacy name"} value={name} onChange={(e) => setName(e.target.value)} />
          <Input label={ar ? "نسبة الضريبة %" : "Tax %"} type="number" value={tax} onChange={(e) => setTax(Number(e.target.value))} />
          <Button type="submit">{ar ? "حفظ" : "Save"}</Button>
        </form>
        <Button
          className="mt-6"
          variant="ghost"
          onClick={() => {
            if (confirm(ar ? "إعادة ضبط بيانات الصيدلية التجريبية؟" : "Reset pharmacy demo data?")) {
              resetPharmDb();
              toast.success(ar ? "تمت إعادة الضبط" : "Reset done");
              window.location.reload();
            }
          }}
        >
          {ar ? "إعادة ضبط البيانات التجريبية" : "Reset demo data"}
        </Button>
      </Card>
    </div>
  );
}
