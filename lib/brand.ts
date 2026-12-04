export const BRAND = {
  name: "clinic.ps",
  shortName: "clinic",
  domain: "clinic.ps",
  mark: "C",
  tagline: "منصة طبية متعددة التخصصات",
  taglineEn: "Multi-specialty clinic platform",
  description: "منصة احترافية لعيادات الأسنان والتجميل والعيون والأنف والأذن والجلدية",
  descriptionEn: "A professional platform for dental, cosmetic, ophthalmology, ENT, and dermatology clinics",
  clinicPortal: {
    title: "بوابة العيادة",
    titleEn: "Clinic portal",
    subtitle: "للأطباء والموظفين — واجهة حسب تخصص العيادة",
    subtitleEn: "For doctors and staff — UI adapts to your specialty",
  },
  adminPortal: {
    title: "بوابة المنصة",
    titleEn: "Platform portal",
    subtitle: "مدير النظام — إنشاء الأطباء وبيع الاشتراكات والمقاعد",
    subtitleEn: "Super admin — provision clinics, seats, and subscriptions",
  },
} as const;

export const ALLOW_REGISTRATION = process.env.NEXT_PUBLIC_ALLOW_REGISTRATION === "true";

export const MOCK_ACCOUNTS = {
  owner: { email: "owner@clinic.ps", password: "ammarking123", label: "أسنان — مالك" },
  doctor: { email: "ammar.ammar@gmail.com", password: "ammarking123", label: "أسنان — طبيب" },
  cosmetic: { email: "cosmetic@clinic.ps", password: "ammarking123", label: "تجميل" },
  eyes: { email: "eyes@clinic.ps", password: "ammarking123", label: "عيون" },
  ent: { email: "ent@clinic.ps", password: "ammarking123", label: "أنف وأذن" },
  derm: { email: "derm@clinic.ps", password: "ammarking123", label: "جلدية" },
  admin: { email: "ammar.shtayeh@gmail.com", password: "ammarking123", label: "مدير النظام" },
} as const;
