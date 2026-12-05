"use client";

import { checkDispenseSafety } from "@/lib/pharmacy/interactions";
import type {
  PharmCredential, PharmDb, PharmDrug, PharmPatient, PharmPurchase, PharmSale,
  PharmSaleLine, PharmSession, PharmSupplier, PharmacyAccount,
} from "@/lib/pharmacy/types";

const KEY = "nexclin_pharmacy_db_v1";

function uid(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

function daysFromNow(d: number) {
  const x = new Date();
  x.setDate(x.getDate() + d);
  return x.toISOString().slice(0, 10);
}

function seed(): PharmDb {
  const now = new Date().toISOString();
  const pharmacy: PharmacyAccount = {
    id: "pharm-001",
    name: "صيدلية عمار",
    name_en: "Ammar Pharmacy",
    city: "رام الله",
    phone: "02-2988000",
    license_no: "PH-PS-2026-001",
    is_active: true,
    created_at: now,
    created_by_admin: true,
  };

  const credentials: PharmCredential[] = [
    {
      email: "ammar.pharmacy@nexclin.ps",
      password: "ammarking123",
      userId: "pharm-user-ammar",
      full_name: "عمار — الصيدلي",
      role: "pharmacist",
    },
  ];

  const suppliers: PharmSupplier[] = [
    { id: "sup-001", name: "شركة الدواء الفلسطينية", phone: "02-2400000", city: "رام الله", notes: "توريد أسبوعي", is_active: true },
    { id: "sup-002", name: "MediSupply Levant", phone: "09-2300000", city: "نابلس", notes: null, is_active: true },
  ];

  const drugs: PharmDrug[] = [
    { id: "d-001", barcode: "6281001001001", name_ar: "أموكسيسيلين 500mg", name_en: "Amoxicillin 500mg", dosage: "كبسولة كل 8 ساعات", form: "capsule", strength: "500mg", unit: "علبة 20", qty: 48, reorder_at: 15, buy_price: 12, sell_price: 22, expiry_date: daysFromNow(280), batch: "AX-2401", supplier_id: "sup-001", interaction_tags: ["antibiotic"], is_active: true },
    { id: "d-002", barcode: "6281001001002", name_ar: "إيبوبروفين 400mg", name_en: "Ibuprofen 400mg", dosage: "حبة عند الألم", form: "tablet", strength: "400mg", unit: "علبة 30", qty: 60, reorder_at: 20, buy_price: 8, sell_price: 15, expiry_date: daysFromNow(400), batch: "IB-2402", supplier_id: "sup-001", interaction_tags: ["nsaid"], is_active: true },
    { id: "d-003", barcode: "6281001001003", name_ar: "وارفارين 5mg", name_en: "Warfarin 5mg", dosage: "حسب INR", form: "tablet", strength: "5mg", unit: "علبة 30", qty: 18, reorder_at: 10, buy_price: 25, sell_price: 40, expiry_date: daysFromNow(200), batch: "WF-2403", supplier_id: "sup-002", interaction_tags: ["warfarin"], is_active: true },
    { id: "d-004", barcode: "6281001001004", name_ar: "باراسيتامول 500mg", name_en: "Paracetamol 500mg", dosage: "1–2 حبة كل 6 ساعات", form: "tablet", strength: "500mg", unit: "علبة 20", qty: 120, reorder_at: 30, buy_price: 3, sell_price: 7, expiry_date: daysFromNow(500), batch: "PC-2404", supplier_id: "sup-001", interaction_tags: [], is_active: true },
    { id: "d-005", barcode: "6281001001005", name_ar: "ميتفورمين 850mg", name_en: "Metformin 850mg", dosage: "حبة مع الطعام", form: "tablet", strength: "850mg", unit: "علبة 30", qty: 8, reorder_at: 12, buy_price: 10, sell_price: 18, expiry_date: daysFromNow(90), batch: "MF-2405", supplier_id: "sup-002", interaction_tags: ["metformin"], is_active: true },
    { id: "d-006", barcode: "6281001001006", name_ar: "أسبرين 100mg", name_en: "Aspirin 100mg", dosage: "حبة يومياً", form: "tablet", strength: "100mg", unit: "علبة 30", qty: 40, reorder_at: 15, buy_price: 5, sell_price: 10, expiry_date: daysFromNow(320), batch: "AS-2406", supplier_id: "sup-001", interaction_tags: ["aspirin", "nsaid"], is_active: true },
    { id: "d-007", barcode: "6281001001007", name_ar: "أوميبرازول 20mg", name_en: "Omeprazole 20mg", dosage: "كبسولة صباحاً", form: "capsule", strength: "20mg", unit: "علبة 14", qty: 35, reorder_at: 10, buy_price: 9, sell_price: 16, expiry_date: daysFromNow(250), batch: "OM-2407", supplier_id: "sup-002", interaction_tags: ["antacid"], is_active: true },
    { id: "d-008", barcode: "6281001001008", name_ar: "سيتيريزين 10mg", name_en: "Cetirizine 10mg", dosage: "حبة مساءً", form: "tablet", strength: "10mg", unit: "علبة 10", qty: 55, reorder_at: 15, buy_price: 4, sell_price: 9, expiry_date: daysFromNow(180), batch: "CT-2408", supplier_id: "sup-001", interaction_tags: [], is_active: true },
  ];

  const patients: PharmPatient[] = [
    { id: "pp-001", national_id: "401234567", full_name: "محمد أحمد منصور", phone: "0599111000", gender: "male", date_of_birth: "1988-03-12", allergies: ["بنسلين"], notes: null, created_at: now },
    { id: "pp-002", national_id: "409876543", full_name: "لينا سمير عودة", phone: "0599222000", gender: "female", date_of_birth: "1995-07-22", allergies: [], notes: null, created_at: now },
  ];

  const purchases: PharmPurchase[] = [
    {
      id: "pur-001", supplier_id: "sup-001", supplier_name: "شركة الدواء الفلسطينية",
      invoice_ref: "SUP-2026-0110", purchase_date: daysFromNow(-20),
      lines: [
        { drug_id: "d-001", drug_name: "أموكسيسيلين 500mg", qty: 50, unit_cost: 12, line_total: 600, expiry_date: daysFromNow(280), batch: "AX-2401" },
        { drug_id: "d-004", drug_name: "باراسيتامول 500mg", qty: 100, unit_cost: 3, line_total: 300, expiry_date: daysFromNow(500), batch: "PC-2404" },
      ],
      total: 900, notes: "طلب دوري", created_at: now,
    },
  ];

  const sales: PharmSale[] = [
    {
      id: "sale-001", pharmacy_id: pharmacy.id, invoice_number: "RX-2026-0001",
      patient_id: "pp-002", patient_name: "لينا سمير عودة", national_id: "409876543",
      has_prescription: false, prescription_ref: null,
      lines: [{ drug_id: "d-004", drug_name: "باراسيتامول 500mg", qty: 1, unit_price: 7, buy_price: 3, discount: 0, line_total: 7 }],
      subtotal: 7, discount: 0, tax_rate: 0.16, tax_amount: 1.12, total: 8.12,
      payment_method: "cash", interaction_warnings: [], sold_by: "عمار — الصيدلي", sold_at: now,
    },
  ];

  return {
    pharmacy,
    credentials,
    session: null,
    drugs,
    patients,
    sales,
    suppliers,
    purchases,
    settings: { tax_rate: 0.16, currency: "ILS" },
  };
}

export function loadPharmDb(): PharmDb {
  if (typeof window === "undefined") return seed();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      const fresh = seed();
      localStorage.setItem(KEY, JSON.stringify(fresh));
      return fresh;
    }
    return { ...seed(), ...JSON.parse(raw) } as PharmDb;
  } catch {
    return seed();
  }
}

