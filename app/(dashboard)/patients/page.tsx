"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useClinic } from "@/lib/hooks/use-clinic";
import { useLocale } from "@/lib/i18n/locale";
import { PageHeader, Card, EmptyState } from "@/components/ui/card";
import { Badge } from "@/components/ui/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TableSkeleton } from "@/components/ui/dialog";
import type { Patient } from "@/lib/types/database";
import { Plus, Search, Users } from "lucide-react";

export default function PatientsPage() {
  const { clinic } = useClinic();
  const { t, locale } = useLocale();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    if (!clinic) return;
    supabase.from("patients").select("*").eq("clinic_id", clinic.id).eq("is_active", true)
      .order("created_at", { ascending: false })
      .then(({ data }) => { setPatients(data ?? []); setLoading(false); });
  }, [clinic, supabase]);

  const filtered = patients.filter((p) =>
    p.full_name.toLowerCase().includes(search.toLowerCase())
    || p.file_number.includes(search)
    || (p.phone?.includes(search) ?? false)
  );

  return (
    <div>
      <PageHeader
        title={t.patients.title}
        description={`${patients.length} ${t.patients.description}`}
        action={<Link href="/patients/new"><Button><Plus size={16} className="inline" /> {t.patients.add}</Button></Link>}
      />

      <Card>
        <div className="mb-4">
          <div className="relative max-w-md">
            <Search size={16} className="absolute start-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input placeholder={t.patients.search} value={search} onChange={(e) => setSearch(e.target.value)} className="ps-10" />
          </div>
        </div>

        {loading ? <TableSkeleton /> : filtered.length === 0 ? (
          <EmptyState title={t.patients.empty} icon={<Users size={48} />} action={<Link href="/patients/new"><Button>{t.patients.add}</Button></Link>} />
        ) : (
          <>
            <div className="hidden md:block table-shell">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-slate-50 dark:bg-slate-800">
                    <th className="px-4 py-3 text-start font-bold text-slate-600">{t.patients.file}</th>
                    <th className="px-4 py-3 text-start font-bold text-slate-600">{t.patients.name}</th>
                    <th className="px-4 py-3 text-start font-bold text-slate-600">{t.patients.phone}</th>
                    <th className="px-4 py-3 text-start font-bold text-slate-600">{t.patients.gender}</th>
                    <th className="px-4 py-3 text-start font-bold text-slate-600"></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((p) => (
                    <tr key={p.id} className="border-b border-slate-50 transition hover:bg-cyan-50/30 dark:border-slate-800">
                      <td className="px-4 py-3"><Badge variant="cyan">{p.file_number}</Badge></td>
                      <td className="px-4 py-3 font-bold">{p.full_name}</td>
                      <td className="px-4 py-3" dir="ltr">{p.phone ?? "—"}</td>
                      <td className="px-4 py-3">{p.gender === "male" ? t.patients.male : p.gender === "female" ? t.patients.female : "—"}</td>
                      <td className="px-4 py-3">
                        <Link href={`/patients/${p.id}`} className="font-bold text-cyan-600 hover:underline">
                          {t.patients.view} {locale === "ar" ? "←" : "→"}
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="space-y-3 md:hidden">
              {filtered.map((p) => (
                <Link key={p.id} href={`/patients/${p.id}`} className="block rounded-2xl border border-slate-100 p-4 transition hover:border-cyan-200 hover:shadow-md dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-bold">{p.full_name}</p>
                      <p className="text-xs text-slate-400">#{p.file_number}</p>
                    </div>
                    <span className="text-cyan-600">{locale === "ar" ? "←" : "→"}</span>
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
