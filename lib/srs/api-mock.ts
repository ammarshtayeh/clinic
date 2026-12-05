/**
 * Server/client mock accessors for /api/v1 — uses in-memory seed on server,
 * localStorage-backed mock on client. Never touches Postgres/Supabase.
 */

import { loadDb, saveDb, uid, CLINIC_ID, DOCTOR_ID } from "@/lib/mock/seed";
import { SrsError } from "@/lib/srs/errors";
import { hasAppointmentSlotConflict, softDeletePatch, touchTimestamps } from "@/lib/srs/integrity";
import { assertAppointmentTransition } from "@/lib/srs/appointment-transitions";
import { appendAuditLogServer } from "@/lib/srs/audit";
import type { AppointmentStatus } from "@/lib/types/database";
import {
  getVisit,
  listVisits,
  openVisit,
  signVisit,
  addVisitAddendum,
  ensureVisitForAppointment,
} from "@/lib/srs/visits";

export function getMockOrganizations() {
  const db = loadDb();
  return db.clinics.map((c) => ({
    id: c.id,
    organization_id: c.id,
    name: c.name,
    specialty: c.specialty,
    is_active: c.is_active,
    subscription_status: c.subscription_status,
    created_at: c.created_at,
    updated_at: (c as { updated_at?: string }).updated_at ?? c.created_at,
  }));
}

export function getMockOrganization(id: string) {
  const org = getMockOrganizations().find((o) => o.id === id);
  if (!org) throw new SrsError("RESOURCE_NOT_FOUND", "Organization not found", 404);
  return org;
}

export function getMockMembers(organizationId: string) {
  const db = loadDb();
  return db.clinic_members
    .filter((m) => m.clinic_id === organizationId && m.is_active)
    .map((m) => {
      const profile = db.profiles.find((p) => p.id === m.user_id);
      return {
        id: m.id,
        organization_id: m.clinic_id,
        user_id: m.user_id,
        role: m.role,
        full_name: profile?.full_name ?? "",
        is_active: m.is_active,
      };
    });
}

export function listMockAppointments(organizationId?: string) {
  const db = loadDb();
  return db.appointments
    .filter((a) => !organizationId || a.clinic_id === organizationId)
    .filter((a) => a.status !== "cancelled" || true)
    .map((a) => ({
      ...a,
      organization_id: a.clinic_id,
    }));
}

export function createMockAppointment(input: {
  organization_id?: string;
  clinic_id?: string;
  patient_id: string;
  doctor_id?: string | null;
  appointment_date: string;
  start_time: string;
  notes?: string | null;
}) {
  const db = loadDb();
  const organization_id = input.organization_id ?? input.clinic_id ?? CLINIC_ID;
  const doctor_id = input.doctor_id ?? DOCTOR_ID;
  const patient = db.patients.find((p) => p.id === input.patient_id && p.clinic_id === organization_id);
  if (!patient) throw new SrsError("RESOURCE_NOT_FOUND", "Patient not found in organization", 404);

  const candidate = {
    doctor_id,
    appointment_date: input.appointment_date,
    start_time: input.start_time,
  };
  if (hasAppointmentSlotConflict(db.appointments, candidate)) {
    throw new SrsError(
      "APPOINTMENT_SLOT_UNAVAILABLE",
      "This appointment slot is already booked",
      409,
    );
  }

  const stamps = touchTimestamps();
  const row = {
    id: uid("apt"),
    clinic_id: organization_id,
    patient_id: input.patient_id,
    doctor_id,
    appointment_date: input.appointment_date,
    start_time: input.start_time,
    end_time: null as string | null,
    status: "scheduled" as const,
    notes: input.notes ?? null,
    ...stamps,
  };
  db.appointments.push(row);
  saveDb(db);
  appendAuditLogServer({
    organization_id,
    actor_id: doctor_id,
    actor_label: "API mock",
    action: "appointment.create",
    resource_type: "appointment",
    resource_id: row.id,
    summary_ar: "إنشاء موعد",
    summary_en: "Appointment created",
  });
  return { ...row, organization_id };
}

