export const BRAND = {
  name: "NEXCLIN",
  shortName: "nexclin",
  displayName: "NEXCLIN",
  domain: "nexclin.ps",
  mark: "N",
  logo: "/nexclin-logo.png",
  markLogo: "/nexclin-mark.png",
  /** Official Arabic tagline from brand mark */
  tagline: "كل عيادتك .. بنظام واحد",
  taglineEn: "Your whole clinic .. in one system",
  description: "منصة احترافية لعيادات الأسنان والتجميل والعيون والأنف والأذن والجلدية — نظام واحد يدير عيادتك بالكامل",
  descriptionEn: "A professional platform for dental, cosmetic, ophthalmology, ENT, and dermatology — your whole clinic in one system",
  colors: {
    teal: "#00C2CB",
    tealBright: "#2DE0EA",
    tealDeep: "#0A7A84",
    navy: "#0B3D56",
    ink: "#050B12",
    mist: "#A8DDE3",
  },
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
  owner: { email: "owner@nexclin.ps", password: "ammarking123", label: "أسنان — مالك" },
  doctor: { email: "ammar.ammar@gmail.com", password: "ammarking123", label: "أسنان — طبيب" },
  cosmetic: { email: "cosmetic@nexclin.ps", password: "ammarking123", label: "تجميل" },
  eyes: { email: "eyes@nexclin.ps", password: "ammarking123", label: "عيون" },
  ent: { email: "ent@nexclin.ps", password: "ammarking123", label: "أنف وأذن" },
  derm: { email: "derm@nexclin.ps", password: "ammarking123", label: "جلدية" },
  admin: { email: "ammar.shtayeh@gmail.com", password: "ammarking123", label: "مدير النظام" },
} as const;
