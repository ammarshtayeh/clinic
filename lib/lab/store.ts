"use client";

import { flagFromValue, getTestDef, LAB_TEST_CATALOG } from "@/lib/lab/catalog";
import type {
  LabCriticalAlert, LabDb, LabFacility, LabInstrument, LabInventoryItem, LabInvoice,
  LabInvoiceLine, LabOrder, LabOrderItem, LabPatient, LabPayment, LabQcPoint,
  LabRejectionReason, LabResult, LabSample, LabSession, LabSettings, LabStaffMember,
  LabStaffRole,
} from "@/lib/lab/types";

const KEY = "nexclin_lab_db_v3";
const LEGACY_KEYS = ["nexclin_lab_db_v2", "nexclin_lab_db_v1"];

function uid(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

function hoursFromNow(h: number) {
  return new Date(Date.now() + h * 3600_000).toISOString();
}

function barcodeFor(n: number) {
  return `NXL${String(240000 + n).padStart(8, "0")}`;
}

function refreshStockStatus(item: LabInventoryItem): LabInventoryItem {
  const next = { ...item };
  if (new Date(next.expiry_date) < new Date()) next.status = "expired";
  else if (next.quantity <= 0) next.status = "ordered";
  else if (next.quantity <= next.reorder_at) next.status = "low";
  else next.status = "ok";
  return next;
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

  const item = (code: string): LabOrderItem => {
    const d = getTestDef(code)!;
    return { code: d.code, name_ar: d.name_ar, name_en: d.name_en, price: d.price, tat_hours: d.tat_hours };
  };

  const orders: LabOrder[] = [
    {
      id: "lo-001", order_number: "ORD-2401", barcode: barcodeFor(1), patient_id: "lp-001", facility_id: "lf-001",
      status: "completed", priority: "routine", specimen_type: "دم وريدي",
      items: [item("CBC"), item("FER")], ordered_at: today, collected_at: now, accessioned_at: now,
      completed_at: now, due_at: hoursFromNow(-2), created_by: "ls-003",
    },
    {
      id: "lo-002", order_number: "ORD-2402", barcode: barcodeFor(2), patient_id: "lp-002", facility_id: "lf-001",
      status: "awaiting_validation", priority: "urgent", specimen_type: "دم صائم",
      items: [item("FBS"), item("HBA1C"), item("LIPID")], ordered_at: today, collected_at: now, accessioned_at: now,
      due_at: hoursFromNow(2), notes: "مستعجل للعيادة", created_by: "ls-003",
    },
    {
      id: "lo-003", order_number: "ORD-2403", barcode: barcodeFor(3), patient_id: "lp-003", facility_id: "lf-002",
      status: "processing", priority: "routine", specimen_type: "مسحة حلق",
      items: [item("CRP")], ordered_at: today, collected_at: now, accessioned_at: now,
      due_at: hoursFromNow(3), created_by: "ls-003",
    },
    {
      id: "lo-004", order_number: "ORD-2404", barcode: barcodeFor(4), patient_id: "lp-004", facility_id: "lf-001",
      status: "ordered", priority: "stat", specimen_type: "دم شرياني",
      items: [item("ABG"), item("TROP")], ordered_at: today, due_at: hoursFromNow(1),
      notes: "STAT — طوارئ", created_by: "ls-003",
    },
  ];

  const samples: LabSample[] = [
    {
      id: "lsmp-001", order_id: "lo-001", patient_id: "lp-001", barcode: barcodeFor(1),
      specimen_type: "دم وريدي", status: "done", collected_at: now, collected_by: "ls-002",
      accessioned_at: now, accessioned_by: "ls-002", label_printed: true,
    },
    {
      id: "lsmp-002", order_id: "lo-002", patient_id: "lp-002", barcode: barcodeFor(2),
      specimen_type: "دم صائم", status: "in_process", collected_at: now, collected_by: "ls-002",
      accessioned_at: now, accessioned_by: "ls-002", label_printed: true,
    },
    {
      id: "lsmp-003", order_id: "lo-003", patient_id: "lp-003", barcode: barcodeFor(3),
      specimen_type: "مسحة حلق", status: "accessioned", collected_at: now, collected_by: "ls-003",
      accessioned_at: now, accessioned_by: "ls-002", label_printed: true,
    },
    {
      id: "lsmp-004", order_id: "lo-004", patient_id: "lp-004", barcode: barcodeFor(4),
      specimen_type: "دم شرياني", status: "pending_collection", label_printed: false,
    },
  ];

  const results: LabResult[] = [
    {
      id: "lr-001", order_id: "lo-001", patient_id: "lp-001", sample_id: "lsmp-001", test_code: "CBC-HGB",
      test_name_ar: "هيموغلوبين", test_name_en: "Hemoglobin", value: "10.8", unit: "g/dL",
      ref_range: "12–15", flag: "low", status: "released", qc_passed: true,
      entered_by: "ls-002", validated_by: "ls-002", signed_off_by: "ls-004",
      signed_off_at: now, released_at: now, amendments: [],
    },
    {
      id: "lr-002", order_id: "lo-001", patient_id: "lp-001", sample_id: "lsmp-001", test_code: "FER",
      test_name_ar: "فيريتين", test_name_en: "Ferritin", value: "18", unit: "ng/mL",
      ref_range: "30–400", flag: "low", status: "released", qc_passed: true,
      entered_by: "ls-002", validated_by: "ls-002", signed_off_by: "ls-004",
      signed_off_at: now, released_at: now, amendments: [],
    },
    {
      id: "lr-003", order_id: "lo-002", patient_id: "lp-002", sample_id: "lsmp-002", test_code: "FBS",
      test_name_ar: "سكر صائم", test_name_en: "Fasting glucose", value: "168", unit: "mg/dL",
      ref_range: "70–99", flag: "high", status: "pending_qc", qc_passed: false,
      entered_by: "ls-002", notes: "يحتاج إعادة QC", amendments: [],
    },
    {
      id: "lr-004", order_id: "lo-002", patient_id: "lp-002", sample_id: "lsmp-002", test_code: "HBA1C",
      test_name_ar: "تراكمي", test_name_en: "HbA1c", value: "8.1", unit: "%",
      ref_range: "< 5.7", flag: "critical", status: "draft", qc_passed: false, amendments: [],
    },
    {
      id: "lr-005", order_id: "lo-002", patient_id: "lp-002", sample_id: "lsmp-002", test_code: "LIPID",
      test_name_ar: "دهون", test_name_en: "Lipid panel", value: "", unit: "mg/dL",
      ref_range: "حسب المكوّنات", flag: "normal", status: "draft", qc_passed: false, amendments: [],
    },
  ];

  const linesFor = (codes: string[]): LabInvoiceLine[] =>
    codes.map((c) => {
      const d = getTestDef(c)!;
      return { code: d.code, name_ar: d.name_ar, name_en: d.name_en, price: d.price };
    });

  const invoices: LabInvoice[] = [
    {
      id: "li-001", invoice_number: "INV-LAB-901", patient_id: "lp-001", order_id: "lo-001",
      status: "paid", lines: linesFor(["CBC", "FER"]), subtotal: 95, insurance_cover: 40, patient_due: 55,
      paid_amount: 55, payer: "تأمين وطني", issued_at: today,
      payments: [{ id: "pay-001", amount: 55, method: "cash", at: now, receipt_number: "RCP-5001" }],
    },
    {
      id: "li-002", invoice_number: "INV-LAB-902", patient_id: "lp-002", order_id: "lo-002",
      status: "insurance_pending", lines: linesFor(["FBS", "HBA1C", "LIPID"]), subtotal: 155,
      insurance_cover: 100, patient_due: 55, paid_amount: 0, payer: "شركة ترست", issued_at: today, payments: [],
    },
    {
      id: "li-003", invoice_number: "INV-LAB-903", patient_id: "lp-004", order_id: "lo-004",
      status: "issued", lines: linesFor(["ABG", "TROP"]), subtotal: 175, insurance_cover: 0,
      patient_due: 175, paid_amount: 0, payer: "نقدي", issued_at: today, payments: [],
    },
  ];

  const inventorySeed: LabInventoryItem[] = [
    {
      id: "inv-001", sku: "RGT-CBC-01", name_ar: "كاشف CBC", name_en: "CBC reagent kit",
      category: "كواشف", quantity: 42, reorder_at: 15, unit: "علبة", expiry_date: "2027-03-01",
      supplier: "MedSupply PS", status: "ok", lot_number: "LOT-CBC-2401", lot_received_at: today, consumption_log: [],
    },
    {
      id: "inv-002", sku: "TUBE-EDTA", name_ar: "أنابيب EDTA", name_en: "EDTA tubes",
      category: "مستهلكات", quantity: 8, reorder_at: 50, unit: "علبة", expiry_date: "2028-01-01",
      supplier: "LabPack", status: "low", lot_number: "LOT-EDTA-118", lot_received_at: today, consumption_log: [],
    },
    {
      id: "inv-003", sku: "RGT-GLU", name_ar: "كاشف جلوكوز", name_en: "Glucose reagent",
      category: "كواشف", quantity: 3, reorder_at: 10, unit: "زجاجة", expiry_date: "2026-04-15",
      supplier: "MedSupply PS", status: "low", lot_number: "LOT-GLU-77", lot_received_at: today, consumption_log: [],
    },
    {
      id: "inv-004", sku: "CTRL-L1", name_ar: "كونترول مستوى 1", name_en: "QC Control L1",
      category: "ضبط جودة", quantity: 12, reorder_at: 5, unit: "فيال", expiry_date: "2026-02-01",
      supplier: "QC Labs", status: "expired", lot_number: "LOT-CTRL-L1-09", lot_received_at: "2025-06-01", consumption_log: [],
    },
  ];
  const inventory = inventorySeed.map(refreshStockStatus);

  const critical_alerts: LabCriticalAlert[] = [
    {
      id: "crit-001", result_id: "lr-004", patient_id: "lp-002", test_code: "HBA1C", value: "8.1",
      created_at: now, notified_to: "د. سامر خليل", acknowledged: false, channel: "in_app", attempts: 1,
    },
  ];

  const qc_points: LabQcPoint[] = [
    { id: "qc-001", analyte: "FBS", level: "L1", lot_number: "LOT-CTRL-L1-09", mean: 100, sd: 3, value: 101, at: now, westgard: "pass", entered_by: "ls-002" },
    { id: "qc-002", analyte: "FBS", level: "L1", lot_number: "LOT-CTRL-L1-09", mean: 100, sd: 3, value: 99, at: hoursFromNow(-24), westgard: "pass", entered_by: "ls-002" },
    { id: "qc-003", analyte: "FBS", level: "L1", lot_number: "LOT-CTRL-L1-09", mean: 100, sd: 3, value: 107, at: hoursFromNow(-48), westgard: "1-2s", entered_by: "ls-002" },
    { id: "qc-004", analyte: "FBS", level: "L1", lot_number: "LOT-CTRL-L1-09", mean: 100, sd: 3, value: 98, at: hoursFromNow(-72), westgard: "pass", entered_by: "ls-002" },
    { id: "qc-005", analyte: "FBS", level: "L1", lot_number: "LOT-CTRL-L1-09", mean: 100, sd: 3, value: 102, at: hoursFromNow(-96), westgard: "pass", entered_by: "ls-002" },
    { id: "qc-006", analyte: "FBS", level: "L1", lot_number: "LOT-CTRL-L1-09", mean: 100, sd: 3, value: 100, at: hoursFromNow(-120), westgard: "pass", entered_by: "ls-002" },
    { id: "qc-007", analyte: "HGB", level: "L1", lot_number: "LOT-CTRL-L1-09", mean: 13, sd: 0.4, value: 13.1, at: now, westgard: "pass", entered_by: "ls-002" },
    { id: "qc-008", analyte: "HGB", level: "L1", lot_number: "LOT-CTRL-L1-09", mean: 13, sd: 0.4, value: 12.2, at: hoursFromNow(-24), westgard: "1-2s", entered_by: "ls-002" },
  ];

  const instruments: LabInstrument[] = [
    { id: "inst-001", name: "Chemistry Analyzer", manufacturer: "Roche", model: "cobas c 311", interface: "HL7", status: "placeholder", notes: "Host-query placeholder — wire ASTM/HL7 later" },
    { id: "inst-002", name: "Hematology", manufacturer: "Sysmex", model: "XN-350", interface: "ASTM", status: "placeholder", notes: "Bidirectional interface stub" },
    { id: "inst-003", name: "Manual entry station", manufacturer: "NEXCLIN", model: "Desk-1", interface: "manual", status: "online", last_ping: now },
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
    doctor_signoff_required: true,
    allow_same_user_approve: false,
    auto_release_normal: false,
    report_footer_ar: "النتائج للاستخدام السريري — يرجى مراجعة الطبيب المعالج",
    report_footer_en: "For clinical use — please consult the treating physician",
  };

  const session: LabSession = {
    staff_id: "ls-001",
    role: "manager",
    full_name: "د. هبة صلاح",
  };

  return {
    patients, orders, samples, results, invoices, inventory, staff, facilities, settings, session,
    critical_alerts, qc_points, instruments,
  };
}

function normalizeDb(db: LabDb): LabDb {
  const fresh = seed();
  return {
    ...fresh,
    ...db,
    settings: {
      ...fresh.settings,
      ...(db.settings ?? {}),
      allow_same_user_approve: db.settings?.allow_same_user_approve ?? false,
    },
    inventory: (db.inventory ?? []).map((i) => refreshStockStatus({
      ...i,
      lot_number: i.lot_number || "LOT-UNKNOWN",
      consumption_log: i.consumption_log ?? [],
    })),
    results: (db.results ?? []).map((r) => ({
      ...r,
      amendments: r.amendments ?? [],
      delta_percent: r.delta_percent ?? null,
      delta_flag: r.delta_flag ?? null,
      previous_value: r.previous_value ?? null,
    })),
    critical_alerts: db.critical_alerts ?? fresh.critical_alerts,
    qc_points: db.qc_points ?? fresh.qc_points,
    instruments: db.instruments ?? fresh.instruments,
    session: db.session ?? fresh.session,
  };
}

export function loadLabDb(): LabDb {
  if (typeof window === "undefined") return seed();
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return normalizeDb(JSON.parse(raw) as LabDb);
    for (const k of LEGACY_KEYS) localStorage.removeItem(k);
    const fresh = seed();
    localStorage.setItem(KEY, JSON.stringify(fresh));
    return fresh;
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

export function getSession(): LabSession {
  return loadLabDb().session;
}

export function setSession(session: LabSession) {
  const db = loadLabDb();
  db.session = session;
  saveLabDb(db);
  return session;
}

export function switchSessionRole(role: LabStaffRole) {
  const db = loadLabDb();
  const member = db.staff.find((s) => s.role === role && s.is_active) ?? db.staff[0];
  db.session = { staff_id: member.id, role: member.role, full_name: member.full_name };
  saveLabDb(db);
  return db.session;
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

export function patientById(id: string) {
  return loadLabDb().patients.find((p) => p.id === id) ?? null;
}

function consumeInventory(db: LabDb, order: LabOrder) {
  const now = new Date().toISOString();
  for (const it of order.items) {
    const def = getTestDef(it.code);
    if (!def) continue;
    for (const c of def.consumes) {
      const idx = db.inventory.findIndex((x) => x.sku === c.sku);
      if (idx < 0) continue;
      const item = { ...db.inventory[idx] };
      item.quantity = Math.max(0, item.quantity - c.qty);
      item.consumption_log = [
        { at: now, order_id: order.id, qty: c.qty, sku: c.sku, lot_number: item.lot_number },
        ...item.consumption_log,
      ].slice(0, 50);
      db.inventory[idx] = refreshStockStatus(item);
    }
  }
}

export function createOrder(input: {
  patient_id: string;
  facility_id?: string;
  priority: LabOrder["priority"];
  specimen_type: string;
  item_codes: string[];
  notes?: string;
}) {
  const db = loadLabDb();
  const session = db.session;
  const defs = input.item_codes.map((c) => getTestDef(c)).filter(Boolean) as typeof LAB_TEST_CATALOG;
  if (defs.length === 0) throw new Error("no tests");
  const maxTat = Math.max(...defs.map((d) => d.tat_hours));
  const n = db.orders.length + 1;
  const order: LabOrder = {
    id: uid("lo"),
    order_number: `ORD-${2400 + n}`,
    barcode: barcodeFor(n),
    patient_id: input.patient_id,
    facility_id: input.facility_id ?? db.facilities[0]?.id ?? "lf-001",
    status: "ordered",
    priority: input.priority,
    specimen_type: input.specimen_type,
    items: defs.map((d) => ({
      code: d.code, name_ar: d.name_ar, name_en: d.name_en, price: d.price, tat_hours: d.tat_hours,
    })),
    ordered_at: new Date().toISOString(),
    due_at: hoursFromNow(input.priority === "stat" ? Math.min(1, maxTat) : input.priority === "urgent" ? Math.ceil(maxTat / 2) : maxTat),
    notes: input.notes,
    created_by: session.staff_id,
  };
  const sample: LabSample = {
    id: uid("lsmp"),
    order_id: order.id,
    patient_id: order.patient_id,
    barcode: order.barcode,
    specimen_type: order.specimen_type,
    status: "pending_collection",
    label_printed: false,
  };
  const lines: LabInvoiceLine[] = order.items.map((i) => ({
    code: i.code, name_ar: i.name_ar, name_en: i.name_en, price: i.price,
  }));
  const subtotal = lines.reduce((s, l) => s + l.price, 0);
  const invoice: LabInvoice = {
    id: uid("li"),
    invoice_number: `INV-LAB-${900 + db.invoices.length + 1}`,
    patient_id: order.patient_id,
    order_id: order.id,
    status: "issued",
    lines,
    subtotal,
    insurance_cover: 0,
    patient_due: subtotal,
    paid_amount: 0,
    payer: "نقدي",
    issued_at: new Date().toISOString().slice(0, 10),
    payments: [],
  };

  db.orders.unshift(order);
  db.samples.unshift(sample);
  db.invoices.unshift(invoice);
  saveLabDb(db);
  return { order, sample, invoice };
}

export function updateOrder(id: string, patch: Partial<LabOrder>) {
  const db = loadLabDb();
  const i = db.orders.findIndex((o) => o.id === id);
  if (i < 0) return null;
  db.orders[i] = { ...db.orders[i], ...patch };
  saveLabDb(db);
  return db.orders[i];
}

export function collectSample(sampleId: string) {
  const db = loadLabDb();
  const i = db.samples.findIndex((s) => s.id === sampleId);
  if (i < 0) return null;
  const now = new Date().toISOString();
  db.samples[i] = {
    ...db.samples[i],
    status: "collected",
    collected_at: now,
    collected_by: db.session.staff_id,
    label_printed: true,
  };
  const oi = db.orders.findIndex((o) => o.id === db.samples[i].order_id);
  if (oi >= 0) {
    db.orders[oi] = { ...db.orders[oi], status: "collected", collected_at: now };
  }
  saveLabDb(db);
  return db.samples[i];
}

export function accessionSample(sampleId: string) {
  const db = loadLabDb();
  const i = db.samples.findIndex((s) => s.id === sampleId);
  if (i < 0) return null;
  const sample = db.samples[i];
  if (sample.status === "rejected") return sample;
  const now = new Date().toISOString();
  db.samples[i] = {
    ...sample,
    status: "accessioned",
    accessioned_at: now,
    accessioned_by: db.session.staff_id,
  };
  const oi = db.orders.findIndex((o) => o.id === sample.order_id);
  if (oi >= 0) {
    const order = { ...db.orders[oi], status: "accessioned" as const, accessioned_at: now };
    db.orders[oi] = order;
    consumeInventory(db, order);
    // create draft results for each test if missing
    for (const it of order.items) {
      const exists = db.results.some((r) => r.order_id === order.id && r.test_code === it.code);
      if (exists) continue;
      const def = getTestDef(it.code);
      db.results.unshift({
        id: uid("lr"),
        order_id: order.id,
        patient_id: order.patient_id,
        sample_id: sample.id,
        test_code: it.code,
        test_name_ar: it.name_ar,
        test_name_en: it.name_en,
        value: "",
        unit: def?.unit ?? "",
        ref_range: def?.ref_text_ar ?? "",
        flag: "normal",
        status: "draft",
        qc_passed: false,
        amendments: [],
      });
    }
    db.orders[oi] = { ...order, status: "processing" };
    db.samples[i] = { ...db.samples[i], status: "in_process" };
  }
  saveLabDb(db);
  return db.samples[i];
}

export function rejectSample(sampleId: string, reason: LabRejectionReason, notes?: string) {
  const db = loadLabDb();
  const i = db.samples.findIndex((s) => s.id === sampleId);
  if (i < 0) return null;
  const now = new Date().toISOString();
  db.samples[i] = {
    ...db.samples[i],
    status: "rejected",
    rejection_reason: reason,
    rejection_notes: notes,
    rejected_at: now,
    rejected_by: db.session.staff_id,
  };
  const oi = db.orders.findIndex((o) => o.id === db.samples[i].order_id);
  if (oi >= 0) db.orders[oi] = { ...db.orders[oi], status: "cancelled", notes: `Sample rejected: ${reason}` };
  saveLabDb(db);
  return db.samples[i];
}

export function markLabelPrinted(sampleId: string) {
  const db = loadLabDb();
  const i = db.samples.findIndex((s) => s.id === sampleId);
  if (i < 0) return null;
  db.samples[i] = { ...db.samples[i], label_printed: true };
  saveLabDb(db);
  return db.samples[i];
}

const DELTA_THRESHOLD_PCT = 20;

export function computeDelta(
  db: LabDb,
  patientId: string,
  testCode: string,
  value: string,
  excludeId?: string,
): { previous_value: string | null; delta_percent: number | null; delta_flag: "ok" | "delta" | null } {
  const num = Number(value);
  if (Number.isNaN(num)) return { previous_value: null, delta_percent: null, delta_flag: null };
  const prior = db.results
    .filter((x) =>
      x.patient_id === patientId
      && x.test_code === testCode
      && x.id !== excludeId
      && x.value
      && (x.status === "released" || x.status === "signed_off" || x.status === "validated"),
    )
    .sort((a, b) => (b.released_at ?? b.signed_off_at ?? "").localeCompare(a.released_at ?? a.signed_off_at ?? ""))[0];
  if (!prior) return { previous_value: null, delta_percent: null, delta_flag: null };
  const prev = Number(prior.value);
  if (Number.isNaN(prev) || prev === 0) return { previous_value: prior.value, delta_percent: null, delta_flag: null };
  const pct = Math.round(((num - prev) / Math.abs(prev)) * 1000) / 10;
  return {
    previous_value: prior.value,
    delta_percent: pct,
    delta_flag: Math.abs(pct) >= DELTA_THRESHOLD_PCT ? "delta" : "ok",
  };
}

export function enterResultValue(id: string, value: string) {
  const db = loadLabDb();
  const i = db.results.findIndex((r) => r.id === id);
  if (i < 0) return null;
  const r = db.results[i];
  const flag = flagFromValue(r.test_code, value);
  const def = getTestDef(r.test_code);
  const delta = computeDelta(db, r.patient_id, r.test_code, value, r.id);
  db.results[i] = {
    ...r,
    value,
    flag,
    unit: def?.unit ?? r.unit,
    ref_range: def?.ref_text_ar ?? r.ref_range,
    status: "pending_qc",
    qc_passed: false,
    entered_by: db.session.staff_id,
    ...delta,
  };

  if (flag === "critical") {
    const patient = db.patients.find((p) => p.id === r.patient_id);
    const alert: LabCriticalAlert = {
      id: uid("crit"),
      result_id: r.id,
      patient_id: r.patient_id,
      test_code: r.test_code,
      value,
      created_at: new Date().toISOString(),
      notified_to: patient?.referring_doctor ?? "مسؤول المختبر",
      acknowledged: false,
      channel: "in_app",
      attempts: 1,
    };
    db.critical_alerts = [alert, ...(db.critical_alerts ?? [])].slice(0, 100);
  }

  saveLabDb(db);
  return db.results[i];
}

export function acknowledgeCritical(id: string) {
  const db = loadLabDb();
  const i = db.critical_alerts.findIndex((a) => a.id === id);
  if (i < 0) return null;
  db.critical_alerts[i] = {
    ...db.critical_alerts[i],
    acknowledged: true,
    acknowledged_at: new Date().toISOString(),
    acknowledged_by: db.session.full_name,
    attempts: db.critical_alerts[i].attempts + 1,
  };
  saveLabDb(db);
  return db.critical_alerts[i];
}

function westgardRule(value: number, mean: number, sd: number): LabQcPoint["westgard"] {
  if (sd <= 0) return "pass";
  const z = Math.abs(value - mean) / sd;
  if (z >= 3) return "1-3s";
  if (z >= 2) return "1-2s";
  return "pass";
}

export function addQcPoint(input: {
  analyte: string; level: "L1" | "L2"; lot_number: string; mean: number; sd: number; value: number;
}) {
  const db = loadLabDb();
  const point: LabQcPoint = {
    id: uid("qc"),
    ...input,
    at: new Date().toISOString(),
    westgard: westgardRule(input.value, input.mean, input.sd),
    entered_by: db.session.staff_id,
  };
  db.qc_points = [point, ...(db.qc_points ?? [])].slice(0, 200);
  saveLabDb(db);
  return point;
}

export function runQc(id: string, pass: boolean, notes?: string) {
  const db = loadLabDb();
  const i = db.results.findIndex((r) => r.id === id);
  if (i < 0) return null;
  if (pass) {
    db.results[i] = {
      ...db.results[i],
      qc_passed: true,
      status: "validated",
      validated_by: db.session.staff_id,
      notes: notes ?? db.results[i].notes,
    };
  } else {
    db.results[i] = {
      ...db.results[i],
      qc_passed: false,
      status: "rejected",
      notes: notes ?? "QC failed",
    };
  }
  saveLabDb(db);
  return db.results[i];
}

export function signOffResult(id: string) {
  const db = loadLabDb();
  const i = db.results.findIndex((r) => r.id === id);
  if (i < 0) return null;
  const r = db.results[i];
  if (!r.qc_passed || (r.status !== "validated" && r.status !== "amended")) return null;
  const approver = db.session.staff_id;
  if (!db.settings.allow_same_user_approve && r.entered_by && r.entered_by === approver) {
    throw new Error("FOUR_EYES: approver must differ from enterer");
  }
  const now = new Date().toISOString();
  db.results[i] = {
    ...r,
    status: "signed_off",
    signed_off_by: approver,
    signed_off_at: now,
  };
  saveLabDb(db);
  return db.results[i];
}

export function releaseResult(id: string) {
  const db = loadLabDb();
  const i = db.results.findIndex((r) => r.id === id);
  if (i < 0) return null;
  const r = db.results[i];
  const needSign = db.settings.doctor_signoff_required;
  if (needSign && r.status !== "signed_off" && r.status !== "released") return null;
  if (!needSign && !r.qc_passed) return null;
  const now = new Date().toISOString();
  db.results[i] = { ...r, status: "released", released_at: now };
  // complete order if all results released
  const orderResults = db.results.filter((x) => x.order_id === r.order_id);
  if (orderResults.every((x) => x.status === "released" || x.id === id)) {
    const oi = db.orders.findIndex((o) => o.id === r.order_id);
    if (oi >= 0) {
      db.orders[oi] = { ...db.orders[oi], status: "completed", completed_at: now };
    }
    const si = db.samples.findIndex((s) => s.order_id === r.order_id);
    if (si >= 0) db.samples[si] = { ...db.samples[si], status: "done" };
  } else {
    const oi = db.orders.findIndex((o) => o.id === r.order_id);
    if (oi >= 0 && db.orders[oi].status === "processing") {
      db.orders[oi] = { ...db.orders[oi], status: "awaiting_validation" };
    }
  }
  saveLabDb(db);
  return db.results[i];
}

export function amendResult(id: string, newValue: string, reason: string) {
  const db = loadLabDb();
  const i = db.results.findIndex((r) => r.id === id);
  if (i < 0) return null;
  const r = db.results[i];
  const flag = flagFromValue(r.test_code, newValue);
  db.results[i] = {
    ...r,
    value: newValue,
    flag,
    status: "amended",
    qc_passed: false,
    amendments: [
      {
        at: new Date().toISOString(),
        by: db.session.full_name,
        from_value: r.value,
        to_value: newValue,
        reason,
      },
      ...r.amendments,
    ],
  };
  saveLabDb(db);
  return db.results[i];
}

export function updateResult(id: string, patch: Partial<LabResult>) {
  const db = loadLabDb();
  const i = db.results.findIndex((r) => r.id === id);
  if (i < 0) return null;
  db.results[i] = { ...db.results[i], ...patch };
  saveLabDb(db);
  return db.results[i];
}

export function recordPayment(invoiceId: string, amount: number, method: LabPayment["method"]) {
  const db = loadLabDb();
  const i = db.invoices.findIndex((inv) => inv.id === invoiceId);
  if (i < 0) return null;
  const inv = db.invoices[i];
  const payment: LabPayment = {
    id: uid("pay"),
    amount,
    method,
    at: new Date().toISOString(),
    receipt_number: `RCP-${5000 + inv.payments.length + db.invoices.reduce((s, x) => s + x.payments.length, 0)}`,
  };
  const paid_amount = inv.paid_amount + amount;
  let status = inv.status;
  if (paid_amount >= inv.patient_due) status = "paid";
  else if (paid_amount > 0) status = "partial";
  db.invoices[i] = {
    ...inv,
    paid_amount,
    status,
    payments: [payment, ...inv.payments],
  };
  saveLabDb(db);
  return { invoice: db.invoices[i], payment };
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
  db.inventory[i] = refreshStockStatus({ ...db.inventory[i], ...patch });
  saveLabDb(db);
  return db.inventory[i];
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
  return upsertStaff({ ...input, id: uid("ls") });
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

export function tatStatus(order: LabOrder): "ok" | "due_soon" | "overdue" {
  const due = new Date(order.due_at).getTime();
  const now = Date.now();
  if (order.status === "completed" || order.status === "cancelled") return "ok";
  if (now > due) return "overdue";
  if (due - now < 2 * 3600_000) return "due_soon";
  return "ok";
}