export function updateMockAppointmentStatus(
  id: string,
  status: AppointmentStatus,
  opts?: { reason?: string; skipVisitGate?: boolean },
) {
  const db = loadDb();
  const row = db.appointments.find((a) => a.id === id);
  if (!row) throw new SrsError("RESOURCE_NOT_FOUND", "Appointment not found", 404);
  assertAppointmentTransition(row.status as AppointmentStatus, status);

  if (status === "cancelled") {
    const reason = opts?.reason?.trim() || "cancelled";
    row.notes = [row.notes, `Cancel: ${reason}`].filter(Boolean).join(" · ");
  }

  if (status === "completed" && !opts?.skipVisitGate) {
    const visit = ensureVisitForAppointment(row, { createIfMissing: false });
    if (!visit || visit.status !== "signed") {
      throw new SrsError(
        "VALIDATION_ERROR",
        "Complete requires a signed visit — open and sign the visit first",
        422,
        [{ field: "visit", issue: "not_signed" }],
      );
    }
  }

  if (status === "in_progress") {
    ensureVisitForAppointment(row, { createIfMissing: true });
  }

  row.status = status;
  (row as { updated_at?: string }).updated_at = new Date().toISOString();
  saveDb(db);
  appendAuditLogServer({
    organization_id: row.clinic_id,
    actor_id: null,
    actor_label: "API mock",
    action:
      status === "cancelled"
        ? "appointment.cancel"
        : status === "confirmed"
          ? "appointment.confirm"
          : "appointment.status_change",
    resource_type: "appointment",
    resource_id: id,
    summary_ar: `تحديث حالة الموعد → ${status}`,
    summary_en: `Appointment status → ${status}`,
  });
  return { ...row, organization_id: row.clinic_id };
}

export function rescheduleMockAppointment(
  id: string,
  input: { appointment_date: string; start_time: string; reason?: string },
) {
  const db = loadDb();
  const row = db.appointments.find((a) => a.id === id);
  if (!row) throw new SrsError("RESOURCE_NOT_FOUND", "Appointment not found", 404);
  assertAppointmentTransition(row.status as AppointmentStatus, "rescheduled");

  const doctor_id = row.doctor_id;
  if (
    hasAppointmentSlotConflict(db.appointments, {
      id,
      doctor_id,
      appointment_date: input.appointment_date,
      start_time: input.start_time,
    })
  ) {
    throw new SrsError("APPOINTMENT_SLOT_UNAVAILABLE", "New slot unavailable", 409);
  }

  const stamps = touchTimestamps();
  const newRow = {
    id: uid("apt"),
    clinic_id: row.clinic_id,
    patient_id: row.patient_id,
    doctor_id: row.doctor_id,
    appointment_date: input.appointment_date,
    start_time: input.start_time,
    end_time: null as string | null,
    status: "scheduled" as const,
    notes: input.reason
      ? `Rescheduled from ${row.id}: ${input.reason}`
      : `Rescheduled from ${row.id}`,
    ...stamps,
  };
  row.status = "rescheduled";
  (row as { updated_at?: string }).updated_at = new Date().toISOString();
  db.appointments.push(newRow);
  saveDb(db);
  appendAuditLogServer({
    organization_id: row.clinic_id,
    actor_id: null,
    actor_label: "API mock",
    action: "appointment.status_change",
    resource_type: "appointment",
    resource_id: newRow.id,
    summary_ar: `إعادة جدولة من ${row.id}`,
    summary_en: `Rescheduled from ${row.id}`,
  });
  return { previous: { ...row, organization_id: row.clinic_id }, appointment: { ...newRow, organization_id: newRow.clinic_id } };
}

export {
  getVisit,
  listVisits,
  openVisit,
  signVisit,
  addVisitAddendum,
  ensureVisitForAppointment,
};

export function softDeleteMockPatient(id: string) {
  const db = loadDb();
  const row = db.patients.find((p) => p.id === id);
  if (!row) throw new SrsError("RESOURCE_NOT_FOUND", "Patient not found", 404);
  Object.assign(row, softDeletePatch());
  saveDb(db);
  return row;
}

export function listMockPrescriptions(organizationId?: string) {
  const db = loadDb();
  return db.prescriptions
    .filter((p) => !organizationId || p.clinic_id === organizationId)
    .map((p) => ({ ...p, organization_id: p.clinic_id }));
}

export function medicalRecordSummary(patientId: string) {
  const db = loadDb();
  const patient = db.patients.find((p) => p.id === patientId);
  if (!patient || patient.is_active === false) {
    throw new SrsError("RESOURCE_NOT_FOUND", "Patient not found", 404);
  }
  return {
    patient: { ...patient, organization_id: patient.clinic_id },
    appointments: db.appointments.filter((a) => a.patient_id === patientId),
    treatments: db.treatments.filter((t) => t.patient_id === patientId),
    prescriptions: db.prescriptions.filter((p) => p.patient_id === patientId),
    invoices: db.invoices.filter((i) => i.patient_id === patientId),
  };
}
