import type { Portal } from "@/lib/auth/portals";
import {
  ADMIN_CREDENTIALS,
  LAB_CREDENTIALS,
  MOCK_CREDENTIALS,
} from "@/lib/mock/seed";
import { matchStaticPharmCredential, STATIC_PHARM_CREDENTIALS } from "@/lib/pharmacy/credentials";
import type { PharmCredential } from "@/lib/pharmacy/types";

export type UnifiedPortal = Portal;

export type UnifiedMatch =
  | {
      portal: "pharmacy";
      redirect: "/pharmacy/dashboard";
      userId: string;
      full_name: string;
      role: PharmCredential["role"];
      email: string;
    }
  | {
      portal: "admin";
      redirect: "/admin";
      userId: string;
      email: string;
    }
  | {
      portal: "lab";
      redirect: "/lab/dashboard";
      userId: string;
      email: string;
    }
  | {
      portal: "clinic";
      redirect: "/welcome";
      userId: string;
      email: string;
    };

/**
 * Resolve credentials → portal.
 * Priority: pharmacy → admin → lab → clinic
 * (so shared patterns never send a pharmacy user into the clinic shell).
 */
export function resolveUnifiedLogin(
  email: string,
  password: string,
  extras: PharmCredential[] = [],
): UnifiedMatch | null {
  const emailNorm = email.trim().toLowerCase();

  const pharm =
    matchStaticPharmCredential(emailNorm, password) ??
    extras.find((c) => c.email?.toLowerCase() === emailNorm && c.password === password) ??
    null;
  if (pharm) {
    return {
      portal: "pharmacy",
      redirect: "/pharmacy/dashboard",
      userId: pharm.userId,
      full_name: pharm.full_name,
      role: pharm.role,
      email: pharm.email,
    };
  }

  const admin = ADMIN_CREDENTIALS.find((c) => c.email.toLowerCase() === emailNorm && c.password === password);
  if (admin) {
    return {
      portal: "admin",
      redirect: "/admin",
      userId: admin.userId,
      email: admin.email,
    };
  }

  const lab = LAB_CREDENTIALS.find((c) => c.email.toLowerCase() === emailNorm && c.password === password);
  if (lab) {
    return {
      portal: "lab",
      redirect: "/lab/dashboard",
      userId: lab.userId,
      email: lab.email,
    };
  }

  const clinic = MOCK_CREDENTIALS.find((c) => c.email.toLowerCase() === emailNorm && c.password === password);
  if (clinic) {
    return {
      portal: "clinic",
      redirect: "/welcome",
      userId: clinic.userId,
      email: clinic.email,
    };
  }

  return null;
}

export const UNIFIED_DEMO_HINTS = {
  clinic: { email: "owner@nexclin.ps", password: "ammarking123" },
  lab: { email: LAB_CREDENTIALS[0].email, password: LAB_CREDENTIALS[0].password },
  pharmacy: {
    email: STATIC_PHARM_CREDENTIALS[0].email,
    password: STATIC_PHARM_CREDENTIALS[0].password,
  },
  admin: { email: ADMIN_CREDENTIALS[0].email, password: ADMIN_CREDENTIALS[0].password },
} as const;
