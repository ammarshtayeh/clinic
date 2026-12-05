/**
 * SRS §12 — sensitive medical/admin actions logged in mock audit store (localStorage only).
 */

export type AuditAction =
  | "appointment.status_change"
  | "appointment.create"
  | "appointment.cancel"
  | "appointment.confirm"
  | "lab.result_approve"
  | "pharmacy.dispense"
  | "member.invite"
  | "patient.create"
  | "invoice.issue"
  | "auth.login";

export interface AuditEntry {
  id: string;
  organization_id: string | null;
  actor_id: string | null;
  actor_label: string;
  action: AuditAction;
  resource_type: string;
  resource_id: string | null;
  summary_ar: string;
  summary_en: string;
  meta?: Record<string, unknown>;
  created_at: string;
}

const KEY = "nexclin_srs_audit_v1";

function uid() {
  return `aud-${Math.random().toString(36).slice(2, 10)}`;
}

function read(): AuditEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as AuditEntry[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function write(rows: AuditEntry[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(rows.slice(0, 500)));
}

export function listAuditLogs(organizationId?: string | null): AuditEntry[] {
  const rows = read().sort((a, b) => b.created_at.localeCompare(a.created_at));
  if (!organizationId) return rows;
  return rows.filter((r) => !r.organization_id || r.organization_id === organizationId);
}

export function appendAuditLog(input: Omit<AuditEntry, "id" | "created_at"> & { created_at?: string }) {
  const entry: AuditEntry = {
    ...input,
    id: uid(),
    created_at: input.created_at ?? new Date().toISOString(),
  };
  const rows = read();
  rows.unshift(entry);
  write(rows);
  return entry;
}

/** Server-safe append via shared cookie-less memory is not available; API routes use a mirrored key. */
const SERVER_MEMORY: AuditEntry[] = [];

export function appendAuditLogServer(input: Omit<AuditEntry, "id" | "created_at">) {
  const entry: AuditEntry = {
    ...input,
    id: uid(),
    created_at: new Date().toISOString(),
  };
  SERVER_MEMORY.unshift(entry);
  if (SERVER_MEMORY.length > 500) SERVER_MEMORY.length = 500;
  return entry;
}

export function listAuditLogsServer(organizationId?: string | null) {
  const rows = [...SERVER_MEMORY].sort((a, b) => b.created_at.localeCompare(a.created_at));
  if (!organizationId) return rows;
  return rows.filter((r) => !r.organization_id || r.organization_id === organizationId);
}
