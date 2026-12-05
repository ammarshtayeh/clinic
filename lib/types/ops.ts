/** Clinic operations: branches, attendance, payroll, platform billing, privacy */

export interface ClinicBranch {
  id: string;
  clinic_id: string;
  name: string;
  name_en: string | null;
  city: string | null;
  address: string | null;
  phone: string | null;
  manager_name: string | null;
  is_hq: boolean;
  is_active: boolean;
  created_at: string;
}

export type AttendanceStatus = "present" | "late" | "absent" | "leave" | "half_day";

export interface AttendanceRecord {
  id: string;
  clinic_id: string;
  branch_id: string | null;
  member_user_id: string;
  member_name: string;
  role_label: string;
  date: string;
  check_in: string | null;
  check_out: string | null;
  status: AttendanceStatus;
  hours: number;
  notes: string | null;
  created_at: string;
}

export interface PayrollRun {
  id: string;
  clinic_id: string;
  period: string; // YYYY-MM
  member_user_id: string;
  member_name: string;
  role_label: string;
  base_salary: number;
  days_present: number;
  days_absent: number;
  days_leave: number;
  overtime_hours: number;
  deductions: number;
  bonuses: number;
  net_pay: number;
  status: "draft" | "approved" | "paid";
  generated_at: string;
}

export interface StaffPerformanceReport {
  id: string;
  clinic_id: string;
  period: string; // YYYY-MM
  member_user_id: string;
  member_name: string;
  role_kind: "doctor" | "nurse" | "other";
  appointments: number;
  completed_treatments: number;
  revenue: number;
  patients_seen: number;
  avg_duration_min: number;
  notes: string | null;
  generated_at: string;
}

export type PlatformInvoiceStatus = "draft" | "issued" | "paid" | "overdue" | "void";

export interface PlatformInvoice {
  id: string;
  clinic_id: string;
  clinic_name: string;
  invoice_number: string;
  period: string;
  plan: string;
  seats: number;
  amount: number;
  status: PlatformInvoiceStatus;
  issued_at: string | null;
  due_at: string | null;
  paid_at: string | null;
  notes: string | null;
  created_at: string;
}

export interface PrivacyPolicy {
  id: string;
  clinic_id: string;
  version: string;
  title_ar: string;
  title_en: string;
  body_ar: string;
  body_en: string;
  is_active: boolean;
  published_at: string;
  created_at: string;
}

export type PrivacyConsentStatus = "pending" | "accepted" | "declined" | "withdrawn";

export interface PatientPrivacyConsent {
  id: string;
  clinic_id: string;
  patient_id: string;
  policy_id: string;
  policy_version: string;
  status: PrivacyConsentStatus;
  signed_at: string | null;
  signed_by_name: string | null;
  channel: "in_clinic" | "portal" | "paper";
  notes: string | null;
  created_at: string;
}

export interface ReferralLetter {
  id: string;
  clinic_id: string;
  patient_id: string;
  doctor_id: string | null;
  specialty_context: string;
  to_facility: string;
  to_doctor: string | null;
  reason: string;
  findings: string;
  urgency: "routine" | "urgent" | "emergent";
  created_at: string;
}

export interface ClinicalVoiceNote {
  id: string;
  clinic_id: string;
  patient_id: string;
  doctor_id: string | null;
  title: string;
  transcript: string;
  duration_sec: number;
  created_at: string;
}

export interface ProgressPhoto {
  id: string;
  clinic_id: string;
  patient_id: string;
  treatment_id: string | null;
  label: string;
  stage: "before" | "during" | "after";
  data_url: string;
  tooth_number: number | null;
  notes: string | null;
  created_at: string;
}

export interface EyeAnnotation {
  id: string;
  clinic_id: string;
  patient_id: string;
  exam_record_id: string | null;
  eye: "OD" | "OS" | "OU";
  image_data_url: string | null;
  paths_json: string;
  notes: string | null;
  created_at: string;
}
