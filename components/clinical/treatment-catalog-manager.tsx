"use client";

import { useEffect, useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, EmptyState } from "@/components/ui/card";
import { useClinic } from "@/lib/hooks/use-clinic";
import { useLocale } from "@/lib/i18n/locale";
import { getSpecialty, type SpecialtyCode } from "@/lib/specialties/registry";
import {
  addTreatmentCategory,
  addTreatmentPlan,
  listTreatmentCategories,
  listTreatmentPlans,
  removeTreatmentCategory,
  removeTreatmentPlan,
  type CatalogGroup,
  type TreatmentCategory,
  type TreatmentPlanTemplate,
} from "@/lib/clinical/treatment-catalog";

export function TreatmentCatalogManager({
  initialTab = "categories",
}: {
  initialTab?: "categories" | "plans";
}) {
  const { clinic } = useClinic();
  const { locale } = useLocale();
  const ar = locale === "ar";
  const specialty = (clinic?.specialty ?? "dental") as SpecialtyCode;
  const spec = getSpecialty(specialty);

  const [tab, setTab] = useState<"categories" | "plans">(initialTab);
  const [categories, setCategories] = useState<TreatmentCategory[]>([]);
  const [plans, setPlans] = useState<TreatmentPlanTemplate[]>([]);
  const [catForm, setCatForm] = useState({
    name_ar: "",
    name_en: "",
    hint_ar: "",
    hint_en: "",
    group: "procedure" as CatalogGroup,
  });
  const [planForm, setPlanForm] = useState({
    name_ar: "",
    name_en: "",
    category_key: "",
    diagnosis: "",
    plan: "",
  });

  const reload = () => {
    if (!clinic?.id) return;
    setCategories(listTreatmentCategories(clinic.id, specialty));
    setPlans(listTreatmentPlans(clinic.id, specialty));
  };

  useEffect(() => {
    reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clinic?.id, specialty]);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const procedureCats = useMemo(
    () => categories.filter((c) => c.group === "procedure" || c.group === "general"),
    [categories],
  );

  if (!clinic) return null;

  const addCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!catForm.name_ar.trim()) return;
    addTreatmentCategory(clinic.id, specialty, catForm);
    setCatForm({ name_ar: "", name_en: "", hint_ar: "", hint_en: "", group: "procedure" });
    reload();
  };

  const addPlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!planForm.name_ar.trim()) return;
    const data: Record<string, string> = {};
    if (planForm.diagnosis.trim()) data.diagnosis = planForm.diagnosis.trim();
    if (planForm.plan.trim()) data.plan = planForm.plan.trim();
    if (planForm.category_key) data.procedure = planForm.category_key;
    addTreatmentPlan(clinic.id, specialty, {
      name_ar: planForm.name_ar,
      name_en: planForm.name_en,
      category_key: planForm.category_key || null,
      data,
    });
    setPlanForm({ name_ar: "", name_en: "", category_key: "", diagnosis: "", plan: "" });
    reload();
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[color:var(--line)] bg-[var(--surface)] px-4 py-3">
        <p className="nx-label text-heading">
          {ar ? "كتالوج العلاجات" : "Treatment catalog"} · {ar ? spec.label_ar : spec.label_en}
        </p>
        <p className="nx-caption mt-1">
          {ar
            ? "أضف فئات وخططاً بلا حدود — تُستخدم في المخطط السريري لكل التخصصات."
            : "Add unlimited categories and plans — used across clinical charts for every specialty."}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: "categories" as const, label: ar ? "فئات العلاج" : "Categories" },
            { id: "plans" as const, label: ar ? "خطط / قوالب" : "Plans / templates" },
          ]
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`nx-tab ${tab === t.id ? "nx-tab-active" : ""}`}
            data-active={tab === t.id}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "categories" && (
        <>
          <Card title={ar ? "فئة جديدة" : "New category"}>
            <form onSubmit={addCategory} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <Input
                label={ar ? "الاسم بالعربية *" : "Arabic name *"}
                value={catForm.name_ar}
                onChange={(e) => setCatForm((f) => ({ ...f, name_ar: e.target.value }))}
                required
              />
              <Input
                label={ar ? "الاسم بالإنجليزية" : "English name"}
                value={catForm.name_en}
                onChange={(e) => setCatForm((f) => ({ ...f, name_en: e.target.value }))}
                dir="ltr"
              />
              <label className="block space-y-1.5">
                <span className="nx-label block text-heading">{ar ? "النوع" : "Group"}</span>
                <select
                  className="nx-body w-full rounded-2xl border-2 border-[color:var(--line)] bg-[var(--input-bg)] px-4 py-2.5"
                  value={catForm.group}
                  onChange={(e) => setCatForm((f) => ({ ...f, group: e.target.value as CatalogGroup }))}
                >
                  <option value="procedure">{ar ? "إجراء / فئة علاج" : "Procedure / treatment"}</option>
                  <option value="concern">{ar ? "شكوى / علامة" : "Concern / tag"}</option>
                  <option value="general">{ar ? "عام" : "General"}</option>
                </select>
              </label>
              <Input
                label={ar ? "تلميح عربي" : "Arabic hint"}
                value={catForm.hint_ar}
                onChange={(e) => setCatForm((f) => ({ ...f, hint_ar: e.target.value }))}
              />
              <Input
                label={ar ? "تلميح إنجليزي" : "English hint"}
                value={catForm.hint_en}
                onChange={(e) => setCatForm((f) => ({ ...f, hint_en: e.target.value }))}
                dir="ltr"
              />
              <div className="flex items-end">
                <Button type="submit" className="w-full">
                  <Plus size={16} /> {ar ? "إضافة فئة" : "Add category"}
                </Button>
              </div>
            </form>
          </Card>

          <Card>
            {categories.length === 0 ? (
              <EmptyState title={ar ? "لا فئات" : "No categories"} description={ar ? "أضف أول فئة علاج" : "Add your first category"} />
            ) : (
              <div className="table-shell">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[color:var(--line)] bg-[var(--bg)]">
                      <th className="px-4 py-3 text-start font-bold">{ar ? "الفئة" : "Category"}</th>
                      <th className="px-4 py-3 text-start font-bold">{ar ? "النوع" : "Group"}</th>
                      <th className="px-4 py-3 text-start font-bold">Key</th>
                      <th className="px-4 py-3" />
                    </tr>
                  </thead>
                  <tbody>
                    {categories.map((c) => (
                      <tr key={c.id} className="border-b border-[color:var(--line)]">
                        <td className="px-4 py-3 font-semibold text-heading">
                          {ar ? c.name_ar : c.name_en}
                          {(c.hint_ar || c.hint_en) && (
                            <span className="mt-0.5 block text-xs font-medium text-muted-brand">
                              {ar ? c.hint_ar : c.hint_en}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-muted-brand">{c.group}</td>
                        <td className="px-4 py-3 font-mono text-xs" dir="ltr">{c.key}</td>
                        <td className="px-4 py-3 text-end">
                          <button
                            type="button"
                            className="rounded-lg p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                            onClick={() => {
                              removeTreatmentCategory(c.id);
                              reload();
                            }}
                            title={ar ? "إخفاء" : "Remove"}
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </>
      )}

      {tab === "plans" && (
        <>
          <Card title={ar ? "خطة / قالب جديد" : "New plan template"}>
            <form onSubmit={addPlan} className="grid gap-3 sm:grid-cols-2">
              <Input
                label={ar ? "اسم القالب *" : "Template name *"}
                value={planForm.name_ar}
                onChange={(e) => setPlanForm((f) => ({ ...f, name_ar: e.target.value }))}
                required
              />
              <Input
                label={ar ? "الاسم بالإنجليزية" : "English name"}
                value={planForm.name_en}
                onChange={(e) => setPlanForm((f) => ({ ...f, name_en: e.target.value }))}
                dir="ltr"
              />
              <label className="block space-y-1.5 sm:col-span-2">
                <span className="nx-label block text-heading">{ar ? "ربط بفئة (اختياري)" : "Link category (optional)"}</span>
                <select
                  className="nx-body w-full rounded-2xl border-2 border-[color:var(--line)] bg-[var(--input-bg)] px-4 py-2.5"
                  value={planForm.category_key}
                  onChange={(e) => setPlanForm((f) => ({ ...f, category_key: e.target.value }))}
                >
                  <option value="">{ar ? "— بدون —" : "— none —"}</option>
                  {procedureCats.map((c) => (
                    <option key={c.id} value={c.key}>
                      {ar ? c.name_ar : c.name_en}
                    </option>
                  ))}
                </select>
              </label>
              <Input
                label={ar ? "تشخيص افتراضي" : "Default diagnosis"}
                value={planForm.diagnosis}
                onChange={(e) => setPlanForm((f) => ({ ...f, diagnosis: e.target.value }))}
              />
              <Input
                label={ar ? "خطة افتراضية" : "Default plan"}
                value={planForm.plan}
                onChange={(e) => setPlanForm((f) => ({ ...f, plan: e.target.value }))}
              />
              <div className="sm:col-span-2">
                <Button type="submit">
                  <Plus size={16} /> {ar ? "إضافة خطة" : "Add plan"}
                </Button>
              </div>
            </form>
          </Card>

          <Card>
            {plans.length === 0 ? (
              <EmptyState title={ar ? "لا خطط" : "No plans"} description={ar ? "أضف قالباً سريعاً للمخطط" : "Add a quick chart template"} />
            ) : (
              <div className="table-shell">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[color:var(--line)] bg-[var(--bg)]">
                      <th className="px-4 py-3 text-start font-bold">{ar ? "القالب" : "Template"}</th>
                      <th className="px-4 py-3 text-start font-bold">{ar ? "الفئة" : "Category"}</th>
                      <th className="px-4 py-3 text-start font-bold">{ar ? "الحقول" : "Fields"}</th>
                      <th className="px-4 py-3" />
                    </tr>
                  </thead>
                  <tbody>
                    {plans.map((p) => (
                      <tr key={p.id} className="border-b border-[color:var(--line)]">
                        <td className="px-4 py-3 font-semibold text-heading">{ar ? p.name_ar : p.name_en}</td>
                        <td className="px-4 py-3 font-mono text-xs" dir="ltr">{p.category_key || "—"}</td>
                        <td className="px-4 py-3 text-xs text-muted-brand">
                          {Object.entries(p.data)
                            .map(([k, v]) => `${k}: ${v}`)
                            .join(" · ") || "—"}
                        </td>
                        <td className="px-4 py-3 text-end">
                          <button
                            type="button"
                            className="rounded-lg p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                            onClick={() => {
                              removeTreatmentPlan(p.id);
                              reload();
                            }}
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