export function savePharmDb(db: PharmDb) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(db));
}

export function resetPharmDb() {
  const fresh = seed();
  savePharmDb(fresh);
  return fresh;
}

export function getPharmSession(): PharmSession | null {
  return loadPharmDb().session;
}

export function setPharmSession(session: PharmSession | null) {
  const db = loadPharmDb();
  db.session = session;
  savePharmDb(db);
  return session;
}

export function findPharmCredential(email: string, password: string): PharmCredential | null {
  const db = loadPharmDb();
  const emailNorm = email.trim().toLowerCase();
  const fromDb = db.credentials.find((c) => c.email === emailNorm && c.password === password);
  if (fromDb) return fromDb;
  if (typeof window !== "undefined") {
    try {
      const extras = JSON.parse(localStorage.getItem("nexclin_pharmacy_creds_extra") || "[]") as PharmCredential[];
      return extras.find((c) => c.email === emailNorm && c.password === password) ?? null;
    } catch {
      return null;
    }
  }
  return null;
}

/** Server-safe static credential check for API (seed defaults + provisioned in cookie body). */
export const STATIC_PHARM_CREDENTIALS: PharmCredential[] = [
  {
    email: "ammar.pharmacy@nexclin.ps",
    password: "ammarking123",
    userId: "pharm-user-ammar",
    full_name: "عمار — الصيدلي",
    role: "pharmacist",
  },
];

