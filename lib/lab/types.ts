export type LabOrderStatus =
  | "ordered"
  | "collected"
  | "accessioned"
  | "processing"
  | "awaiting_validation"
  | "completed"
  | "cancelled";

export type LabSampleStatus =
  | "pending_collection"
  | "collected"
  | "accessioned"
  | "rejected"
  | "in_process"
  | "done";

export type LabRejectionReason =
  | "hemolyzed"
  | "insufficient"
  | "mislabelled"
  | "clotted"
  | "wrong_tube"
  | "delayed"
  | "other";

export type LabResultStatus = "draft" | "pending_qc" | "validated" | "signed_off" | "released" | "amended" | "rejected";
export type LabInvoiceStatus = "draft" | "issued" | "paid" | "partial" | "insurance_pending" | "void";
export type LabStaffRole = "manager" | "lab_tech" | "receptionist" | "pathologist" | "referring_doctor";
export type StockStatus = "ok" | "low" | "expired" | "ordered";
export type LabModuleId =
  | "dashboard" | "patients" | "orders" | "samples" | "results"
  | "reports" | "billing" | "inventory" | "staff" | "facilities" | "settings";

export interface LabPatient {
  id: string;
  file_number: string;
  full_name: string;
  phone: string;
  gender: "male" | "female";
  date_of_birth: string;
  national_id?: string;
  blood_type?: string;
  allergies: string[];
  chronic_conditions: string[];
  medications: string[];
  referring_doctor?: string;
  notes?: string;
  created_at: string;
}

export interface LabOrderItem {
  code: string;
  name_ar: string;
  name_en: string;
  price: number;
  tat_hours: number;
}

export interface LabOrder {
  id: string;
  order_number: string;
  barcode: string;
  patient_id: string;
  facility_id: string;
  status: LabOrderStatus;
  priority: "routine" | "urgent" | "stat";
  specimen_type: string;
  items: LabOrderItem[];
  ordered_at: string;
  collected_at?: string;
  accessioned_at?: string;
  completed_at?: string;
  due_at: string;
  notes?: string;
  created_by: string;
}

export interface LabSample {
  id: string;
  order_id: string;
  patient_id: string;
  barcode: string;
  specimen_type: string;
  status: LabSampleStatus;
  collected_at?: string;
  collected_by?: string;
  accessioned_at?: string;
  accessioned_by?: string;
  rejection_reason?: LabRejectionReason;
  rejection_notes?: string;
  rejected_at?: string;
  rejected_by?: string;
  label_printed: boolean;
}

export interface LabResultAmendment {
  at: string;
  by: string;
  from_value: string;
  to_value: string;
  reason: string;
}

export interface LabResult {
  id: string;
  order_id: string;
  patient_id: string;
  sample_id?: string;
  test_code: string;
  test_name_ar: string;
  test_name_en: string;
  value: string;
  unit: string;
  ref_range: string;
  flag: "normal" | "high" | "low" | "critical";
  status: LabResultStatus;
  qc_passed: boolean;
  entered_by?: string;
  validated_by?: string;
  signed_off_by?: string;
  signed_off_at?: string;
  released_at?: string;
  notes?: string;
  amendments: LabResultAmendment[];
}

export interface LabInvoiceLine {
  code: string;
  name_ar: string;
  name_en: string;
  price: number;
}

export interface LabPayment {
  id: string;
  amount: number;
  method: "cash" | "card" | "transfer" | "insurance";
  at: string;
  receipt_number: string;
}

export interface LabInvoice {
  id: string;
  invoice_number: string;
  patient_id: string;
  order_id?: string;
  status: LabInvoiceStatus;
  lines: LabInvoiceLine[];
  subtotal: number;
  insurance_cover: number;
  patient_due: number;
  paid_amount: number;
  payer: string;
  issued_at: string;
  payments: LabPayment[];
}

export interface LabInventoryItem {
  id: string;
  sku: string;
  name_ar: string;
  name_en: string;
  category: string;
  quantity: number;
  reorder_at: number;
  unit: string;
  expiry_date: string;
  supplier: string;
  status: StockStatus;
  consumption_log: { at: string; order_id: string; qty: number; sku: string }[];
}

export interface LabStaffMember {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  role: LabStaffRole;
  department: string;
  is_active: boolean;
  hired_at: string;
}

export interface LabFacility {
  id: string;
  name_ar: string;
  name_en: string;
  type: "laboratory" | "medical_center" | "collection_point";
  city: string;
  address: string;
  phone: string;
  services: string[];
  is_active: boolean;
}

export interface LabSettings {
  facility_name_ar: string;
  facility_name_en: string;
  license_number: string;
  phone: string;
  email: string;
  address: string;
  working_hours: string;
  default_currency: string;
  qc_required: boolean;
  doctor_signoff_required: boolean;
  auto_release_normal: boolean;
  report_footer_ar: string;
  report_footer_en: string;
}

export interface LabSession {
  staff_id: string;
  role: LabStaffRole;
  full_name: string;
}

export interface LabDb {
  patients: LabPatient[];
  orders: LabOrder[];
  samples: LabSample[];
  results: LabResult[];
  invoices: LabInvoice[];
  inventory: LabInventoryItem[];
  staff: LabStaffMember[];
  facilities: LabFacility[];
  settings: LabSettings;
  session: LabSession;
}
