import type { Metadata } from "next";
import { LabLoginForm } from "@/components/lab/auth/lab-login-form";
import { LAB_BRAND } from "@/lib/lab/brand";

export const metadata: Metadata = {
  title: LAB_BRAND.portal.title,
};

export default function LabLoginPage() {
  return <LabLoginForm />;
}