export function searchDrugs(q: string): PharmDrug[] {
  const db = loadPharmDb();
  const s = q.trim().toLowerCase();
  if (!s) return db.drugs.filter((d) => d.is_active);
  return db.drugs.filter(
    (d) =>
      d.is_active &&
      (d.name_ar.includes(q) ||
        d.name_en.toLowerCase().includes(s) ||
        d.barcode.includes(s) ||
        d.dosage.includes(q)),
  );
}

export function findPatientByNationalId(nid: string): PharmPatient | null {
  const db = loadPharmDb();
  return db.patients.find((p) => p.national_id === nid.trim()) ?? null;
}

export function upsertPatient(input: Omit<PharmPatient, "id" | "created_at"> & { id?: string }): PharmPatient {
  const db = loadPharmDb();
  const existing = db.patients.find((p) => p.national_id === input.national_id.trim());
  if (existing) {
    Object.assign(existing, {
      full_name: input.full_name,
      phone: input.phone,
      gender: input.gender,
      date_of_birth: input.date_of_birth,
      allergies: input.allergies,
      notes: input.notes,
    });
    savePharmDb(db);
    return existing;
  }
  const patient: PharmPatient = {
    id: input.id ?? uid("pp"),
    national_id: input.national_id.trim(),
    full_name: input.full_name,
    phone: input.phone,
    gender: input.gender,
    date_of_birth: input.date_of_birth,
    allergies: input.allergies,
    notes: input.notes,
    created_at: new Date().toISOString(),
  };
  db.patients.unshift(patient);
  savePharmDb(db);
  return patient;
}

export function createSale(input: {
  patient_id: string | null;
  patient_name: string | null;
  national_id: string | null;
  has_prescription: boolean;
  prescription_ref: string | null;
  lines: { drug_id: string; qty: number; unit_price?: number; discount?: number }[];
  discount: number;
  payment_method: PharmSale["payment_method"];
  sold_by: string;
}): { sale: PharmSale; warnings: string[] } {
  const db = loadPharmDb();
  const lines: PharmSaleLine[] = [];
  const tags: string[][] = [];
  const names: string[] = [];

  for (const l of input.lines) {
    const drug = db.drugs.find((d) => d.id === l.drug_id);
    if (!drug) throw new Error("Drug not found");
    if (drug.qty < l.qty) throw new Error(`مخزون غير كافٍ: ${drug.name_ar}`);
    const unit = l.unit_price ?? drug.sell_price;
    const disc = l.discount ?? 0;
    const line_total = Math.max(0, unit * l.qty - disc);
    lines.push({
      drug_id: drug.id,
      drug_name: drug.name_ar,
      qty: l.qty,
      unit_price: unit,
      buy_price: drug.buy_price,
      discount: disc,
      line_total,
    });
    tags.push(drug.interaction_tags);
    names.push(drug.name_ar);
    drug.qty -= l.qty;
  }

  const patient = input.patient_id ? db.patients.find((p) => p.id === input.patient_id) : null;
  const warnings = checkDispenseSafety(tags, patient?.allergies ?? [], names);

  const subtotal = lines.reduce((s, x) => s + x.line_total, 0);
  const discount = input.discount || 0;
  const afterDisc = Math.max(0, subtotal - discount);
  const tax_rate = db.settings.tax_rate;
  const tax_amount = Math.round(afterDisc * tax_rate * 100) / 100;
  const total = Math.round((afterDisc + tax_amount) * 100) / 100;

  const sale: PharmSale = {
    id: uid("sale"),
    pharmacy_id: db.pharmacy.id,
    invoice_number: `RX-${new Date().getFullYear()}-${String(db.sales.length + 1).padStart(4, "0")}`,
    patient_id: input.patient_id,
    patient_name: input.patient_name ?? patient?.full_name ?? null,
    national_id: input.national_id ?? patient?.national_id ?? null,
    has_prescription: input.has_prescription,
    prescription_ref: input.prescription_ref,
    lines,
    subtotal,
    discount,
    tax_rate,
    tax_amount,
    total,
    payment_method: input.payment_method,
    interaction_warnings: warnings,
    sold_by: input.sold_by,
    sold_at: new Date().toISOString(),
  };
  db.sales.unshift(sale);
  savePharmDb(db);
  return { sale, warnings };
}

