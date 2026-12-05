import type { LabResult, LabStaffRole } from "@/lib/lab/types";

const PUBLIC_STATUSES = new Set(["signed_off", "released"]);

/** SRS §12 — unapproved results hidden from unauthorized roles (referring doctors). */
export function canSeeUnapprovedLabResults(role: LabStaffRole | null | undefined): boolean {
  if (!role) return false;
  return role === "manager" || role === "lab_tech" || role === "pathologist";
}

export function filterLabResultsForRole(
  results: LabResult[],
  role: LabStaffRole | null | undefined,
): LabResult[] {
  if (canSeeUnapprovedLabResults(role)) return results;
  return results.filter((r) => PUBLIC_STATUSES.has(r.status));
}

export function isLabResultReleased(r: LabResult): boolean {
  return PUBLIC_STATUSES.has(r.status);
}
