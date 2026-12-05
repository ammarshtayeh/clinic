"use client";

import type {
  LabDb, LabFacility, LabInventoryItem, LabInvoice, LabOrder, LabPatient,
  LabResult, LabSettings, LabStaffMember,
} from "@/lib/lab/types";

const KEY = "nexclin_lab_db_v1";

function uid(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

function seed(): LabDb {
  const now = new Date().toISOString();
  const today = now.slice(0, 10);

  const patients: LabPatient[] = [
    {
      id: "lp-001", file_number: "LAB-1001", full_name: "سارة أحمد منصور", phone: "0599001100",
      gender: "female", date_of_birth: "1992-04-12", national_id: "401234567", blood_type: "A+",
      allergies: ["بنسلين"], chronic_conditions: ["فقر دم"], medications: ["حديد فموي"],
      referring_doctor: "د. ليلى ناصر", notes: "مراجعة دورية كل 3 أشهر", created_at: now,
    },
    {
      id: "lp-002", file_number: "LAB-1002", full_name: "خالد محمود عودة", phone: "0599112233",
      gender: "male", date_of_birth: "1985-11-03", national_id: "402345678", blood_type: "O+",
      allergies: [], chronic_conditions: ["سكري نوع 2", "ضغط"], medications: ["ميتفورمين", "أملوديبين"],
      referring_doctor: "د. سامر خليل", notes: "صائم للتحاليل", created_at: now,
    },
    {
      id: "lp-003", file_number: "LAB-1003", full_name: "نورهان يوسف", phone: "0567008899",
      gender: "female", date_of_birth: "2001-07-21", blood_type: "B+",
      allergies: ["لاكتوز"], chronic_conditions: [], medications: [],
      referring_doctor: "د. رنا عابد", created_at: now,
    },
    {
      id: "lp-004", file_number: "LAB-1004", full_name: "محمد إياد بركات", phone: "0599334455",
      gender: "male", date_of_birth: "1978-01-30", blood_type: "AB+",
      allergies: [], chronic_conditions: ["ربو"], medications: ["بخاخ فينتولين"],
      referring_doctor: "د. أمجد قاسم", created_at: now,
    },
  ];

  const orders: LabOrder[] = [
    {
      id: "lo-001", order_number: "ORD-2401", patient_id: "lp-001", status: "completed", priority: "routine",
      specimen: "دم وريدي", ordered_at: today,
      items: [
        { code: "CBC", name_ar: "صورة دم كاملة", name_en: "CBC", price: 40 },
        { code: "FER", name_ar: "فيريتين", name_en: "Ferritin", price: 55 },
      ],
    },
    {
      id: "lo-002", order_number: "ORD-2402", patient_id: "lp-002", status: "awaiting_validation", priority: "urgent",
      specimen: "دم صائم", ordered_at: today,
      items: [
        { code: "FBS", name_ar: "سكر صائم", name_en: "Fasting glucose", price: 25 },
        { code: "HBA1C", name_ar: "تراكمي", name_en: "HbA1c", price: 60 },
        { code: "LIPID", name_ar: "دهون", name_en: "Lipid panel", price: 70 },
      ],
      notes: "مستعجل للعيادة",
    },
    {
      id: "lo-003", order_number: "ORD-2403", patient_id: "lp-003", status: "processing", priority: "routine",
      specimen: "مسحة حلق", ordered_at: today,
      items: [{ code: "CRP", name_ar: "CRP", name_en: "CRP", price: 45 }],
    },
    {
      id: "lo-004", order_number: "ORD-2404", patient_id: "lp-004", status: "received", priority: "stat",
      specimen: "دم شرياني", ordered_at: today,
      items: [
        { code: "ABG", name_ar: "غازات الدم", name_en: "Arterial blood gas", price: 90 },
        { code: "TROP", name_ar: "تروبونين", name_en: "Troponin", price: 85 },
      ],
    },
  ];

  const results: LabResult[] = [
    {
      id: "lr-001", order_id: "lo-001", patient_id: "lp-001", test_code: "CBC-HGB",
      test_name_ar: "هيموغلوبين", test_name_en: "Hemoglobin", value: "10.8", unit: "g/dL",
      ref_range: "12–15", flag: "low", status: "released", qc_passed: true,
      validated_by: "فني. أحمد", released_at: now,
    },
    {
      id: "lr-002", order_id: "lo-001", patient_id: "lp-001", test_code: "FER",
      test_name_ar: "فيريتين", test_name_en: "Ferritin", value: "18", unit: "ng/mL",
      ref_range: "30–400", flag: "low", status: "released", qc_passed: true,
      validated_by: "فني. أحمد", released_at: now,
    },
    {
      id: "lr-003", order_id: "lo-002", patient_id: "lp-002", test_code: "FBS",
      test_name_ar: "سكر صائم", test_name_en: "Fasting glucose", value: "168", unit: "mg/dL",
      ref_range: "70–99", flag: "high", status: "pending_qc", qc_passed: false, notes: "يحتاج إعادة QC",
    },
    {
      id: "lr-004", order_id: "lo-002", patient_id: "lp-002", test_code: "HBA1C",
      test_name_ar: "تراكمي", test_name_en: "HbA1c", value: "8.1", unit: "%",
      ref_range: "< 5.7", flag: "critical", status: "draft", qc_passed: false,
    },
  ];

  const invoices: LabInvoice[] = [
    {
      id: "li-001", invoice_number: "INV-LAB-901", patient_id: "lp-001", order_id: "lo-001",
      status: "paid", subtotal: 95, insurance_cover: 40, patient_due: 55, payer: "تأمين وطني", issued_at: today,
    },
    {
      id: "li-002", invoice_number: "INV-LAB-902", patient_id: "lp-002", order_id: "lo-002",
      status: "insurance_pending", subtotal: 155, insurance_cover: 100, patient_due: 55, payer: "شركة ترست", issued_at: today,
    },
    {
      id: "li-003", invoice_number: "INV-LAB-903", patient_id: "lp-004", order_id: "lo-004",
      status: "issued", subtotal: 175, insurance_cover: 0, patient_due: 175, payer: "نقدي", issued_at: today,
    },
  ];

  const inventory: LabInventoryItem[] = [
    {
      id: "inv-001", sku: "RGT-CBC-01", name_ar: "كاشف CBC", name_en: "CBC reagent kit",
      category: "كواشف", quantity: 42, reorder_at: 15, unit: "علبة", expiry_date: "2027-03-01",
      supplier: "MedSupply PS", status: "ok",
    },
    {
      id: "inv-002", sku: "TUBE-EDTA", name_ar: "أنابيب EDTA", name_en: "EDTA tubes",
      category: "مستهلكات", quantity: 8, reorder_at: 50, unit: "علبة", expiry_date: "2028-01-01",
      supplier: "LabPack", status: "low",
    },
    {
      id: "inv-003", sku: "RGT-GLU", name_ar: "كاشف جلوكوز", name_en: "Glucose reagent",
      category: "كواشف", quantity: 3, reorder_at: 10, unit: "زجاجة", expiry_date: "2026-04-15",
      supplier: "MedSupply PS", status: "low",
    },
    {
      id: "inv-004", sku: "CTRL-L1", name_ar: "كونترول مستوى 1", name_en: "QC Control L1",
      category: "ضبط جودة", quantity: 12, reorder_at: 5, unit: "فيال", expiry_date: "2026-02-01",
      supplier: "QC Labs", status: "expired",
    },
  ];

  const staff: LabStaffMember[] = [
    { id: "ls-001", full_name: "د. هبة صلاح", email: "heba@nexclin.ps", phone: "0597001111", role: "manager", department: "الإدارة", is_active: true, hired_at: "2022-01-10" },
    { id: "ls-002", full_name: "أحمد فارس", email: "ahmad.lab@nexclin.ps", phone: "0597002222", role: "lab_tech", department: "الكيمياء", is_active: true, hired_at: "2023-05-01" },
    { id: "ls-003", full_name: "ريم عدنان", email: "reem@nexclin.ps", phone: "0597003333", role: "receptionist", department: "الاستقبال", is_active: true, hired_at: "2024-02-14" },
    { id: "ls-004", full_name: "د. وليد صبري", email: "waleed@nexclin.ps", phone: "0597004444", role: "pathologist", department: "التشريح المرضي", is_active: true, hired_at: "2021-09-01" },
    { id: "ls-005", full_name: "د. ليلى ناصر", email: "laila@clinic.ps", phone: "0597005555", role: "referring_doctor", department: "عيادات خارجية", is_active: true, hired_at: "2020-06-01" },
  ];

  const facilities: LabFacility[] = [
    {
      id: "lf-001", name_ar: "مختبر NEXCLIN المركزي", name_en: "NEXCLIN Central Lab",
      type: "laboratory", city: "رام الله", address: "شارع الإرسال", phone: "02-2950000",
      services: ["كيمياء", "دم", "هرمونات", "مناعة"], is_active: true,
    },
    {
      id: "lf-002", name_ar: "مركز الحياة الطبي", name_en: "Al-Hayat Medical Center",
      type: "medical_center", city: "نابلس", address: "رفيديا", phone: "09-2340000",
      services: ["عيادات", "أشعة", "مختبر سحب"], is_active: true,
    },
    {
      id: "lf-003", name_ar: "نقطة سحب البيرة", name_en: "Al-Bireh Collection Point",
      type: "collection_point", city: "البيرة", address: "وسط البلد", phone: "02-2401111",
      services: ["سحب عينات"], is_active: true,
    },
  ];

  const settings: LabSettings = {
    facility_name_ar: "مختبرات NEXCLIN",
    facility_name_en: "NEXCLIN Laboratories",
    license_number: "MOH-LAB-7781",
    phone: "02-2950000",
    email: "lab@nexclin.ps",
    address: "رام الله — شارع الإرسال",
    working_hours: "الأحد–الخميس 08:00–16:00",
    default_currency: "ILS",
    qc_required: true,
    auto_release_normal: false,
    report_footer_ar: "النتائج للاستخدام السريري — يرجى مراجعة الطبيب المعالج",
    report_footer_en: "For clinical use — please consult the treating physician",
  };

  return { patients, orders, results, invoices, inventory, staff, facilities, settings };
}

export function loadLabDb(): LabDb {
  if (typeof window === "undefined") return seed();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      const fresh = seed();
      localStorage.setItem(KEY, JSON.stringify(fresh));
      return fresh;
    }
    return JSON.parse(raw) as LabDb;
  } catch {
    return seed();
  }
}

