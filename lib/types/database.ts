export type MemberRole = "owner" | "doctor" | "receptionist" | "accountant";
export type AppointmentStatus =
  | "scheduled"
  | "confirmed"
  | "checked_in"
  | "in_progress"
  | "completed"
  | "cancelled"
  | "no_show"
  | "rescheduled";
export type TreatmentStatus = "planned" | "in_progress" | "completed" | "cancelled";
export type InvoiceStatus = "draft" | "issued" | "paid" | "partial" | "void";
export type PaymentMethod = "cash" | "card" | "transfer" | "insurance" | "other";
export type ToothCondition = "healthy" | "cavity" | "filling" | "crown" | "root_canal" | "extraction" | "implant" | "missing" | "other";
export type PlanTier = "trial" | "basic" | "pro" | "enterprise";
export type SubscriptionStatus = "active" | "trialing" | "past_due" | "suspended" | "cancelled";
export type SpecialtyCode = "dental" | "cosmetic" | "ophthalmology" | "ent" | "dermatology";

export interface Profile {
  id: string;
  full_name: string;
  phone: string | null;
  avatar_url: string | null;
  is_super_admin: boolean;
  created_at: string;
}

export interface Clinic {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  city: string | null;
  owner_id: string;
  owner_name?: string | null;
  is_active: boolean;
  logo_url: string | null;
  created_at: string;
  plan: PlanTier;
  subscription_status: SubscriptionStatus;
  monthly_fee: number;
  next_billing_date: string | null;
  trial_ends_at: string | null;
  patients_count: number;
  staff_count: number;
  appointments_30d: number;
  last_active_at: string | null;
  seats_total: number;
  seats_used: number;
  specialty: SpecialtyCode;
}

export interface ClinicMember {
  id: string;
  clinic_id: string;
  user_id: string;
  role: MemberRole;
  is_active: boolean;
  profile?: Profile;
}

export interface Patient {
  id: string;
  clinic_id: string;
  file_number: string;
  full_name: string;
  phone: string | null;
  email: string | null;
  date_of_birth: string | null;
  gender: "male" | "female" | "other" | null;
  address: string | null;
  medical_notes: string | null;
  allergies: string | null;
  is_active: boolean;
  created_at: string;
}

export interface Appointment {
  id: string;
  clinic_id: string;
  patient_id: string;
  doctor_id: string | null;
  appointment_date: string;
  start_time: string;
  end_time: string | null;
  status: AppointmentStatus;
  notes: string | null;
  patient?: Patient;
  doctor?: Profile;
}

export interface Procedure {
  id: string;
  clinic_id: string;
  name_ar: string;
  name_en: string | null;
  price: number;
  duration_minutes: number;
  is_active: boolean;
}

export interface Treatment {
  id: string;
  clinic_id: string;
  patient_id: string;
  procedure_id: string | null;
  doctor_id: string | null;
  appointment_id: string | null;
  tooth_number: number | null;
  description: string | null;
  status: TreatmentStatus;
  treatment_date: string;
  cost: number;
  notes: string | null;
  patient?: Patient;
  procedure?: Procedure;
  doctor?: Profile;
}

export interface Invoice {
  id: string;
  clinic_id: string;
  patient_id: string;
  invoice_number: string;
  subtotal: number;
  discount: number;
  total: number;
  paid_amount: number;
  status: InvoiceStatus;
  notes: string | null;
  issued_at: string | null;
  created_at: string;
  patient?: Patient;
  items?: InvoiceItem[];
}

export interface InvoiceItem {
  id: string;
  invoice_id: string;
  description: string;
  quantity: number;
  unit_price: number;
  total: number;
}

export interface Payment {
  id: string;
  invoice_id: string;
  amount: number;
  method: PaymentMethod;
  reference: string | null;
  paid_at: string;
}

export interface ToothRecord {
  id: string;
  clinic_id: string;
  patient_id: string;
  tooth_number: number;
  condition: ToothCondition;
  surfaces: string | null;
  notes: string | null;
  recorded_at: string;
}

export type ClinicalRecordKind = "cosmetic_plan" | "eye_exam" | "ent_exam" | "derm_map";

