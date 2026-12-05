import { LabDashboardShell } from "@/components/lab/layout/lab-dashboard-shell";

export const dynamic = "force-dynamic";

export default function LabDashboardLayout({ children }: { children: React.ReactNode }) {
  return <LabDashboardShell>{children}</LabDashboardShell>;
}
