export type PharmRole = "pharmacist" | "assistant" | "owner";

export type PharmModuleId =
  | "dashboard"
  | "catalog"
  | "dispense"
  | "pos"
  | "patients"
  | "suppliers"
  | "reports"
  | "settings";

export interface PharmCredential {
  email: string;
  password: string;
  userId: string;
  full_name: string;
  role: PharmRole;
}

export interface PharmSession {
  user_id: string;
  full_name: string;
  role: PharmRole;
  pharmacy_id: string;
  pharmacy_name: string;
}

export interface PharmacyAccount {
  id: string;
  name: string;
  name_en: string;
  city: string;
  phone: string;
  license_no: string;
  is_active: boolean;
  created_at: string;
  created_by_admin: boolean;
}

export interface PharmDrug {
  id: string;
  barcode: string;
  name_ar: string;
  name_en: string;
  dosage: string;
  form: string; // tablet, syrup, cream...
  strength: string;
  unit: string;
  qty: number;
  reorder_at: number;
  buy_price: number;
  sell_price: number;
  expiry_date: string;
  batch: string;
  supplier_id: string | null;
  interaction_tags: string[]; // e.g. warfarin, nsaid, antibiotic
  is_active: boolean;
}

export interface PharmPatient {
  id: string;
  national_id: string;
  full_name: string;
  phone: string | null;
  gender: "male" | "female" | "other" | null;
  date_of_birth: string | null;
  allergies: string[];
  notes: string | null;
  created_at: string;
}

export interface PharmSaleLine {
  drug_id: string;
  drug_name: string;
  qty: number;
  unit_price: number;
  buy_price: number;
  discount: number;
  line_total: number;
}

export interface PharmSale {
  id: string;
  pharmacy_id: string;
  invoice_number: string;
  patient_id: string | null;
  patient_name: string | null;
  national_id: string | null;
  has_prescription: boolean;
  prescription_ref: string | null;
  lines: PharmSaleLine[];
  subtotal: number;
  discount: number;
  tax_rate: number;
  tax_amount: number;
  total: number;
  payment_method: "cash" | "card" | "mixed";
  interaction_warnings: string[];
  sold_by: string;
  sold_at: string;
}

export interface PharmSupplier {
  id: string;
  name: string;
  phone: string | null;
  city: string | null;
  notes: string | null;
  is_active: boolean;
}

export interface PharmPurchaseLine {
  drug_id: string;
  drug_name: string;
  qty: number;
  unit_cost: number;
  line_total: number;
  expiry_date: string;
  batch: string;
}

export interface PharmPurchase {
  id: string;
  supplier_id: string;
  supplier_name: string;
  invoice_ref: string;
  purchase_date: string;
  lines: PharmPurchaseLine[];
  total: number;
  notes: string | null;
  created_at: string;
}

export interface PharmDb {
  pharmacy: PharmacyAccount;
  credentials: PharmCredential[];
  session: PharmSession | null;
  drugs: PharmDrug[];
  patients: PharmPatient[];
  sales: PharmSale[];
  suppliers: PharmSupplier[];
  purchases: PharmPurchase[];
  settings: { tax_rate: number; currency: string };
}
