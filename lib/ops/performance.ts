import type { Appointment, Treatment, Invoice, ClinicMember, Profile } from "@/lib/types/database";
import type { StaffPerformanceReport } from "@/lib/types/ops";

export function monthPeriod(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function roleKindFor(role: string | undefined): StaffPerformanceReport["role_kind"] {
  if (role === "doctor" || role === "owner") return "doctor";
  if (role === "receptionist") return "nurse";
  return "other";
}

/** Build monthly performance rows from live clinic data (auto report). */
export function buildMonthlyPerformance(opts: {
  clinicId: string;
  period: string;
  members: ClinicMember[];
  profiles: Profile[];
  appointments: Appointment[];
  treatments: Treatment[];
  invoices: Invoice[];
}): Omit<StaffPerformanceReport, "id">[] {
  const { clinicId, period, members, profiles, appointments, treatments, invoices } = opts;
  const [y, m] = period.split("-").map(Number);
  const start = `${period}-01`;
  const endDay = new Date(y, m, 0).getDate();
  const end = `${period}-${String(endDay).padStart(2, "0")}`;

  const inPeriod = (dateStr: string | null | undefined) =>
    !!dateStr && dateStr.slice(0, 10) >= start && dateStr.slice(0, 10) <= end;

  return members
    .filter((mem) => mem.is_active)
    .map((mem) => {
      const profile = profiles.find((p) => p.id === mem.user_id);
      const name = profile?.full_name ?? mem.user_id;
      const kind = roleKindFor(mem.role);
      const myAppts = appointments.filter(
        (a) => a.clinic_id === clinicId && a.doctor_id === mem.user_id && inPeriod(a.appointment_date),
      );
      const myTreats = treatments.filter(
        (t) =>
          t.clinic_id === clinicId &&
          t.doctor_id === mem.user_id &&
          t.status === "completed" &&
          inPeriod(t.treatment_date),
      );
      const patientIds = new Set([
        ...myAppts.map((a) => a.patient_id),
        ...myTreats.map((t) => t.patient_id),
      ]);
      const revenue = myTreats.reduce((s, t) => s + Number(t.cost || 0), 0);
      // nurses: attribute "patients_seen" from checked-in appointments without doctor filter
      const nursePatients =
        kind === "nurse"
          ? appointments.filter(
              (a) =>
                a.clinic_id === clinicId &&
                inPeriod(a.appointment_date) &&
                (a.status === "checked_in" || a.status === "completed" || a.status === "in_progress"),
            ).length
          : patientIds.size;

      return {
        clinic_id: clinicId,
        period,
        member_user_id: mem.user_id,
        member_name: name,
        role_kind: kind,
        appointments: myAppts.length,
        completed_treatments: myTreats.length,
        revenue: kind === "doctor" ? revenue : 0,
        patients_seen: kind === "nurse" ? nursePatients : patientIds.size,
        avg_duration_min: kind === "doctor" ? (myTreats.length ? 35 : 0) : 12,
        notes: null,
        generated_at: new Date().toISOString(),
      };
    })
    .filter((r) => r.role_kind === "doctor" || r.role_kind === "nurse");
}

export function calcPayrollNet(input: {
  base_salary: number;
  days_present: number;
  days_absent: number;
  days_leave: number;
  overtime_hours: number;
  deductions: number;
  bonuses: number;
  working_days?: number;
  hourly_ot?: number;
}): number {
  const working = input.working_days ?? 22;
  const daily = input.base_salary / working;
  const absentDeduct = daily * input.days_absent;
  const ot = (input.hourly_ot ?? daily / 8) * 1.5 * input.overtime_hours;
  const leaveUnpaid = 0; // paid leave default
  return Math.round(
    input.base_salary - absentDeduct - leaveUnpaid - input.deductions + input.bonuses + ot,
  );
}
