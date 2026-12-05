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
  | "admin"
  | "branches"
  | "attendance"
  | "payroll"
  | "subscription_billing"
  | "privacy";

const ROLE_PERMISSIONS: Record<MemberRole, Permission[]> = {
  owner: [
    "dashboard", "patients", "appointments", "calendar", "treatments", "procedures", "prescriptions",
    "invoices", "clinical_chart", "dental_chart", "consent_forms", "consultation", "files",
    "notifications", "reports", "team", "settings", "admin",
    "branches", "attendance", "payroll", "subscription_billing", "privacy",
  ],
  // Doctors need invoices for treatment→bill flow (Dentrix/Open Dental parity)
  doctor: [
    "dashboard", "patients", "appointments", "calendar", "treatments", "procedures", "prescriptions",
    "invoices", "clinical_chart", "dental_chart", "consent_forms", "consultation", "files",
    "notifications", "reports", "privacy",
  ],
  receptionist: [
    "dashboard", "patients", "appointments", "calendar", "consent_forms", "notifications",
    "files", "invoices", "attendance", "privacy",
  ],
  accountant: [
    "dashboard", "patients", "invoices", "reports", "notifications",
    "payroll", "subscription_billing",
  ],
};

/**
 * When membership.role is missing (stale session / incomplete seed), fall back
 * to owner so the sidebar never blanks in demo. Production should always have a role.
 */
export function effectiveRole(role: MemberRole | undefined | null, hasClinic: boolean): MemberRole | undefined {
  if (role) return role;
  if (hasClinic) return "owner";
  return undefined;
}

export function canAccess(role: MemberRole | undefined, permission: Permission): boolean {
  if (!role) return false;
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function getPermissions(role: MemberRole): Permission[] {
  return ROLE_PERMISSIONS[role] ?? [];
}
