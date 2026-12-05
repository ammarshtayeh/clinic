import type { PharmCredential } from "@/lib/pharmacy/types";

/** Server-safe static demo credentials (no "use client"). */
export const STATIC_PHARM_CREDENTIALS: PharmCredential[] = [
  {
    email: "ammar.pharmacy@nexclin.ps",
    password: "ammarking123",
    userId: "pharm-user-ammar",
    full_name: "عمار — الصيدلي",
    role: "pharmacist",
  },
];

export function matchStaticPharmCredential(email: string, password: string): PharmCredential | null {
  const emailNorm = email.trim().toLowerCase();
  return (
    STATIC_PHARM_CREDENTIALS.find((c) => c.email === emailNorm && c.password === password) ?? null
  );
}
