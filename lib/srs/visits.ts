/**
 * SRS FR-VIS-06 — mock medical visits with Sign/Lock + addenda (no DB).
 */

import { loadDb, uid } from "@/lib/mock/seed";
import { SrsError } from "@/lib/srs/errors";
import { appendAuditLogServer } from "@/lib/srs/audit";
import { requireVisitLinks, touchTimestamps } from "@/lib/srs/integrity";

export type VisitStatus = "draft" | "signed";

export interface VisitAddendum {
  id: string;
  body: string;
  reason: string;
  created_by: string;
  created_at: string;
}

export interface MedicalVisit {
  id: string;
  organization_id: string;
  clinic_id: string;
  patient_id: string;
  doctor_id: string;
  appointment_id: string | null;
  source: "appointment" | "walk_in" | "referral";
  chief_complaint: string | null;
  notes: string | null;
  status: VisitStatus;
  signed_at: string | null;
  signed_by: string | null;
  addenda: VisitAddendum[];
  created_at: string;
  updated_at: string;
}

const g = globalThis as unknown as { __nexclin_visits?: MedicalVisit[] };
function store(): MedicalVisit[] {
  if (!g.__nexclin_visits) g.__nexclin_visits = [];
  return g.__nexclin_visits;
}

export function listVisits(organizationId?: string) {
  return store().filter((v) => !organizationId || v.organization_id === organizationId);
}

export function getVisit(id: string) {
  const v = store().find((x) => x.id === id);
  if (!v) throw new SrsError("RESOURCE_NOT_FOUND", "Visit not found", 404);
  return v;
}

export function openVisit(input: {
  organization_id?: string;
  clinic_id?: string;
  patient_id: string;
  doctor_id: string;
  appointment_id?: string | null;
  source?: MedicalVisit["source"];
  chief_complaint?: string | null;
  notes?: string | null;
}) {
  const links = requireVisitLinks(input);
  if (input.appointment_id) {
    const existing = store().find(
      (v) => v.appointment_id === input.appointment_id && v.status === "draft",
    );
    if (existing) return existing;
  }
  const stamps = touchTimestamps();
  const visit: MedicalVisit = {
    id: uid("vis"),
    organization_id: links.organization_id,
    clinic_id: links.organization_id,
    patient_id: links.patient_id,
    doctor_id: links.doctor_id,
    appointment_id: input.appointment_id ?? null,
    source: input.source ?? (input.appointment_id ? "appointment" : "walk_in"),
    chief_complaint: input.chief_complaint ?? null,
    notes: input.notes ?? null,
    status: "draft",
    signed_at: null,
    signed_by: null,
    addenda: [],
    ...stamps,
  };
  store().unshift(visit);
  appendAuditLogServer({
    organization_id: visit.organization_id,
    actor_id: visit.doctor_id,
    actor_label: "API mock",
    action: "appointment.status_change",
    resource_type: "medical_visit",
    resource_id: visit.id,
    summary_ar: "فتح زيارة",
    summary_en: "Visit opened",
  });
  return visit;
}

export function updateVisitDraft(
  id: string,
  patch: { chief_complaint?: string | null; notes?: string | null },
) {
  const v = getVisit(id);
  if (v.status === "signed") {
    throw new SrsError("VISIT_LOCKED", "Visit is signed — use an addendum", 409);
  }
  if (patch.chief_complaint !== undefined) v.chief_complaint = patch.chief_complaint;
  if (patch.notes !== undefined) v.notes = patch.notes;
  v.updated_at = new Date().toISOString();
  return v;
}

export function signVisit(id: string, actorId?: string) {
  const v = getVisit(id);
  if (v.status === "signed") return v;
  v.status = "signed";
  v.signed_at = new Date().toISOString();
  v.signed_by = actorId ?? v.doctor_id;
  v.updated_at = v.signed_at;
  appendAuditLogServer({
    organization_id: v.organization_id,
    actor_id: v.signed_by,
    actor_label: "API mock",
    action: "appointment.status_change",
    resource_type: "medical_visit",
    resource_id: v.id,
    summary_ar: "توقيع وقفل الزيارة",
    summary_en: "Visit signed/locked",
  });
  return v;
}

export function addVisitAddendum(
  id: string,
  input: { body: string; reason: string; created_by?: string },
) {
  const v = getVisit(id);
  if (v.status !== "signed") {
    throw new SrsError("VALIDATION_ERROR", "Addenda only allowed on signed visits", 422);
  }
  if (!input.body.trim() || !input.reason.trim()) {
    throw new SrsError("VALIDATION_ERROR", "Addendum body and reason are required", 422);
  }
  const addendum: VisitAddendum = {
    id: uid("add"),
    body: input.body.trim(),
    reason: input.reason.trim(),
    created_by: input.created_by ?? v.doctor_id,
    created_at: new Date().toISOString(),
  };
  v.addenda.push(addendum);
  v.updated_at = addendum.created_at;
  appendAuditLogServer({
    organization_id: v.organization_id,
    actor_id: addendum.created_by,
    actor_label: "API mock",
    action: "appointment.status_change",
    resource_type: "medical_visit_addendum",
    resource_id: addendum.id,
    summary_ar: "ملحق تصحيح على زيارة موقعة",
    summary_en: "Addendum on signed visit",
  });
  return v;
}

export function ensureVisitForAppointment(
  apt: {
    id: string;
    clinic_id: string;
    patient_id: string;
    doctor_id: string | null;
  },
  opts: { createIfMissing: boolean },
) {
  const existing = store().find((v) => v.appointment_id === apt.id);
  if (existing) return existing;
  if (!opts.createIfMissing) return null;
  if (!apt.doctor_id) return null;
  return openVisit({
    clinic_id: apt.clinic_id,
    patient_id: apt.patient_id,
    doctor_id: apt.doctor_id,
    appointment_id: apt.id,
    source: "appointment",
  });
}

/** Seed helper for demos — ignore unused loadDb import warn by touching seed once. */
export function touchVisitSeed() {
  loadDb();
}
