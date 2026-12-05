import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard, Package, Pill, ShoppingCart, Users, Truck, FileText, Settings,
} from "lucide-react";
import type { PharmModuleId, PharmRole } from "@/lib/pharmacy/types";

export interface PharmNavItem {
  id: PharmModuleId;
  href: string;
  icon: LucideIcon;
  labelAr: string;
  labelEn: string;
}

export const PHARM_NAV: PharmNavItem[] = [
  { id: "dashboard", href: "/pharmacy/dashboard", icon: LayoutDashboard, labelAr: "لوحة التحكم", labelEn: "Dashboard" },
  { id: "catalog", href: "/pharmacy/catalog", icon: Package, labelAr: "الكتالوج والمخزون", labelEn: "Catalog & stock" },
  { id: "dispense", href: "/pharmacy/dispense", icon: Pill, labelAr: "الصرف", labelEn: "Dispense" },
  { id: "pos", href: "/pharmacy/pos", icon: ShoppingCart, labelAr: "نقطة البيع", labelEn: "POS" },
  { id: "patients", href: "/pharmacy/patients", icon: Users, labelAr: "المراجعون", labelEn: "Patients" },
  { id: "suppliers", href: "/pharmacy/suppliers", icon: Truck, labelAr: "الموردون", labelEn: "Suppliers" },
  { id: "reports", href: "/pharmacy/reports", icon: FileText, labelAr: "التقارير", labelEn: "Reports" },
  { id: "settings", href: "/pharmacy/settings", icon: Settings, labelAr: "الإعدادات", labelEn: "Settings" },
];

const ROLE_MODULES: Record<PharmRole, PharmModuleId[]> = {
  owner: ["dashboard", "catalog", "dispense", "pos", "patients", "suppliers", "reports", "settings"],
  pharmacist: ["dashboard", "catalog", "dispense", "pos", "patients", "suppliers", "reports", "settings"],
  assistant: ["dashboard", "catalog", "dispense", "pos", "patients", "reports"],
};

export function canAccessPharmModule(role: PharmRole, module: PharmModuleId): boolean {
  return ROLE_MODULES[role]?.includes(module) ?? false;
}

export function moduleFromPath(pathname: string): PharmModuleId | null {
  const hit = PHARM_NAV.find((n) => pathname === n.href || pathname.startsWith(`${n.href}/`));
  return hit?.id ?? null;
}
