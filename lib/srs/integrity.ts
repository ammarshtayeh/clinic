/**
 * SRS §8 data-integrity rules — enforced in mock/UI only (no database).
 * `organization_id` is an API alias for clinic_id / facility scope.
 */

export type OrganizationId = string;

export function asOrganizationId(clinicOrOrgId: string | null | undefined): OrganizationId | null {
  if (!clinicOrOrgId) return null;
  return clinicOrOrgId;
}

export function requireOrganization(id: string | null | undefined): OrganizationId {
  const org = asOrganizationId(id);
  if (!org) throw new Error("organization_id is required");
  return org;
}

export function requirePatientLink(patientId: string | null | undefined) {
  if (!patientId) throw new Error("Medical record must link to a patient");
  return patientId;
}

export function requireVisitLinks(input: {
  patient_id?: string | null;
  doctor_id?: string | null;
  organization_id?: string | null;
  clinic_id?: string | null;
}) {
  requirePatientLink(input.patient_id);
  const org = requireOrganization(input.organization_id ?? input.clinic_id);
  if (!input.doctor_id) throw new Error("Visit must link to a doctor and facility");
  return { organization_id: org, patient_id: input.patient_id!, doctor_id: input.doctor_id };
}

export function requirePrescriptionLinks(input: {
  patient_id?: string | null;
  doctor_id?: string | null;
  organization_id?: string | null;
  clinic_id?: string | null;
}) {
  requirePatientLink(input.patient_id);
  if (!input.doctor_id) throw new Error("Prescription must link to a doctor and patient");
  return {
    organization_id: requireOrganization(input.organization_id ?? input.clinic_id),
    patient_id: input.patient_id!,
    doctor_id: input.doctor_id,
  };
}

export function requireLabResultLinks(input: {
  order_id?: string | null;
  sample_id?: string | null;
}) {
  if (!input.order_id) throw new Error("Lab result must link to an order");
  return { order_id: input.order_id, sample_id: input.sample_id ?? null };
}

export function requireDispenseSource(input: {
  prescription_id?: string | null;
  sale_id?: string | null;
}) {
  if (!input.prescription_id && !input.sale_id) {
    throw new Error("Dispense must link to a prescription or a sale");
  }
  return input;
}

/** Soft-hide medical rows — never hard-delete without policy (SRS §8). */
export function softDeletePatch(now = new Date().toISOString()) {
  return { is_active: false, deleted_at: now, updated_at: now };
}

export function touchTimestamps(existing?: { created_at?: string }) {
  const now = new Date().toISOString();
  return {
    created_at: existing?.created_at ?? now,
    updated_at: now,
  };
}

/**
 * Same doctor + date + start_time → conflict (SRS acceptance: no double booking).
 */
export function hasAppointmentSlotConflict(
  existing: Array<{
    id?: string;
    doctor_id?: string | null;
    appointment_date: string;
    start_time: string;
    status?: string;
  }>,
  candidate: {
    id?: string;
    doctor_id?: string | null;
    appointment_date: string;
    start_time: string;
  },
): boolean {
  if (!candidate.doctor_id) return false;
  const start = candidate.start_time.slice(0, 5);
  return existing.some((a) => {
    if (candidate.id && a.id === candidate.id) return false;
    if (a.status === "cancelled" || a.status === "no_show" || a.status === "rescheduled") return false;
    if (a.doctor_id !== candidate.doctor_id) return false;
    if (a.appointment_date !== candidate.appointment_date) return false;
    return (a.start_time ?? "").slice(0, 5) === start;
  });
}