export function addPurchase(input: {
  supplier_id: string;
  invoice_ref: string;
  purchase_date: string;
  lines: { drug_id: string; qty: number; unit_cost: number; expiry_date: string; batch: string }[];
  notes: string | null;
}): PharmPurchase {
  const db = loadPharmDb();
  const supplier = db.suppliers.find((s) => s.id === input.supplier_id);
  if (!supplier) throw new Error("Supplier missing");
  const lines = input.lines.map((l) => {
    const drug = db.drugs.find((d) => d.id === l.drug_id);
    if (!drug) throw new Error("Drug missing");
    drug.qty += l.qty;
    drug.buy_price = l.unit_cost;
    drug.expiry_date = l.expiry_date;
    drug.batch = l.batch;
    drug.supplier_id = supplier.id;
    return {
      drug_id: l.drug_id,
      drug_name: drug.name_ar,
      qty: l.qty,
      unit_cost: l.unit_cost,
      line_total: l.qty * l.unit_cost,
      expiry_date: l.expiry_date,
      batch: l.batch,
    };
  });
  const purchase: PharmPurchase = {
    id: uid("pur"),
    supplier_id: supplier.id,
    supplier_name: supplier.name,
    invoice_ref: input.invoice_ref,
    purchase_date: input.purchase_date,
    lines,
    total: lines.reduce((s, x) => s + x.line_total, 0),
    notes: input.notes,
    created_at: new Date().toISOString(),
  };
  db.purchases.unshift(purchase);
  savePharmDb(db);
  return purchase;
}

export function upsertDrug(drug: PharmDrug) {
  const db = loadPharmDb();
  const i = db.drugs.findIndex((d) => d.id === drug.id);
  if (i >= 0) db.drugs[i] = drug;
  else db.drugs.unshift(drug);
  savePharmDb(db);
  return drug;
}

export function addSupplier(s: Omit<PharmSupplier, "id">): PharmSupplier {
  const db = loadPharmDb();
  const row: PharmSupplier = { ...s, id: uid("sup") };
  db.suppliers.unshift(row);
  savePharmDb(db);
  return row;
}

export function provisionPharmacy(input: {
  pharmacy_name: string;
  city: string;
  phone: string;
  pharmacist_name: string;
  email: string;
  password: string;
}): { pharmacy: PharmacyAccount; credential: PharmCredential } {
  const db = loadPharmDb();
  const pharmacy: PharmacyAccount = {
    id: uid("pharm"),
    name: input.pharmacy_name,
    name_en: input.pharmacy_name,
    city: input.city,
    phone: input.phone,
    license_no: `PH-${Date.now().toString().slice(-6)}`,
    is_active: true,
    created_at: new Date().toISOString(),
    created_by_admin: true,
  };
  const credential: PharmCredential = {
    email: input.email.trim().toLowerCase(),
    password: input.password,
    userId: uid("pharm-user"),
    full_name: input.pharmacist_name,
    role: "pharmacist",
  };
  db.pharmacy = pharmacy;
  db.credentials = [credential, ...db.credentials.filter((c) => c.email !== credential.email)];
  savePharmDb(db);
  // Also stash provisioned creds for middleware/API (localStorage only — demo)
  if (typeof window !== "undefined") {
    const key = "nexclin_pharmacy_creds_extra";
    const extra: PharmCredential[] = JSON.parse(localStorage.getItem(key) || "[]");
    const next = [credential, ...extra.filter((c) => c.email !== credential.email)];
    localStorage.setItem(key, JSON.stringify(next));
  }
  return { pharmacy, credential };
}

export function patientPurchaseHistory(patientId: string): PharmSale[] {
  return loadPharmDb().sales.filter((s) => s.patient_id === patientId);
}

export function todaySalesTotal(): { count: number; total: number } {
  const today = new Date().toISOString().slice(0, 10);
  const sales = loadPharmDb().sales.filter((s) => s.sold_at.slice(0, 10) === today);
  return { count: sales.length, total: sales.reduce((s, x) => s + x.total, 0) };
}

export function lowStockDrugs(): PharmDrug[] {
  return loadPharmDb().drugs.filter((d) => d.is_active && d.qty <= d.reorder_at);
}

export function expiringSoon(days = 90): PharmDrug[] {
  const limit = daysFromNow(days);
  return loadPharmDb().drugs.filter((d) => d.is_active && d.expiry_date <= limit);
}

export function profitSummary() {
  const db = loadPharmDb();
  let revenue = 0;
  let cost = 0;
  for (const sale of db.sales) {
    revenue += sale.total;
    for (const line of sale.lines) cost += line.buy_price * line.qty;
  }
  return { revenue, cost, profit: Math.round((revenue - cost) * 100) / 100 };
}

export { uid };
