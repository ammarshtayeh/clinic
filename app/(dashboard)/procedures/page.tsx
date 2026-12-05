"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useClinic } from "@/lib/hooks/use-clinic";
import { PageHeader, Card, EmptyState } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Procedure } from "@/lib/types/database";
import { Plus } from "lucide-react";
import { useLocale } from "@/lib/i18n/locale";
import { TreatmentCatalogManager } from "@/components/clinical/treatment-catalog-manager";
import { getSpecialty } from "@/lib/specialties/registry";

function ProceduresPageInner() {
  const { t, locale } = useLocale();
  const ar = locale === "ar";
  const { clinic } = useClinic();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const initialTab =
    tabParam === "categories" || tabParam === "plans" || tabParam === "billing"
      ? tabParam
      : "billing";

  const [tab, setTab] = useState<"billing" | "categories" | "plans">(initialTab);
  const [procedures, setProcedures] = useState<Procedure[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name_ar: "", name_en: "", price: "", duration_minutes: "30" });
  const [loading, setLoading] = useState(false);
  const supabase = createClient();
  const spec = getSpecialty(clinic?.specialty);

  useEffect(() => {
    if (tabParam === "categories" || tabParam === "plans" || tabParam === "billing") {
      setTab(tabParam);
    }
  }, [tabParam]);

  const load = () => {
    if (!clinic) return;
    supabase
      .from("procedures")
      .select("*")
      .eq("clinic_id", clinic.id)
      .eq("is_active", true)
      .then(({ data }) => setProcedures(data ?? []));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clinic?.id]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clinic) return;
    setLoading(true);
    await supabase.from("procedures").insert({
      clinic_id: clinic.id,
      name_ar: form.name_ar,
      name_en: form.name_en || null,
      price: parseFloat(form.price) || 0,
      duration_minutes: parseInt(form.duration_minutes, 10) || 30,
    });
    setForm({ name_ar: "", name_en: "", price: "", duration_minutes: "30" });
    setShowForm(false);
    setLoading(false);
    load();
  };

  return (
    <div>
      <PageHeader
        title={t.procedures.title}
        description={
          ar
            ? `تسعير الإجراءات + فئات وخطط سريرية قابلة للتوسيع · ${spec.label_ar}`
            : `Priced procedures + extensible clinical categories & plans · ${spec.label_en}`
        }
        action={
          tab === "billing" ? (
            <Button onClick={() => setShowForm(!showForm)}>
              <Plus size={16} /> {ar ? "إجراء جديد" : "New procedure"}
            </Button>
          ) : undefined
        }
      />

      <div className="mb-6 flex flex-wrap gap-2">
        {(
          [
            { id: "billing" as const, label: ar ? "التسعير" : "Pricing" },
            { id: "categories" as const, label: ar ? "فئات العلاج" : "Categories" },
            { id: "plans" as const, label: ar ? "خطط / قوالب" : "Plans / templates" },
          ]
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`nx-tab ${tab === item.id ? "nx-tab-active" : ""}`}
            data-active={tab === item.id}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "billing" && (
        <>
          {showForm && (
            <Card className="mb-6">
              <form onSubmit={handleAdd} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Input
                  label={ar ? "الاسم بالعربية *" : "Arabic name *"}
                  value={form.name_ar}
                  onChange={(e) => setForm((f) => ({ ...f, name_ar: e.target.value }))}
                  required
                />
                <Input
                  label={ar ? "الاسم بالإنجليزية" : "English name"}
                  value={form.name_en}
                  onChange={(e) => setForm((f) => ({ ...f, name_en: e.target.value }))}
                  dir="ltr"
                />
                <Input
                  label={ar ? "السعر (₪)" : "Price"}
                  type="number"
                  value={form.price}
                  onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                  required
                  dir="ltr"
                />
                <Input
                  label={ar ? "المدة (دقيقة)" : "Duration (min)"}
                  type="number"
                  value={form.duration_minutes}
                  onChange={(e) => setForm((f) => ({ ...f, duration_minutes: e.target.value }))}
                  dir="ltr"
                />
                <div className="sm:col-span-2 lg:col-span-4">
                  <Button type="submit" loading={loading}>
                    {ar ? "إضافة" : "Add"}
                  </Button>
                </div>
              </form>
            </Card>
          )}

          <Card>
            {procedures.length === 0 ? (
              <EmptyState
                title={ar ? "لا توجد إجراءات" : "No procedures"}
                description={ar ? "أضف إجراءات العيادة وأسعارها" : "Add clinic procedures and prices"}
              />
            ) : (
              <div className="table-shell">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[color:var(--line)] bg-[var(--bg)]">
                      <th className="px-4 py-3 text-start font-bold text-muted-brand">{ar ? "الإجراء" : "Procedure"}</th>
                      <th className="px-4 py-3 text-start font-bold text-muted-brand">{ar ? "السعر" : "Price"}</th>
                      <th className="px-4 py-3 text-start font-bold text-muted-brand">{ar ? "المدة" : "Duration"}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {procedures.map((p) => (
                      <tr key={p.id} className="border-b border-[color:var(--line)]">
                        <td className="px-4 py-3 font-semibold text-heading">
                          {p.name_ar}
                          {p.name_en && <span className="ms-2 text-xs font-medium text-muted-brand">({p.name_en})</span>}
                        </td>
                        <td className="px-4 py-3">{p.price} ₪</td>
                        <td className="px-4 py-3">{p.duration_minutes} {ar ? "دقيقة" : "min"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </>
      )}

      {(tab === "categories" || tab === "plans") && (
        <TreatmentCatalogManager initialTab={tab} />
      )}
    </div>
  );
}

export default function ProceduresPage() {
  return (
    <Suspense fallback={<div className="nx-label p-8">…</div>}>
      <ProceduresPageInner />
    </Suspense>
  );
}
