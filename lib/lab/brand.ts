import { BRAND } from "@/lib/brand";

/** Lab / medical-center product brand (separate from clinic portal copy). */
export const LAB_BRAND = {
  ...BRAND,
  productName: "NEXCLIN Lab",
  productNameAr: "NEXCLIN للمختبرات",
  tagline: "إدارة المختبرات والمراكز الطبية",
  taglineEn: "Laboratory & medical center management",
  description: "نظام متكامل لطلبات التحاليل، النتائج، الفوترة، المخزون، والطاقم — للمختبرات والمراكز الطبية",
  descriptionEn: "Orders, results, billing, inventory, and staff — for labs and medical centers",
  portal: {
    title: "بوابة المختبر / المركز",
    titleEn: "Lab / center portal",
    subtitle: "للمديرين والفنيين والأطباء المحوّلين",
    subtitleEn: "For managers, technicians, and referring physicians",
  },
  colors: {
    ...BRAND.colors,
    accent: "#0d9488",
    accentSoft: "#14b8a6",
  },
} as const;
