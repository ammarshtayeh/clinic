import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard, Users, FlaskConical, FileCheck2, Receipt,
  Package, UserCog, Settings, Building2, Microscope, TestTubes, FileText, Activity,
} from "lucide-react";
import type { LabModuleId } from "@/lib/lab/types";

export type { LabModuleId };

export interface LabNavItem {
  id: LabModuleId;
  href: string;
  icon: LucideIcon;
  labelAr: string;
  labelEn: string;
}

/** Core navigation for laboratory & medical-center product. */
export const LAB_NAV: LabNavItem[] = [
  { id: "dashboard", href: "/lab/dashboard", icon: LayoutDashboard, labelAr: "لوحة التحكم", labelEn: "Dashboard" },
  { id: "patients", href: "/lab/patients", icon: Users, labelAr: "المراجعون", labelEn: "Patients" },
  { id: "orders", href: "/lab/orders", icon: FlaskConical, labelAr: "طلبات التحاليل", labelEn: "Test orders" },
  { id: "samples", href: "/lab/samples", icon: TestTubes, labelAr: "العينات", labelEn: "Samples" },
  { id: "results", href: "/lab/results", icon: FileCheck2, labelAr: "النتائج", labelEn: "Results" },
  { id: "quality", href: "/lab/quality", icon: Activity, labelAr: "الجودة والأجهزة", labelEn: "QC & instruments" },
  { id: "reports", href: "/lab/reports", icon: FileText, labelAr: "التقارير", labelEn: "Reports" },
  { id: "billing", href: "/lab/billing", icon: Receipt, labelAr: "الفوترة", labelEn: "Billing" },
  { id: "inventory", href: "/lab/inventory", icon: Package, labelAr: "المخزون", labelEn: "Inventory" },
  { id: "staff", href: "/lab/staff", icon: UserCog, labelAr: "الطاقم", labelEn: "Staff" },
  { id: "facilities", href: "/lab/facilities", icon: Building2, labelAr: "المرافق", labelEn: "Facilities" },
  { id: "settings", href: "/lab/settings", icon: Settings, labelAr: "الإعدادات", labelEn: "Settings" },
];

export const LAB_MODULES_META = {
  icon: Microscope,
  accent: "#0d9488",
  sidebarFrom: "#042f2e",
  sidebarTo: "#0f172a",
} as const;

export function moduleFromPath(pathname: string): LabModuleId | null {
  const hit = LAB_NAV.find((n) => pathname === n.href || pathname.startsWith(`${n.href}/`));
  return hit?.id ?? null;
}
