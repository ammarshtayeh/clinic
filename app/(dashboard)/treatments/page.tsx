"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useClinic } from "@/lib/hooks/use-clinic";
import { PageHeader, Card, EmptyState } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { Button } from "@/components/ui/button";
import { TableSkeleton } from "@/components/ui/dialog";
import type { Treatment } from "@/lib/types/database";
import { FileText, Plus, Printer } from "lucide-react";
import { useLocale } from "@/lib/i18n/locale";

export default function TreatmentsPage() {
  const { t, locale } = useLocale();
  const { clinic } = useClinic();
  const [treatments, setTreatments] = useState<Treatment[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    if (!clinic) return;
    supabase.from("treatments").select("*, patient:patients(full_name, file_number), procedure:procedures(name_ar)")
      .eq("clinic_id", clinic.id).order("treatment_date", { ascending: false }).limit(50)
      .then(({ data }) => { setTreatments((data ?? []) as Treatment[]); setLoading(false); });
  }, [clinic, supabase]);

  const plannedTotal = useMemo(
    () => treatments.filter((x) => x.status === "planned").reduce((s, x) => s + Number(x.cost ?? 0), 0),
    [treatments],
  );

  const printPlan = () => {
    window.print();
  };

  return (
    <div className="treatment-plan-print">
      <style>{`
        @media print {
          body * { visibility: hidden !important; }
          .treatment-plan-print, .treatment-plan-print * { visibility: visible !important; }
          .treatment-plan-print { position: absolute; inset: 0; }
          .print\\:hidden { display: none !important; }
        }
      `}</style>
      <PageHeader
        title={t.treatments.title}
        description={locale === "ar"
          ? `خطة علاجية · مخطّط ${plannedTotal} ₪ (Dentrix-style treatment planner)`
          : `Treatment plan · ${plannedTotal} ₪ planned`}
        action={
          <div className="flex flex-wrap gap-2 print:hidden">
            <Button size="sm" variant="ghost" onClick={printPlan}>
              <Printer size={16} className="me-1 inline" />{t.print}
            </Button>
            <Link href="/invoices/new"><Button size="sm" variant="ghost"><FileText size={16} className="me-1 inline" />{locale === "ar" ? "فاتورة من الخطة" : "Bill from plan"}</Button></Link>
            <Link href="/treatments/new"><Button size="sm"><Plus size={16} className="me-1 inline" />{t.treatments.new}</Button></Link>
          </div>
        }
      />
      <Card>
        {loading ? <TableSkeleton /> : treatments.length === 0 ? (
          <EmptyState title={t.treatments.empty} />
        ) : (
          <div className="space-y-2">
            {treatments.map((row) => (
              <div key={row.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-100 p-4 hover:border-cyan-200 dark:border-slate-800">
                <div>
                  <p className="font-bold">{row.patient?.full_name}</p>
                  <p className="text-sm text-slate-500">
                    {row.procedure?.name_ar ?? row.description ?? "—"}
                    {row.tooth_number != null ? ` · #${row.tooth_number}` : ""}
                    {" · "}{row.treatment_date} · {row.cost} ₪
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={row.status} type="treatment" />
                  {row.patient_id && (
                    <Link href={`/invoices/new?patient=${row.patient_id}`} className="print:hidden text-xs font-bold text-cyan-700 hover:underline">
                      {locale === "ar" ? "فوترة" : "Invoice"}
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