export interface ClinicalRecord {
  id: string;
  clinic_id: string;
  patient_id: string;
  doctor_id: string | null;
  kind: ClinicalRecordKind;
  exam_date: string;
  data: Record<string, unknown>;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export type ConsentFormKind = "aesthetic" | "dental" | "ophthalmology" | "ent" | "general";

export interface ConsentForm {
  id: string;
  clinic_id: string;
  patient_id: string | null;
  doctor_id: string | null;
  form_kind: ConsentFormKind;
  title: string;
  data: Record<string, unknown>;
  signed_at: string | null;
  created_at: string;
}

export interface Prescription {
  id: string;
  clinic_id: string;
  patient_id: string;
  doctor_id: string | null;
  diagnosis: string | null;
  notes: string | null;
  items: PrescriptionItem[];
  issued_at: string;
  patient?: Patient;
  doctor?: Profile;
}

export interface PrescriptionItem {
  drug: string;
  dose: string;
  frequency: string;
  duration: string;
}

export interface AuditLog {
  id: string;
  clinic_id: string;
  user_id: string | null;
  action: string;
  entity_type: string | null;
  entity_id: string | null;
  details: Record<string, unknown> | null;
  created_at: string;
}

export interface Database {
  public: {
    Tables: {
      profiles: { Row: Profile; Insert: Record<string, unknown>; Update: Record<string, unknown> };
      clinics: { Row: Clinic; Insert: Record<string, unknown>; Update: Record<string, unknown> };
      clinic_members: { Row: ClinicMember; Insert: Record<string, unknown>; Update: Record<string, unknown> };
      patients: { Row: Patient; Insert: Record<string, unknown>; Update: Record<string, unknown> };
      appointments: { Row: Appointment; Insert: Record<string, unknown>; Update: Record<string, unknown> };
      procedures: { Row: Procedure; Insert: Record<string, unknown>; Update: Record<string, unknown> };
      treatments: { Row: Treatment; Insert: Record<string, unknown>; Update: Record<string, unknown> };
      invoices: { Row: Invoice; Insert: Record<string, unknown>; Update: Record<string, unknown> };
      invoice_items: { Row: InvoiceItem; Insert: Record<string, unknown>; Update: Record<string, unknown> };
      payments: { Row: Payment; Insert: Record<string, unknown>; Update: Record<string, unknown> };
      tooth_records: { Row: ToothRecord; Insert: Record<string, unknown>; Update: Record<string, unknown> };
      prescriptions: { Row: Prescription; Insert: Record<string, unknown>; Update: Record<string, unknown> };
      clinical_records: { Row: ClinicalRecord; Insert: Record<string, unknown>; Update: Record<string, unknown> };
      consent_forms: { Row: ConsentForm; Insert: Record<string, unknown>; Update: Record<string, unknown> };
      audit_logs: { Row: AuditLog; Insert: Record<string, unknown>; Update: Record<string, unknown> };
    };
    Functions: {
      generate_file_number: { Args: { p_clinic_id: string }; Returns: string };
      generate_invoice_number: { Args: { p_clinic_id: string }; Returns: string };
      seed_default_procedures: { Args: { p_clinic_id: string }; Returns: void };
    };
  };
}

export const ROLE_LABELS: Record<MemberRole, string> = {
  owner: "مالك العيادة",
  doctor: "طبيب",
  receptionist: "استقبال",
  accountant: "محاسب",
};

export const ROLE_LABELS_EN: Record<MemberRole, string> = {
  owner: "Clinic owner",
  doctor: "Doctor",
  receptionist: "Receptionist",
  accountant: "Accountant",
};

export function roleLabel(role: MemberRole, locale: "ar" | "en" = "ar") {
  return locale === "en" ? ROLE_LABELS_EN[role] : ROLE_LABELS[role];
}

export const APPOINTMENT_STATUS_LABELS: Record<AppointmentStatus, string> = {
  scheduled: "مجدول",
  confirmed: "مؤكد",
  checked_in: "وصل",
  in_progress: "جاري",
  completed: "مكتمل",
  cancelled: "ملغي",
  no_show: "لم يحضر",
  rescheduled: "أُعيدت جدولته",
};

export const APPOINTMENT_STATUS_LABELS_EN: Record<AppointmentStatus, string> = {
  scheduled: "Scheduled",
  confirmed: "Confirmed",
  checked_in: "Checked in",
  in_progress: "In progress",
  completed: "Completed",
  cancelled: "Cancelled",
  no_show: "No-show",
  rescheduled: "Rescheduled",
};

export function appointmentStatusLabel(status: AppointmentStatus, locale: "ar" | "en" = "ar") {
  return locale === "en" ? APPOINTMENT_STATUS_LABELS_EN[status] : APPOINTMENT_STATUS_LABELS[status];
}

export const INVOICE_STATUS_LABELS: Record<InvoiceStatus, string> = {
  draft: "مسودة",
  issued: "صادرة",
  paid: "مدفوعة",
  partial: "جزئية",
  void: "ملغاة",
};

export const INVOICE_STATUS_LABELS_EN: Record<InvoiceStatus, string> = {
  draft: "Draft",
  issued: "Issued",
  paid: "Paid",
  partial: "Partial",
  void: "Void",
};

export function invoiceStatusLabel(status: InvoiceStatus, locale: "ar" | "en" = "ar") {
  return locale === "en" ? INVOICE_STATUS_LABELS_EN[status] : INVOICE_STATUS_LABELS[status];
}

export const TOOTH_CONDITION_LABELS: Record<ToothCondition, string> = {
  healthy: "سليم",
  cavity: "تسوس",
  filling: "حشوة",
  crown: "تاج",
  root_canal: "علاج عصب",
  extraction: "خلع",
  implant: "زراعة",
  missing: "مفقود",
  other: "أخرى",
};

export const TOOTH_CONDITION_LABELS_EN: Record<ToothCondition, string> = {
  healthy: "Healthy",
  cavity: "Cavity",
  filling: "Filling",
  crown: "Crown",
  root_canal: "Root canal",
  extraction: "Extraction",
  implant: "Implant",
  missing: "Missing",
  other: "Other",
};

export function toothConditionLabel(condition: ToothCondition, locale: "ar" | "en" = "ar") {
  return locale === "en" ? TOOTH_CONDITION_LABELS_EN[condition] : TOOTH_CONDITION_LABELS[condition];
}

export const TOOTH_CONDITION_COLORS: Record<ToothCondition, string> = {
  healthy: "#22c55e",
  cavity: "#ef4444",
  filling: "#3b82f6",
  crown: "#a855f7",
  root_canal: "#f97316",
  extraction: "#6b7280",
  implant: "#06b6d4",
  missing: "#d1d5db",
  other: "#eab308",
};

export interface PlanConfig {
  label: string;
  price: number;
  color: string;
  seats: number;
  features: string[];
}

export const PLANS: Record<PlanTier, PlanConfig> = {
  trial: {
    label: "تجريبي",
    price: 0,
    color: "#64748b",
    seats: 1,
    features: ["14 يوم مجاناً", "حتى 50 مريض", "حساب مستخدم واحد"],
  },
  basic: {
    label: "أساسي",
    price: 199,
    color: "#06b6d4",
    seats: 3,
    features: ["مرضى غير محدود", "3 حسابات مستخدمين", "فواتير ومواعيد", "مخطط سريري حسب التخصص"],
  },
  pro: {
    label: "احترافي",
    price: 399,
    color: "#8b5cf6",
    seats: 10,
    features: ["كل مزايا الأساسي", "10 حسابات مستخدمين", "تقارير متقدمة", "وصفات ومخبر", "نسخ احتياطي يومي"],
  },
  enterprise: {
    label: "مؤسسي",
    price: 799,
    color: "#f59e0b",
    seats: 25,
    features: ["فروع متعددة", "25 حساب مستخدم", "API ودعم مخصص", "تدريب الفريق", "مدير حساب"],
  },
};

export const SEAT_PRICE = 49;

export const SUBSCRIPTION_STATUS_LABELS: Record<SubscriptionStatus, string> = {
  active: "نشط",
  trialing: "تجريبي",
  past_due: "متأخر السداد",
  suspended: "موقوف",
  cancelled: "ملغي",
};

export const SUBSCRIPTION_STATUS_LABELS_EN: Record<SubscriptionStatus, string> = {
  active: "Active",
  trialing: "Trialing",
  past_due: "Past due",
  suspended: "Suspended",
  cancelled: "Cancelled",
};

export function subscriptionStatusLabel(status: SubscriptionStatus, locale: "ar" | "en" = "ar") {
  return locale === "en" ? SUBSCRIPTION_STATUS_LABELS_EN[status] : SUBSCRIPTION_STATUS_LABELS[status];
}