export function saveLabDb(db: LabDb) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(db));
}

export function resetLabDb() {
  const fresh = seed();
  saveLabDb(fresh);
  return fresh;
}

export function upsertPatient(patient: LabPatient) {
  const db = loadLabDb();
  const i = db.patients.findIndex((p) => p.id === patient.id);
  if (i >= 0) db.patients[i] = patient;
  else db.patients.unshift(patient);
  saveLabDb(db);
  return patient;
}

export function createPatient(input: Omit<LabPatient, "id" | "file_number" | "created_at">) {
  const db = loadLabDb();
  const patient: LabPatient = {
    ...input,
    id: uid("lp"),
    file_number: `LAB-${1000 + db.patients.length + 1}`,
    created_at: new Date().toISOString(),
  };
  db.patients.unshift(patient);
  saveLabDb(db);
  return patient;
}

export function createOrder(input: Omit<LabOrder, "id" | "order_number">) {
  const db = loadLabDb();
  const order: LabOrder = {
    ...input,
    id: uid("lo"),
    order_number: `ORD-${2400 + db.orders.length + 1}`,
  };
  db.orders.unshift(order);
  saveLabDb(db);
  return order;
}

export function updateOrder(id: string, patch: Partial<LabOrder>) {
  const db = loadLabDb();
  const i = db.orders.findIndex((o) => o.id === id);
  if (i < 0) return null;
  db.orders[i] = { ...db.orders[i], ...patch };
  saveLabDb(db);
  return db.orders[i];
}

