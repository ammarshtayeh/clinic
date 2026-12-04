export const BRAND = {
  name: "Asnany",
  domain: "asnany.ps",
  tagline: "منصة طبية متعددة التخصصات",
  description: "منصة احترافية لعيادات الأسنان والتجميل والعيون والأنف والأذن والجلدية",
  clinicPortal: {
    title: "بوابة العيادة",
    subtitle: "للأطباء والموظفين — واجهة حسب تخصص العيادة",
  },
  adminPortal: {
    title: "بوابة المنصة",
    subtitle: "مدير النظام — إنشاء الأطباء وبيع الاشتراكات والمقاعد",
  },
} as const;

export const ALLOW_REGISTRATION = process.env.NEXT_PUBLIC_ALLOW_REGISTRATION === "true";

export const MOCK_ACCOUNTS = {
  owner: { email: "owner@asnany.ps", password: "ammarking123", label: "أسنان — مالك" },
  doctor: { email: "ammar.ammar@gmail.com", password: "ammarking123", label: "أسنان — طبيب" },
  cosmetic: { email: "cosmetic@asnany.ps", password: "ammarking123", label: "تجميل" },
  eyes: { email: "eyes@asnany.ps", password: "ammarking123", label: "عيون" },
  ent: { email: "ent@asnany.ps", password: "ammarking123", label: "أنف وأذن" },
  derm: { email: "derm@asnany.ps", password: "ammarking123", label: "جلدية" },
  admin: { email: "ammar.shtayeh@gmail.com", password: "ammarking123", label: "مدير النظام" },
} as const;
