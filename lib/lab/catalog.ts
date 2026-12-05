/** Clinical test catalog with reference ranges + reagent consumption. */

export interface LabTestDef {
  code: string;
  name_ar: string;
  name_en: string;
  price: number;
  unit: string;
  /** Inclusive numeric bounds when applicable */
  ref_low: number | null;
  ref_high: number | null;
  ref_text_ar: string;
  ref_text_en: string;
  tat_hours: number;
  /** Inventory SKUs consumed when order is accessioned */
  consumes: { sku: string; qty: number }[];
}

export const LAB_TEST_CATALOG: LabTestDef[] = [
  {
    code: "CBC-HGB", name_ar: "هيموغلوبين", name_en: "Hemoglobin", price: 20, unit: "g/dL",
    ref_low: 12, ref_high: 15, ref_text_ar: "12–15", ref_text_en: "12–15",
    tat_hours: 4, consumes: [{ sku: "RGT-CBC-01", qty: 1 }, { sku: "TUBE-EDTA", qty: 1 }],
  },
  {
    code: "CBC", name_ar: "صورة دم كاملة", name_en: "CBC", price: 40, unit: "—",
    ref_low: null, ref_high: null, ref_text_ar: "حسب المكوّنات", ref_text_en: "Panel components",
    tat_hours: 4, consumes: [{ sku: "RGT-CBC-01", qty: 1 }, { sku: "TUBE-EDTA", qty: 1 }],
  },
  {
    code: "FER", name_ar: "فيريتين", name_en: "Ferritin", price: 55, unit: "ng/mL",
    ref_low: 30, ref_high: 400, ref_text_ar: "30–400", ref_text_en: "30–400",
    tat_hours: 8, consumes: [{ sku: "RGT-CBC-01", qty: 1 }],
  },
  {
    code: "FBS", name_ar: "سكر صائم", name_en: "Fasting glucose", price: 25, unit: "mg/dL",
    ref_low: 70, ref_high: 99, ref_text_ar: "70–99", ref_text_en: "70–99",
    tat_hours: 2, consumes: [{ sku: "RGT-GLU", qty: 1 }],
  },
  {
    code: "HBA1C", name_ar: "تراكمي", name_en: "HbA1c", price: 60, unit: "%",
    ref_low: null, ref_high: 5.6, ref_text_ar: "< 5.7", ref_text_en: "< 5.7",
    tat_hours: 6, consumes: [{ sku: "RGT-GLU", qty: 1 }, { sku: "CTRL-L1", qty: 1 }],
  },
  {
    code: "LIPID", name_ar: "دهون", name_en: "Lipid panel", price: 70, unit: "mg/dL",
    ref_low: null, ref_high: null, ref_text_ar: "حسب المكوّنات", ref_text_en: "Panel components",
    tat_hours: 6, consumes: [{ sku: "RGT-GLU", qty: 1 }],
  },
  {
    code: "CRP", name_ar: "CRP", name_en: "CRP", price: 45, unit: "mg/L",
    ref_low: 0, ref_high: 5, ref_text_ar: "0–5", ref_text_en: "0–5",
    tat_hours: 3, consumes: [{ sku: "RGT-CBC-01", qty: 1 }],
  },
  {
    code: "TSH", name_ar: "الغدة الدرقية TSH", name_en: "TSH", price: 50, unit: "mIU/L",
    ref_low: 0.4, ref_high: 4.0, ref_text_ar: "0.4–4.0", ref_text_en: "0.4–4.0",
    tat_hours: 8, consumes: [{ sku: "CTRL-L1", qty: 1 }],
  },
  {
    code: "TROP", name_ar: "تروبونين", name_en: "Troponin", price: 85, unit: "ng/L",
    ref_low: 0, ref_high: 14, ref_text_ar: "0–14", ref_text_en: "0–14",
    tat_hours: 1, consumes: [{ sku: "RGT-CBC-01", qty: 1 }],
  },
  {
    code: "ABG", name_ar: "غازات الدم", name_en: "Arterial blood gas", price: 90, unit: "—",
    ref_low: null, ref_high: null, ref_text_ar: "حسب الغازات", ref_text_en: "Gas panel",
    tat_hours: 1, consumes: [{ sku: "TUBE-EDTA", qty: 1 }],
  },
];

export function getTestDef(code: string) {
  return LAB_TEST_CATALOG.find((t) => t.code === code) ?? null;
}

export function flagFromValue(code: string, raw: string): "normal" | "high" | "low" | "critical" {
  const def = getTestDef(code);
  const num = Number(raw);
  if (!def || Number.isNaN(num)) return "normal";
  if (def.ref_low != null && num < def.ref_low) {
    if (def.ref_low - num >= (def.ref_high ?? def.ref_low) * 0.25) return "critical";
    return "low";
  }
  if (def.ref_high != null && num > def.ref_high) {
    if (num - def.ref_high >= def.ref_high * 0.25) return "critical";
    return "high";
  }
  return "normal";
}
