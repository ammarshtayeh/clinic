/** Machine-readable SRS frontend compliance checklist (no DB). */

export type ComplianceStatus = "done" | "partial" | "blocked_no_db" | "n_a";

export interface ComplianceItem {
  id: string;
  srs: string;
  title: string;
  status: ComplianceStatus;
  note: string;
}

export const SRS_FRONTEND_COMPLIANCE: ComplianceItem[] = [
  {
    id: "patient-not-user",
    srs: "§12 / §14",
    title: "Patient cannot create account or login",
    status: "done",
    note: "Staff-only auth; patient is a record managed by facilities",
  },
  {
    id: "staff-patient-file",
    srs: "§12",
    title: "Staff can create and search patient files",
    status: "done",
    note: "Clinic patients UI + mock store",
  },
  {
    id: "clinic-manage",
    srs: "§12",
    title: "Clinic manages doctors, appointments, visits",
    status: "done",
    note: "Team + appointments + clinical chart portals",
  },
  {
    id: "no-double-book",
    srs: "§12",
    title: "System prevents booking the same slot twice",
    status: "done",
    note: "Mock integrity + /api/v1 + appointment forms",
  },
  {
    id: "lab-pipeline",
    srs: "§12",
    title: "Lab tracks sample from order to approved result",
    status: "done",
    note: "Lab mock store worklist + approve gate",
  },
  {
    id: "lab-unapproved-hidden",
    srs: "§12",
    title: "Unapproved results hidden from unauthorized views",
    status: "done",
    note: "UI/API filter until approved/signed_off/released",
  },
  {
    id: "pharmacy-stock",
    srs: "§12",
    title: "Pharmacy inventory auto-updates after dispense",
    status: "done",
    note: "createSale decrements qty; INSUFFICIENT_STOCK on shortfall",
  },
  {
    id: "rbac-ui",
    srs: "§12",
    title: "Permissions work on UI (API mock mirrors)",
    status: "partial",
    note: "UI role gates exist; full API RBAC needs real backend (blocked)",
  },
  {
    id: "role-dashboards",
    srs: "§12",
    title: "Distinct dashboard per account type",
    status: "done",
    note: "Clinic roles + lab + pharmacy + admin shells",
  },
  {
    id: "audit-log",
    srs: "§12",
    title: "Sensitive actions recorded in AuditLog",
    status: "done",
    note: "Mock localStorage + server memory for /api/v1",
  },
  {
    id: "i18n-rtl",
    srs: "§12",
    title: "Arabic RTL and English LTR",
    status: "done",
    note: "Correct directionality (SRS OCR had LTR/RTL swapped)",
  },
  {
    id: "api-v1",
    srs: "§10",
    title: "/api/v1 versioned endpoints",
    status: "done",
    note: "Mock Next route handlers only — not Django",
  },
  {
    id: "error-codes",
    srs: "§11",
    title: "Unified error envelope with codes",
    status: "done",
    note: "lib/srs/errors.ts used by /api/v1",
  },
  {
    id: "django-backend",
    srs: "§9",
    title: "Django REST + Postgres + Redis + Celery",
    status: "blocked_no_db",
    note: "Forbidden by no-database constraint",
  },
  {
    id: "org-db-isolation",
    srs: "§8",
    title: "Real organization_id DB isolation / RLS",
    status: "blocked_no_db",
    note: "Emulated via clinic_id alias in mock API only",
  },
  {
    id: "background-jobs",
    srs: "§7–9",
    title: "Celery background jobs for notifications/reports",
    status: "blocked_no_db",
    note: "No Redis/Celery under constraint",
  },
  {
    id: "s3-storage",
    srs: "§9",
    title: "S3-compatible file storage",
    status: "blocked_no_db",
    note: "Files remain mock/local UI",
  },
];
