"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { listAuditLogs, type AuditEntry } from "@/lib/srs/audit";
import { useLocale } from "@/lib/i18n/locale";

export function AuditLogPanel({ organizationId }: { organizationId?: string | null }) {
  const { locale } = useLocale();
  const ar = locale === "ar";
  const [rows, setRows] = useState<AuditEntry[]>([]);

  useEffect(() => {
    setRows(listAuditLogs(organizationId));
    const onStorage = () => setRows(listAuditLogs(organizationId));
    window.addEventListener("storage", onStorage);
    const t = window.setInterval(onStorage, 2000);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.clearInterval(t);
    };
  }, [organizationId]);

  return (
    <Card title={ar ? "سجل التدقيق (وهمي)" : "Audit log (mock)"}>
      <p className="mb-3 nx-caption">
        {ar
          ? "عمليات حساسة تُسجَّل محلياً وفق SRS — بدون قاعدة بيانات."
          : "Sensitive actions logged locally per SRS — no database."}
      </p>
      {rows.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-brand">
          {ar ? "لا أحداث بعد" : "No events yet"}
        </p>
      ) : (
        <ul className="max-h-80 space-y-2 overflow-y-auto">
          {rows.slice(0, 40).map((r) => (
            <li key={r.id} className="nx-list-row !items-start">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-heading">{ar ? r.summary_ar : r.summary_en}</p>
                <p className="nx-caption mt-0.5">
                  {r.actor_label} · {r.action}
                  {r.resource_id ? ` · ${r.resource_id}` : ""}
                </p>
              </div>
              <time className="shrink-0 font-mono text-[10px] text-muted-brand" dir="ltr">
                {r.created_at.slice(0, 19).replace("T", " ")}
              </time>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
