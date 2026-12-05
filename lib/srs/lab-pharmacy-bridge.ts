/**
 * Lab/pharmacy SRS bridges for /api/v1 — in-memory seeds only (no DB).
 * Avoid importing "use client" store modules from route handlers.
 */

import { SrsError } from "@/lib/srs/errors";
import { appendAuditLogServer } from "@/lib/srs/audit";

type LabResultStatus = "draft" | "entered" | "validated" | "signed_off" | "released" | "amended";

interface MemLabResult {
  id: string;
  order_id: string;
  sample_id: string | null;
  test_code: string;
  status: LabResultStatus;
  value: string;
  approved: boolean;
  entered_by?: string;
  signed_off_by?: string;
}

interface MemOrder {
  id: string;
  order_number: string;
  patient_id: string;
  status: string;
}

interface MemSample {
  id: string;
  order_id: string;
  barcode: string;
  status: string;
}

interface MemDrug {
  id: string;
  name_ar: string;
  name_en: string;
  qty: number;
  reorder_at: number;
  sell_price: number;
  is_active: boolean;
}

const labOrders: MemOrder[] = [
  { id: "lo-001", order_number: "ORD-2401", patient_id: "lp-001", status: "completed" },
  { id: "lo-002", order_number: "ORD-2402", patient_id: "lp-002", status: "processing" },
];

const labSamples: MemSample[] = [
  { id: "lsamp-001", order_id: "lo-001", barcode: "NXL24000001", status: "accepted" },
  { id: "lsamp-002", order_id: "lo-002", barcode: "NXL24000002", status: "collected" },
];

const labResults: MemLabResult[] = [
  {
    id: "lr-001", order_id: "lo-001", sample_id: "lsamp-001", test_code: "CBC",
    status: "released", value: "WNL", approved: true, entered_by: "lab-tech-1", signed_off_by: "lab-sup-1",
  },
  {
    id: "lr-002", order_id: "lo-002", sample_id: "lsamp-002", test_code: "GLU",
    status: "entered", value: "118", approved: false, entered_by: "lab-tech-1",
  },
];

/** Mock lab org setting — four-eyes on by default. */
let allowSameUserApprove = false;

export function setLabAllowSameUserApprove(value: boolean) {
  allowSameUserApprove = value;
}

export function getLabAllowSameUserApprove() {
  return allowSameUserApprove;
}

const drugs: MemDrug[] = [
  { id: "d-001", name_ar: "أموكسيسيلين 500mg", name_en: "Amoxicillin 500mg", qty: 48, reorder_at: 15, sell_price: 22, is_active: true },
  { id: "d-004", name_ar: "باراسيتامول 500mg", name_en: "Paracetamol 500mg", qty: 120, reorder_at: 30, sell_price: 7, is_active: true },
  { id: "d-005", name_ar: "ميتفورمين 850mg", name_en: "Metformin 850mg", qty: 8, reorder_at: 12, sell_price: 18, is_active: true },
];

const APPROVED: LabResultStatus[] = ["validated", "signed_off", "released"];

export function listLabOrders() {
  return labOrders;
}

export function listLabSamples() {
  return labSamples;
}

/** SRS: unapproved results hidden unless all=true (authorized). */
export function listLabResults(opts?: { all?: boolean }) {
  if (opts?.all) return labResults;
  return labResults.filter((r) => r.approved || APPROVED.includes(r.status));
}

export function approveLabResult(id: string, actorId = "api-approver") {
  const row = labResults.find((r) => r.id === id);
  if (!row) throw new SrsError("RESOURCE_NOT_FOUND", "Result not found", 404);
  if (!allowSameUserApprove && row.entered_by && row.entered_by === actorId) {
    throw new SrsError(
      "FORBIDDEN",
      "Four-eyes: approver must differ from enterer (enable allow_same_user_approve to override)",
      403,
      [{ field: "approver", issue: "same_as_enterer" }],
    );
  }
  row.status = "signed_off";
  row.approved = true;
  row.signed_off_by = actorId;
  appendAuditLogServer({
    organization_id: "lab-mock",
    actor_id: actorId,
    actor_label: "API mock",
    action: "lab.result_approve",
    resource_type: "lab_result",
    resource_id: id,
    summary_ar: "اعتماد نتيجة مختبر",
    summary_en: "Lab result approved",
  });
  return row;
}

export function listMedicines() {
  return drugs.filter((d) => d.is_active);
}

export function listInventory() {
  return drugs.map((d) => ({
    drug_id: d.id,
    name_ar: d.name_ar,
    name_en: d.name_en,
    qty: d.qty,
    reorder_at: d.reorder_at,
    low: d.qty <= d.reorder_at,
  }));
}

export function dispensePrescription(prescriptionId: string, lines: { drug_id: string; qty: number }[]) {
  if (!prescriptionId) throw new SrsError("INVALID_PRESCRIPTION", "Prescription id required");
  if (!lines?.length) throw new SrsError("VALIDATION_ERROR", "No dispense lines");

  for (const line of lines) {
    const drug = drugs.find((d) => d.id === line.drug_id);
    if (!drug) throw new SrsError("RESOURCE_NOT_FOUND", `Medicine ${line.drug_id} not found`, 404);
    if (drug.qty < line.qty) {
      throw new SrsError("INSUFFICIENT_STOCK", `Insufficient stock for ${drug.name_en}`, 409, {
        drug_id: drug.id,
        available: drug.qty,
        requested: line.qty,
      });
    }
  }

  for (const line of lines) {
    const drug = drugs.find((d) => d.id === line.drug_id)!;
    drug.qty -= line.qty;
  }

  const saleId = `sale-${Date.now()}`;
  appendAuditLogServer({
    organization_id: "pharmacy-mock",
    actor_id: null,
    actor_label: "API mock",
    action: "pharmacy.dispense",
    resource_type: "prescription",
    resource_id: prescriptionId,
    summary_ar: "صرف وصفة وتحديث المخزون",
    summary_en: "Prescription dispensed; inventory updated",
    meta: { sale_id: saleId, lines },
  });

  return { sale_id: saleId, prescription_id: prescriptionId, inventory: listInventory() };
}
