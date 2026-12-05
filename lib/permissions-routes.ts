import type { Permission } from "@/lib/permissions";

/** Map dashboard pathname prefixes to required permission. Longer prefixes first. */
const ROUTES: { prefix: string; permission: Permission }[] = [
  { prefix: "/appointments/calendar", permission: "calendar" },
  { prefix: "/appointments", permission: "appointments" },
  { prefix: "/dental-chart", permission: "dental_chart" },
  { prefix: "/clinical-chart", permission: "clinical_chart" },
  { prefix: "/consent-forms", permission: "consent_forms" },
  { prefix: "/consultation", permission: "consultation" },
  { prefix: "/prescriptions", permission: "prescriptions" },
  { prefix: "/procedures", permission: "procedures" },
  { prefix: "/treatments", permission: "treatments" },
  { prefix: "/invoices", permission: "invoices" },
  { prefix: "/patients", permission: "patients" },
  { prefix: "/notifications", permission: "notifications" },
  { prefix: "/reports/staff", permission: "reports" },
  { prefix: "/reports", permission: "reports" },
  { prefix: "/files", permission: "files" },
  { prefix: "/team", permission: "team" },
  { prefix: "/branches", permission: "branches" },
  { prefix: "/attendance", permission: "attendance" },
  { prefix: "/payroll", permission: "payroll" },
  { prefix: "/subscription", permission: "subscription_billing" },
  { prefix: "/privacy", permission: "privacy" },
  { prefix: "/settings", permission: "settings" },
  { prefix: "/admin", permission: "admin" },
  { prefix: "/dashboard", permission: "dashboard" },
  { prefix: "/welcome", permission: "dashboard" },
  { prefix: "/onboarding", permission: "settings" },
];

export function permissionForPath(pathname: string): Permission | null {
  const hit = ROUTES.find((r) => pathname === r.prefix || pathname.startsWith(`${r.prefix}/`));
  return hit?.permission ?? null;
}
