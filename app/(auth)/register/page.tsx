import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "NEXCLIN · Register clinic",
  description: "Clinic organization registration — patients cannot self-register (SRS).",
};

export default function RegisterPage() {
  return <RegisterForm />;
}
