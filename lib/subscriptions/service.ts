import type { Clinic, PlanTier } from "@/lib/types/database";
import { PLANS } from "@/lib/types/database";

export interface PlanLimits {
  seats: number;
  patients: number | null; // null = unlimited
  storageMb: number;
  specialtyModules: boolean;
}

const LIMITS: Record<PlanTier, PlanLimits> = {
  trial: { seats: 1, patients: 50, storageMb: 200, specialtyModules: true },
  basic: { seats: 3, patients: null, storageMb: 2048, specialtyModules: true },
  pro: { seats: 10, patients: null, storageMb: 10240, specialtyModules: true },
  enterprise: { seats: 25, patients: null, storageMb: 51200, specialtyModules: true },
};

export function getPlanLimits(plan: PlanTier): PlanLimits {
  return LIMITS[plan] ?? LIMITS.basic;
}

export function isTrialing(clinic: Clinic | null | undefined): boolean {
  return clinic?.subscription_status === "trialing";
}

export function isSubscriptionBlocked(clinic: Clinic | null | undefined): boolean {
  if (!clinic) return false;
  return clinic.subscription_status === "suspended" || clinic.subscription_status === "cancelled";
}

export function trialEndsAt(clinic: Clinic | null | undefined): string | null {
  return clinic?.trial_ends_at ?? null;
}

export function daysLeftInTrial(clinic: Clinic | null | undefined): number | null {
  const ends = trialEndsAt(clinic);
  if (!ends) return null;
  const ms = new Date(ends).getTime() - Date.now();
  return Math.max(0, Math.ceil(ms / 86400000));
}

export function canAddPatient(clinic: Clinic, currentCount: number): boolean {
  const limits = getPlanLimits(clinic.plan);
  if (limits.patients == null) return true;
  return currentCount < limits.patients;
}

export function canAddSeat(clinic: Clinic): boolean {
  return clinic.seats_used < clinic.seats_total;
}

export function planLabel(plan: PlanTier): string {
  return PLANS[plan]?.label ?? plan;
}
