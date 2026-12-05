import type { AppointmentStatus } from "@/lib/types/database";
import { SrsError } from "@/lib/srs/errors";

/** SRS §7.1 — allowed appointment transitions (mock-enforced). */
const ALLOWED: Record<AppointmentStatus, AppointmentStatus[]> = {
  scheduled: ["confirmed", "checked_in", "cancelled", "rescheduled"],
  confirmed: ["checked_in", "cancelled", "no_show", "rescheduled"],
  checked_in: ["in_progress", "cancelled", "no_show"],
  in_progress: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
  no_show: [],
  rescheduled: [],
};

export function canTransitionAppointment(from: AppointmentStatus, to: AppointmentStatus): boolean {
  if (from === to) return true;
  return ALLOWED[from]?.includes(to) ?? false;
}

export function assertAppointmentTransition(from: AppointmentStatus, to: AppointmentStatus) {
  if (!canTransitionAppointment(from, to)) {
    throw new SrsError(
      "VALIDATION_ERROR",
      `Illegal appointment transition: ${from} → ${to}`,
      422,
      [{ field: "status", issue: "illegal_transition", from, to }],
    );
  }
}

export function nextStatuses(from: AppointmentStatus): AppointmentStatus[] {
  return ALLOWED[from] ?? [];
}
