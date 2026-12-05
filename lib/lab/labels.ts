import type {
  LabInvoiceStatus, LabOrderStatus, LabResultStatus, LabStaffRole, StockStatus,
} from "@/lib/lab/types";

export const ORDER_STATUS: Record<LabOrderStatus, { ar: string; en: string; tone: string }> = {
  received: { ar: "مستلم", en: "Received", tone: "bg-slate-100 text-slate-700" },
  processing: { ar: "قيد التحليل", en: "Processing", tone: "bg-cyan-100 text-cyan-800" },
  awaiting_validation: { ar: "بانتظار التحقق", en: "Awaiting validation", tone: "bg-amber-100 text-amber-800" },
  completed: { ar: "مكتمل", en: "Completed", tone: "bg-emerald-100 text-emerald-800" },
  cancelled: { ar: "ملغى", en: "Cancelled", tone: "bg-rose-100 text-rose-700" },
};

export const RESULT_STATUS: Record<LabResultStatus, { ar: string; en: string; tone: string }> = {
  draft: { ar: "مسودة", en: "Draft", tone: "bg-slate-100 text-slate-700" },
  pending_qc: { ar: "بانتظار QC", en: "Pending QC", tone: "bg-amber-100 text-amber-800" },
  validated: { ar: "معتمد", en: "Validated", tone: "bg-teal-100 text-teal-800" },
  released: { ar: "مُصدر", en: "Released", tone: "bg-emerald-100 text-emerald-800" },
  rejected: { ar: "مرفوض", en: "Rejected", tone: "bg-rose-100 text-rose-700" },
};

export const INVOICE_STATUS: Record<LabInvoiceStatus, { ar: string; en: string; tone: string }> = {
  draft: { ar: "مسودة", en: "Draft", tone: "bg-slate-100 text-slate-700" },
  issued: { ar: "صادرة", en: "Issued", tone: "bg-cyan-100 text-cyan-800" },
  paid: { ar: "مدفوعة", en: "Paid", tone: "bg-emerald-100 text-emerald-800" },
  partial: { ar: "جزئي", en: "Partial", tone: "bg-amber-100 text-amber-800" },
  insurance_pending: { ar: "تأمين معلّق", en: "Insurance pending", tone: "bg-violet-100 text-violet-800" },
};

export const STOCK_STATUS: Record<StockStatus, { ar: string; en: string; tone: string }> = {
  ok: { ar: "متوفر", en: "In stock", tone: "bg-emerald-100 text-emerald-800" },
  low: { ar: "منخفض", en: "Low", tone: "bg-amber-100 text-amber-800" },
  expired: { ar: "منتهي", en: "Expired", tone: "bg-rose-100 text-rose-700" },
  ordered: { ar: "مطلوب", en: "Ordered", tone: "bg-slate-100 text-slate-700" },
};

export const STAFF_ROLE: Record<LabStaffRole, { ar: string; en: string }> = {
  manager: { ar: "مدير", en: "Manager" },
  lab_tech: { ar: "فني مختبر", en: "Lab tech" },
  receptionist: { ar: "استقبال", en: "Reception" },
  pathologist: { ar: "أخصائي أمراض", en: "Pathologist" },
  referring_doctor: { ar: "طبيب محوّل", en: "Referring doctor" },
};

export const TEST_CATALOG = [
  { code: "CBC", name_ar: "صورة دم كاملة", name_en: "CBC", price: 40 },
  { code: "FBS", name_ar: "سكر صائم", name_en: "Fasting glucose", price: 25 },
  { code: "HBA1C", name_ar: "تراكمي", name_en: "HbA1c", price: 60 },
  { code: "LIPID", name_ar: "دهون", name_en: "Lipid panel", price: 70 },
  { code: "CRP", name_ar: "CRP", name_en: "CRP", price: 45 },
  { code: "FER", name_ar: "فيريتين", name_en: "Ferritin", price: 55 },
  { code: "TSH", name_ar: "الغدة الدرقية TSH", name_en: "TSH", price: 50 },
  { code: "TROP", name_ar: "تروبونين", name_en: "Troponin", price: 85 },
] as const;
