"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { FolderOpen, Upload, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useClinic } from "@/lib/hooks/use-clinic";
import { useLocale } from "@/lib/i18n/locale";
import { PageHeader, Card, EmptyState } from "@/components/ui/card";
import { Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "@/lib/toast-store";
import type { Patient } from "@/lib/types/database";

interface PatientFile {
  id: string;
  clinic_id: string;
  patient_id: string;
  name: string;
  category: string;
  mime: string;
  size: number;
  url: string | null;
  uploaded_by: string | null;
  created_at: string;
}

function FilesContent() {
  const { clinic, membership } = useClinic();
  const { t } = useLocale();
  const searchParams = useSearchParams();
  const supabase = createClient();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [patientId, setPatientId] = useState(searchParams.get("patient") ?? "");
  const [files, setFiles] = useState<PatientFile[]>([]);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("document");

  const load = async () => {
    if (!clinic || !patientId) { setFiles([]); return; }
    const { data } = await supabase.from("patient_files").select("*").eq("clinic_id", clinic.id).eq("patient_id", patientId).order("created_at", { ascending: false });
    setFiles((data ?? []) as PatientFile[]);
  };

  useEffect(() => {
    if (!clinic) return;
    supabase.from("patients").select("*").eq("clinic_id", clinic.id).eq("is_active", true).order("full_name")
      .then(({ data }) => setPatients((data ?? []) as Patient[]));
  }, [clinic, supabase]);

  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [clinic?.id, patientId]);

  const addFile = async () => {
    if (!clinic || !patientId || !name.trim()) return;
    await supabase.from("patient_files").insert({
      clinic_id: clinic.id,
      patient_id: patientId,
      name: name.trim(),
      category,
      mime: "application/octet-stream",
      size: 0,
      url: null,
      uploaded_by: membership?.user_id ?? null,
      created_at: new Date().toISOString(),
    });
    setName("");
    toast.success(t.files.upload);
    await load();
  };

  const remove = async (id: string) => {
    if (!confirm(t.confirm + "?")) return;
    await supabase.from("patient_files").delete().eq("id", id);
    toast.success(t.delete);
    await load();
  };

  return (
    <div>
      <PageHeader title={t.files.title} />
      <Card className="mb-4 !p-4">
        <Select
          label={t.consult.selectPatient}
          value={patientId}
          onChange={(e) => setPatientId(e.target.value)}
          options={[
            { value: "", label: "—" },
            ...patients.map((p) => ({ value: p.id, label: `${p.full_name} (#${p.file_number})` })),
          ]}
        />
      </Card>

      {patientId && (
        <Card className="mb-4 !p-4">
          <div className="flex flex-wrap gap-2">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="file.pdf / xray.jpg" className="min-w-[180px] flex-1 rounded-xl border px-3 py-2 text-sm" />
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-xl border px-3 py-2 text-sm">
              <option value="document">Document</option>
              <option value="image">Image</option>
              <option value="lab">Lab</option>
              <option value="consent">Consent</option>
            </select>
            <Button onClick={addFile}><Upload size={16} /> {t.files.upload}</Button>
          </div>
          <p className="mt-2 text-xs text-slate-400">Mock mode: metadata only until Supabase Storage is connected.</p>
        </Card>
      )}

      {!patientId ? (
        <EmptyState title={t.consult.selectPatient} icon={<FolderOpen size={40} />} />
      ) : files.filter((f) => f.name !== "__deleted__").length === 0 ? (
        <EmptyState title={t.files.empty} icon={<FolderOpen size={40} />} />
      ) : (
        <Card className="!p-0 overflow-hidden">
          <ul>
            {files.filter((f) => f.name !== "__deleted__").map((f) => (
              <li key={f.id} className="flex items-center justify-between border-b border-slate-100 px-4 py-3 text-sm dark:border-slate-800">
                <div>
                  <p className="font-bold">{f.name}</p>
                  <p className="text-xs text-slate-400">{f.category} · {f.created_at.slice(0, 10)}</p>
                </div>
                <button type="button" onClick={() => remove(f.id)} className="text-rose-500"><Trash2 size={16} /></button>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}

export default function FilesPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center">…</div>}>
      <FilesContent />
    </Suspense>
  );
}
