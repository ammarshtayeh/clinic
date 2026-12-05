export type LabOrderStatus = "received" | "processing" | "awaiting_validation" | "completed" | "cancelled";
export type LabResultStatus = "draft" | "pending_qc" | "validated" | "released" | "rejected";
export type LabInvoiceStatus = "draft" | "issued" | "paid" | "partial" | "insurance_pending";
export type LabStaffRole = "manager" | "lab_tech" | "receptionist" | "pathologist" | "referring_doctor";
export type StockStatus = "ok" | "low" | "expired" | "ordered";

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
}

export interface LabOrder {
  id: string;
  order_number: string;
  patient_id: string;
  status: LabOrderStatus;
  priority: "routine" | "urgent" | "stat";
  specimen: string;
  items: LabOrderItem[];
  ordered_at: string;
  notes?: string;
}

export interface LabResult {
  id: string;
  order_id: string;
  patient_id: string;
  test_code: string;
  test_name_ar: string;
  test_name_en: string;
  value: string;
  unit: string;
  ref_range: string;
  flag: "normal" | "high" | "low" | "critical";
  status: LabResultStatus;
  qc_passed: boolean;
  validated_by?: string;
  released_at?: string;
  notes?: string;
}

export interface LabInvoice {
  id: string;
  invoice_number: string;
  patient_id: string;
  order_id?: string;
  status: LabInvoiceStatus;
  subtotal: number;
  insurance_cover: number;
  patient_due: number;
  payer: string;
  issued_at: string;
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
  auto_release_normal: boolean;
  report_footer_ar: string;
  report_footer_en: string;
}

export interface LabDb {
  patients: LabPatient[];
  orders: LabOrder[];
  results: LabResult[];
  invoices: LabInvoice[];
  inventory: LabInventoryItem[];
  staff: LabStaffMember[];
  facilities: LabFacility[];
  settings: LabSettings;
}
