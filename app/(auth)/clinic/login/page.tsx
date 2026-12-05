import type { Metadata } from "next";
import { ClinicLoginForm } from "@/components/auth/clinic-login-form";

export const metadata: Metadata = { title: "دخول العيادة" };

/** Dedicated clinic login fallback — main entry is unified `/login`. */
export default function ClinicLoginPage() {
  return <ClinicLoginForm />;
}