export function updateResult(id: string, patch: Partial<LabResult>) {
  const db = loadLabDb();
  const i = db.results.findIndex((r) => r.id === id);
  if (i < 0) return null;
  db.results[i] = { ...db.results[i], ...patch };
  saveLabDb(db);
  return db.results[i];
}

export function updateInvoice(id: string, patch: Partial<LabInvoice>) {
  const db = loadLabDb();
  const i = db.invoices.findIndex((inv) => inv.id === id);
  if (i < 0) return null;
  db.invoices[i] = { ...db.invoices[i], ...patch };
  saveLabDb(db);
  return db.invoices[i];
}

export function updateInventory(id: string, patch: Partial<LabInventoryItem>) {
  const db = loadLabDb();
  const i = db.inventory.findIndex((x) => x.id === id);
  if (i < 0) return null;
  const next = { ...db.inventory[i], ...patch };
  if (next.quantity <= 0) next.status = "ordered";
  else if (new Date(next.expiry_date) < new Date()) next.status = "expired";
  else if (next.quantity <= next.reorder_at) next.status = "low";
  else next.status = "ok";
  db.inventory[i] = next;
  saveLabDb(db);
  return next;
}

export function upsertStaff(member: LabStaffMember) {
  const db = loadLabDb();
  const i = db.staff.findIndex((s) => s.id === member.id);
  if (i >= 0) db.staff[i] = member;
  else db.staff.unshift(member);
  saveLabDb(db);
  return member;
}

export function createStaff(input: Omit<LabStaffMember, "id">) {
  const member: LabStaffMember = { ...input, id: uid("ls") };
  return upsertStaff(member);
}

export function upsertFacility(facility: LabFacility) {
  const db = loadLabDb();
  const i = db.facilities.findIndex((f) => f.id === facility.id);
  if (i >= 0) db.facilities[i] = facility;
  else db.facilities.unshift(facility);
  saveLabDb(db);
  return facility;
}

export function saveSettings(settings: LabSettings) {
  const db = loadLabDb();
  db.settings = settings;
  saveLabDb(db);
  return settings;
}

export function patientById(id: string) {
  return loadLabDb().patients.find((p) => p.id === id) ?? null;
}
