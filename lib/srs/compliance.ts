/** Machine-readable SRS v2.0 frontend compliance checklist (no DB). */

export type ComplianceStatus = "done" | "partial" | "blocked_no_db" | "n_a";

export interface ComplianceItem {
  id: string;
  srs: string;
  title: string;
  status: ComplianceStatus;
  note: string;
}

export const SRS_FRONTEND_COMPLIANCE: ComplianceItem[] = [
  // —— Acceptance criteria AC-01..AC-19 ——
  {
    id: "ac-01",
    srs: "AC-01 / FR-AUTH-09",
    title: "Patient cannot create account or login",
    status: "done",
    note: "Staff-only auth; no patient portal",
  },
  {
    id: "ac-02",
    srs: "AC-02 / FR-PAT",
    title: "Staff create/search patient files",
    status: "done",
    note: "Clinic + pharmacy patient UIs on mock stores",
  },
  {
    id: "ac-03",
    srs: "AC-03",
    title: "Clinic manages doctors, appointments, visits",
    status: "done",
    note: "Team + appointments + medical-visits mock Sign/Lock",
  },
  {
    id: "ac-04",
    srs: "AC-04 / FR-APT-02",
    title: "Double-book prevention → APPOINTMENT_SLOT_UNAVAILABLE",
    status: "done",
    note: "Mock integrity + /api/v1 (not DB exclusion constraint)",
  },
  {
    id: "ac-05",
    srs: "AC-05 / FR-LAB-04",
    title: "Lab tracks sample order → approval",
    status: "done",
    note: "Lab mock worklist + chain statuses",
  },
  {
    id: "ac-06",
    srs: "AC-06 / FR-LAB-08",
    title: "Unapproved results hidden",
    status: "done",
    note: "UI + /api/v1 filter until approved",
  },
  {
    id: "ac-07",
    srs: "AC-07 / FR-PH",
    title: "Pharmacy medicines, stock, dispense",
    status: "done",
    note: "Pharmacy portal mock",
  },
  {
    id: "ac-08",
    srs: "AC-08 / FR-PH-04/09",
    title: "Stock decrements on dispense; FEFO + concurrent lock",
    status: "partial",
    note: "Qty decrements + INSUFFICIENT_STOCK; FEFO batches / row locks blocked_no_db",
  },
  {
    id: "ac-09",
    srs: "AC-09 / FR-RBAC-03",
    title: "Permissions on UI and API",
    status: "partial",
    note: "UI role gates + mock API checks; real API RBAC needs backend",
  },
  {
    id: "ac-10",
    srs: "AC-10 / FR-RBAC-05",
    title: "Distinct dashboard per account type",
    status: "done",
    note: "Clinic / lab / pharmacy / admin shells",
  },
  {
    id: "ac-11",
    srs: "AC-11 / FR-AUD",
    title: "Sensitive actions in append-only audit",
    status: "partial",
    note: "Mock localStorage + server memory; not durable append-only store",
  },
  {
    id: "ac-12",
    srs: "AC-12 / FR-I18N",
    title: "Arabic RTL and English LTR",
    status: "done",
    note: "Correct directionality",
  },
  {
    id: "ac-13",
    srs: "AC-13 / FR-WS-01/02",
    title: "Unified login → specialty/facility workspace",
    status: "done",
    note: "/login + /api/v1/auth/me Workspace Config",
  },
  {
    id: "ac-14",
    srs: "AC-14 / FR-WS-04",
    title: "Multi-membership pick + switch without re-login",
    status: "done",
    note: "/select-workspace + WorkspaceSwitcher + POST /auth/workspace",
  },
  {
    id: "ac-15",
    srs: "AC-15 / §6.3",
    title: "Cross-tenant isolation tests",
    status: "blocked_no_db",
    note: "Needs Postgres RLS + automated isolation suite",
  },
  {
    id: "ac-16",
    srs: "AC-16 / FR-VIS-06",
    title: "Signed visit locked; edits via addendum",
    status: "done",
    note: "Mock medical-visits sign + addenda → VISIT_LOCKED",
  },
  {
    id: "ac-17",
    srs: "AC-17 / FR-LAB-07",
    title: "Four-eyes lab approval",
    status: "done",
    note: "enterer ≠ approver unless allow_same_user_approve",
  },
  {
    id: "ac-18",
    srs: "AC-18 / FR-SUB-04",
    title: "Suspended org → read-only export, no delete",
    status: "partial",
    note: "ClinicBlocked for inactive; full subscription machine needs backend",
  },
  {
    id: "ac-19",
    srs: "AC-19 / FR-I18N-02",
    title: "Arabic Rx PDF print",
    status: "partial",
    note: "Print UIs exist; embedded Arabic PDF QA not fully covered",
  },

  // —— Foundation extras ——
  {
    id: "appt-machine",
    srs: "FR-APT-04 / §7.1",
    title: "Appointment state machine + rescheduled",
    status: "done",
    note: "lib/srs/appointment-transitions + check-in/reschedule API",
  },
  {
    id: "error-codes-v2",
    srs: "§10",
    title: "Expanded error codes + envelope",
    status: "done",
    note: "VISIT_LOCKED, RESULT_NOT_APPROVED, QUOTA_*, etc.",
  },
  {
    id: "api-v1",
    srs: "§9",
    title: "/api/v1 versioned mock endpoints",
    status: "done",
    note: "Next route handlers only — not Django",
  },

  // —— Explicitly blocked ——
  {
    id: "django-backend",
    srs: "§8",
    title: "Django REST + Postgres + Redis + Celery",
    status: "blocked_no_db",
    note: "Forbidden by no-database constraint",
  },
  {
    id: "org-db-isolation",
    srs: "§6.3",
    title: "Real organization_id DB isolation / RLS",
    status: "blocked_no_db",
    note: "Emulated via clinic_id alias in mock only",
  },
  {
    id: "background-jobs",
    srs: "FR-NOT / §8",
    title: "Celery background jobs for notifications/reports",
    status: "blocked_no_db",
    note: "No Redis/Celery under constraint",
  },
  {
    id: "fefo-batches",
    srs: "FR-PH-04",
    title: "InventoryBatches + FEFO atomic dispense",
    status: "blocked_no_db",
    note: "Deferred to later pharmacy slice / real DB",
  },
  {
    id: "specialty-json-schema",
    srs: "FR-SP-02",
    title: "Versioned JSON Schema form templates",
    status: "partial",
    note: "Specialty UIs exist; schema versioning not implemented",
  },
  {
    id: "s3-storage",
    srs: "§8",
    title: "S3-compatible file storage",
    status: "blocked_no_db",
    note: "Files remain mock/local UI",
  },
];

export function complianceSummary() {
  const counts = { done: 0, partial: 0, blocked_no_db: 0, n_a: 0 };
  for (const item of SRS_FRONTEND_COMPLIANCE) counts[item.status] += 1;
  return counts;
}
