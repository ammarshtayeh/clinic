/** Portal routing & path helpers */

export type Portal = "clinic" | "admin" | "lab";

export const CLINIC_PUBLIC_PATHS = [
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
];

export const ADMIN_PUBLIC_PATHS = ["/admin/login"];

/** Lab product — parallel URL island under /lab (does not overlap clinic paths). */
export const LAB_PUBLIC_PATHS = ["/lab/login"];

export const LAB_PROTECTED_PREFIXES = [
  "/lab",
  "/lab/dashboard",
  "/lab/patients",
  "/lab/orders",
  "/lab/results",
  "/lab/billing",
  "/lab/inventory",
  "/lab/staff",
  "/lab/facilities",
  "/lab/settings",
];

export const CLINIC_PROTECTED_PREFIXES = [
  "/dashboard",
  "/patients",
  "/appointments",
  "/treatments",
  "/procedures",
  "/prescriptions",
  "/invoices",
  "/dental-chart",
  "/clinical-chart",
  "/consent-forms",
  "/consultation",
  "/files",
  "/notifications",
  "/onboarding",
  "/reports",
  "/team",
  "/settings",
  "/welcome",
];

export function isClinicProtected(pathname: string): boolean {
  // Never treat /lab/* as clinic routes (e.g. /lab/patients ≠ /patients)
  if (pathname === "/lab" || pathname.startsWith("/lab/")) return false;
  return CLINIC_PROTECTED_PREFIXES.some((p) => pathname === p || pathname.startsWith(p + "/"));
}

export function isLabProtected(pathname: string): boolean {
  if (LAB_PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(p + "/"))) return false;
  return pathname === "/lab" || pathname.startsWith("/lab/");
}

export function isAdminProtected(pathname: string): boolean {
  return pathname === "/admin" || (pathname.startsWith("/admin/") && !pathname.startsWith("/admin/login"));
}

export function isPublicPath(pathname: string): boolean {
  if (pathname === "/") return true;
  if (CLINIC_PUBLIC_PATHS.some((p) => pathname.startsWith(p))) return true;
  if (ADMIN_PUBLIC_PATHS.some((p) => pathname.startsWith(p))) return true;
  if (LAB_PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(p + "/"))) return true;
  if (pathname.startsWith("/auth")) return true;
  if (pathname.startsWith("/api")) return true;
  return false;
}
