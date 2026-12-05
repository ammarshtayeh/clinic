import type { Metadata } from "next";
import { PharmacyLoginForm } from "@/components/pharmacy/auth/pharmacy-login-form";
import { PHARM_BRAND } from "@/lib/pharmacy/brand";

export const metadata: Metadata = {
  title: PHARM_BRAND.portal.title,
};

export default function PharmacyLoginPage() {
  return <PharmacyLoginForm />;
}
