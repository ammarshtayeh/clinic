import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard, Users, FlaskConical, FileCheck2, Receipt,
  Package, UserCog, Settings, Building2, Microscope,
} from "lucide-react";

export type LabModuleId =
  | "dashboard"
  | "patients"
  | "orders"
  | "results"
  | "billing"
  | "inventory"
  | "staff"
  | "facilities"
  | "settings";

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
  { id: "results", href: "/lab/results", icon: FileCheck2, labelAr: "النتائج", labelEn: "Results" },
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
