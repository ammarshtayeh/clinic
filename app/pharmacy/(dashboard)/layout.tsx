import { PharmacyShell } from "@/components/pharmacy/layout/pharmacy-shell";

export const dynamic = "force-dynamic";

export default function PharmacyDashboardLayout({ children }: { children: React.ReactNode }) {
  return <PharmacyShell>{children}</PharmacyShell>;
}
