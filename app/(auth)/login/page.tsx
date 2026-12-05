import type { Metadata } from "next";
import { UnifiedLoginForm } from "@/components/auth/unified-login-form";

export const metadata: Metadata = { title: "تسجيل الدخول" };

export default function LoginPage() {
  return <UnifiedLoginForm />;
}
