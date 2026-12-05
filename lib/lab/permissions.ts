import type { LabModuleId, LabStaffRole } from "@/lib/lab/types";

export const ROLE_MODULES: Record<LabStaffRole, LabModuleId[]> = {
  manager: ["dashboard", "patients", "orders", "samples", "results", "quality", "reports", "billing", "inventory", "staff", "facilities", "settings"],
  lab_tech: ["dashboard", "orders", "samples", "results", "quality", "reports", "inventory"],
  receptionist: ["dashboard", "patients", "orders", "samples", "billing", "reports"],
  pathologist: ["dashboard", "orders", "samples", "results", "quality", "reports"],
  referring_doctor: ["dashboard", "patients", "orders", "results", "reports"],
};

export function canAccessModule(role: LabStaffRole, module: LabModuleId): boolean {
  return ROLE_MODULES[role]?.includes(module) ?? false;
}

export function canSignOffResults(role: LabStaffRole): boolean {
  return role === "pathologist" || role === "manager";
}

export function canValidateQc(role: LabStaffRole): boolean {
  return role === "lab_tech" || role === "pathologist" || role === "manager";
}

export function canManageBilling(role: LabStaffRole): boolean {
  return role === "manager" || role === "receptionist";
}

export function canManageInventory(role: LabStaffRole): boolean {
  return role === "manager" || role === "lab_tech";
}

export function canManageStaff(role: LabStaffRole): boolean {
  return role === "manager";
}
