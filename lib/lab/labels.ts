import type {
  LabInvoiceStatus, LabOrderStatus, LabRejectionReason, LabResultStatus,
  LabSampleStatus, LabStaffRole, StockStatus,
} from "@/lib/lab/types";
import { LAB_TEST_CATALOG } from "@/lib/lab/catalog";

export const ORDER_STATUS: Record<LabOrderStatus, { ar: string; en: string; tone: string }> = {
  ordered: { ar: "مطلوب", en: "Ordered", tone: "bg-slate-100 text-slate-700" },
  collected: { ar: "تم السحب", en: "Collected", tone: "bg-sky-100 text-sky-800" },
  accessioned: { ar: "مُدخَل", en: "Accessioned", tone: "bg-indigo-100 text-indigo-800" },
  processing: { ar: "قيد التحليل", en: "Processing", tone: "bg-cyan-100 text-cyan-800" },
  awaiting_validation: { ar: "بانتظار التحقق", en: "Awaiting validation", tone: "bg-amber-100 text-amber-800" },
  completed: { ar: "مكتمل", en: "Completed", tone: "bg-emerald-100 text-emerald-800" },
  cancelled: { ar: "ملغى", en: "Cancelled", tone: "bg-rose-100 text-rose-700" },
};

export const SAMPLE_STATUS: Record<LabSampleStatus, { ar: string; en: string; tone: string }> = {
  pending_collection: { ar: "بانتظار السحب", en: "Pending collection", tone: "bg-slate-100 text-slate-700" },
  collected: { ar: "مسحوب", en: "Collected", tone: "bg-sky-100 text-sky-800" },
  accessioned: { ar: "مُدخَل", en: "Accessioned", tone: "bg-indigo-100 text-indigo-800" },
  rejected: { ar: "مرفوض", en: "Rejected", tone: "bg-rose-100 text-rose-700" },
  in_process: { ar: "قيد التحليل", en: "In process", tone: "bg-cyan-100 text-cyan-800" },
  done: { ar: "منجز", en: "Done", tone: "bg-emerald-100 text-emerald-800" },
};

export const REJECTION_REASON: Record<LabRejectionReason, { ar: string; en: string }> = {
  hemolyzed: { ar: "انحلال دم", en: "Hemolyzed" },
  insufficient: { ar: "كمية غير كافية", en: "Insufficient volume" },
  mislabelled: { ar: "خطأ في التسمية", en: "Mislabeled" },
  clotted: { ar: "متخثر", en: "Clotted" },
  wrong_tube: { ar: "أنبوب خاطئ", en: "Wrong tube" },
  delayed: { ar: "تأخير النقل", en: "Transport delay" },
  other: { ar: "أخرى", en: "Other" },
};

export const RESULT_STATUS: Record<LabResultStatus, { ar: string; en: string; tone: string }> = {
  draft: { ar: "مسودة", en: "Draft", tone: "bg-slate-100 text-slate-700" },
  pending_qc: { ar: "بانتظار QC", en: "Pending QC", tone: "bg-amber-100 text-amber-800" },
  validated: { ar: "معتمد فنياً", en: "Validated", tone: "bg-teal-100 text-teal-800" },
  signed_off: { ar: "موقّع طبياً", en: "Signed off", tone: "bg-violet-100 text-violet-800" },
  released: { ar: "مُصدر", en: "Released", tone: "bg-emerald-100 text-emerald-800" },
  amended: { ar: "معدَّل", en: "Amended", tone: "bg-orange-100 text-orange-800" },
  rejected: { ar: "مرفوض", en: "Rejected", tone: "bg-rose-100 text-rose-700" },
};

export const INVOICE_STATUS: Record<LabInvoiceStatus, { ar: string; en: string; tone: string }> = {
  draft: { ar: "مسودة", en: "Draft", tone: "bg-slate-100 text-slate-700" },
  issued: { ar: "صادرة", en: "Issued", tone: "bg-cyan-100 text-cyan-800" },
  paid: { ar: "مدفوعة", en: "Paid", tone: "bg-emerald-100 text-emerald-800" },
  partial: { ar: "جزئي", en: "Partial", tone: "bg-amber-100 text-amber-800" },
  insurance_pending: { ar: "تأمين معلّق", en: "Insurance pending", tone: "bg-violet-100 text-violet-800" },
  void: { ar: "ملغاة", en: "Void", tone: "bg-rose-100 text-rose-700" },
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

export const PRIORITY_LABEL = {
  routine: { ar: "عادي", en: "Routine", tone: "bg-slate-100 text-slate-700" },
  urgent: { ar: "عاجل", en: "Urgent", tone: "bg-amber-100 text-amber-800" },
  stat: { ar: "فوري STAT", en: "STAT", tone: "bg-rose-100 text-rose-700" },
} as const;

/** @deprecated use LAB_TEST_CATALOG — kept for gradual migration */
export const TEST_CATALOG = LAB_TEST_CATALOG.map((t) => ({
  code: t.code,
  name_ar: t.name_ar,
  name_en: t.name_en,
  price: t.price,
  tat_hours: t.tat_hours,
}));
