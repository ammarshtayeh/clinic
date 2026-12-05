import type { MemberRole } from "@/lib/types/database";

export type Permission =
  | "dashboard"
  | "patients"
  | "appointments"
  | "calendar"
  | "treatments"
  | "procedures"
  | "prescriptions"
  | "invoices"
  | "clinical_chart"
  | "dental_chart" // alias for backward compatibility
  | "consent_forms"
  | "consultation"
  | "files"
  | "notifications"
  | "reports"
  | "team"
  | "settings"
  | "admin";

const ROLE_PERMISSIONS: Record<MemberRole, Permission[]> = {
  owner: ["dashboard", "patients", "appointments", "calendar", "treatments", "procedures", "prescriptions", "invoices", "clinical_chart", "dental_chart", "consent_forms", "consultation", "files", "notifications", "reports", "team", "settings", "admin"],
  doctor: ["dashboard", "patients", "appointments", "calendar", "treatments", "procedures", "prescriptions", "clinical_chart", "dental_chart", "consent_forms", "consultation", "files", "notifications", "reports"],
  receptionist: ["dashboard", "patients", "appointments", "calendar", "consent_forms", "notifications", "files", "invoices"],
  accountant: ["dashboard", "patients", "invoices", "reports", "notifications"],
};

export function canAccess(role: MemberRole | undefined, permission: Permission): boolean {
  if (!role) return false;
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function getPermissions(role: MemberRole): Permission[] {
  return ROLE_PERMISSIONS[role] ?? [];
}
