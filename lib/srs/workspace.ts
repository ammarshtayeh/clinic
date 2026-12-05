/**
 * SRS v2 FR-WS — Workspace Config from mock memberships (no DB).
 */

import { cookies } from "next/headers";
import {
  ADMIN_IDS,
  findCredentialByUserId,
  loadDb,
  type MockDb,
} from "@/lib/mock/seed";
import {
  ADMIN_SESSION_COOKIE,
  MOCK_SESSION_COOKIE,
  PHARMACY_SESSION_COOKIE,
  WORKSPACE_ORG_COOKIE,
  ACTIVE_ORG_STORAGE_KEY,
} from "@/lib/mock/config";

export { ACTIVE_ORG_STORAGE_KEY };
import { getPermissions, type Permission } from "@/lib/permissions";
import { getSpecialty, type SpecialtyCode } from "@/lib/specialties/registry";
import type { MemberRole } from "@/lib/types/database";

export type FacilityType = "clinic" | "laboratory" | "pharmacy" | "platform";

export interface WorkspaceMembership {
  id: string;
  organization_id: string;
  organization_name: string;
  facility_type: FacilityType;
  specialty: SpecialtyCode | null;
  role: string;
  home_href: string;
}

export interface WorkspaceConfig {
  facility_type: FacilityType;
  specialty: SpecialtyCode | null;
  role: string;
  permissions: string[];
  modules: string[];
  labels: { visit: string; visit_en: string };
  organization_id: string | null;
  organization_name: string;
  home_href: string;
}

export interface AuthMePayload {
  portal: "clinic" | "lab" | "pharmacy" | "admin";
  user_id: string;
  full_name: string;
  email: string | null;
  role: string | null;
  organization_id: string | null;
  memberships: WorkspaceMembership[];
  active_membership_id: string | null;
  workspace: WorkspaceConfig;
  needs_workspace_pick: boolean;
}

function clinicMemberships(db: MockDb, userId: string): WorkspaceMembership[] {
  return db.clinic_members
    .filter((m) => m.user_id === userId && m.is_active)
    .map((m) => {
      const clinic = db.clinics.find((c) => c.id === m.clinic_id);
      const specialty = (clinic?.specialty ?? "dental") as SpecialtyCode;
      return {
        id: m.id,
        organization_id: m.clinic_id,
        organization_name: clinic?.name ?? m.clinic_id,
        facility_type: "clinic" as const,
        specialty,
        role: m.role,
        home_href: "/welcome",
      };
    });
}

function buildClinicWorkspace(m: WorkspaceMembership): WorkspaceConfig {
  const role = m.role as MemberRole;
  const perms: Permission[] = getPermissions(role);
  const spec = getSpecialty(m.specialty ?? "dental");
  const visitLabel =
    m.specialty === "cosmetic"
      ? { visit: "جلسة", visit_en: "Session" }
      : m.specialty === "ophthalmology"
        ? { visit: "فحص", visit_en: "Exam" }
        : { visit: "زيارة", visit_en: "Visit" };
  return {
    facility_type: "clinic",
    specialty: m.specialty,
    role: m.role,
    permissions: perms,
    modules: [...spec.modules],
    labels: visitLabel,
    organization_id: m.organization_id,
    organization_name: m.organization_name,
    home_href: "/welcome",
  };
}

export async function resolveActiveOrgId(
  memberships: WorkspaceMembership[],
): Promise<string | null> {
  if (memberships.length === 0) return null;
  try {
    const jar = await cookies();
    const preferred = jar.get(WORKSPACE_ORG_COOKIE)?.value;
    if (preferred && memberships.some((m) => m.organization_id === preferred)) {
      return preferred;
    }
  } catch {
    /* cookies unavailable */
  }
  return memberships[0].organization_id;
}

export async function buildAuthMeFromCookies(): Promise<AuthMePayload> {
  const jar = await cookies();

  const pharmacy = jar.get(PHARMACY_SESSION_COOKIE)?.value;
  if (pharmacy) {
    try {
      const parsed = JSON.parse(decodeURIComponent(pharmacy));
      const membership: WorkspaceMembership = {
        id: `pharm-${parsed.pharmacy_id ?? "default"}`,
        organization_id: parsed.pharmacy_id ?? "pharmacy",
        organization_name: parsed.pharmacy_name ?? "Pharmacy",
        facility_type: "pharmacy",
        specialty: null,
        role: parsed.role ?? "pharmacist",
        home_href: "/pharmacy/dashboard",
      };
      return {
        portal: "pharmacy",
        user_id: parsed.user_id,
        full_name: parsed.full_name,
        email: null,
        role: parsed.role,
        organization_id: membership.organization_id,
        memberships: [membership],
        active_membership_id: membership.id,
        needs_workspace_pick: false,
        workspace: {
          facility_type: "pharmacy",
          specialty: null,
          role: membership.role,
          permissions: ["pharmacy.dispense", "pharmacy.inventory", "pharmacy.catalog"],
          modules: ["dashboard", "catalog", "dispense", "pos", "patients", "suppliers", "reports", "settings"],
          labels: { visit: "صرف", visit_en: "Dispense" },
          organization_id: membership.organization_id,
          organization_name: membership.organization_name,
          home_href: "/pharmacy/dashboard",
        },
      };
    } catch {
      /* fall through */
    }
  }

  const admin = jar.get(ADMIN_SESSION_COOKIE)?.value;
  if (admin && ADMIN_IDS.includes(admin)) {
    const db = loadDb();
    const profile = db.profiles.find((p) => p.id === admin);
    const membership: WorkspaceMembership = {
      id: "platform-admin",
      organization_id: "platform",
      organization_name: "NEXCLIN Platform",
      facility_type: "platform",
      specialty: null,
      role: "super_admin",
      home_href: "/admin",
    };
    return {
      portal: "admin",
      user_id: admin,
      full_name: profile?.full_name ?? "Admin",
      email: findCredentialByUserId(admin)?.email ?? null,
      role: "super_admin",
      organization_id: null,
      memberships: [membership],
      active_membership_id: membership.id,
      needs_workspace_pick: false,
      workspace: {
        facility_type: "platform",
        specialty: null,
        role: "super_admin",
        permissions: ["platform.manage"],
        modules: ["organizations", "subscriptions", "audit"],
        labels: { visit: "منشأة", visit_en: "Organization" },
        organization_id: null,
        organization_name: "NEXCLIN Platform",
        home_href: "/admin",
      },
    };
  }

  const userId = jar.get(MOCK_SESSION_COOKIE)?.value;
  if (!userId) {
    throw new Error("UNAUTHORIZED");
  }

  const db = loadDb();
  const profile = db.profiles.find((p) => p.id === userId);
  const cred = findCredentialByUserId(userId);
  const isLab = userId.startsWith("user-lab") || !!cred?.email?.startsWith("lab@");

  if (isLab) {
    const membership: WorkspaceMembership = {
      id: "lab-default",
      organization_id: "lab-mock",
      organization_name: "NEXCLIN Lab",
      facility_type: "laboratory",
      specialty: null,
      role: "lab_tech",
      home_href: "/lab/dashboard",
    };
    return {
      portal: "lab",
      user_id: userId,
      full_name: profile?.full_name ?? "Lab",
      email: cred?.email ?? null,
      role: "lab_tech",
      organization_id: "lab-mock",
      memberships: [membership],
      active_membership_id: membership.id,
      needs_workspace_pick: false,
      workspace: {
        facility_type: "laboratory",
        specialty: null,
        role: "lab_tech",
        permissions: ["lab.orders", "lab.results", "lab.results.approve"],
        modules: ["dashboard", "orders", "samples", "results", "reports", "settings"],
        labels: { visit: "عينة", visit_en: "Sample" },
        organization_id: "lab-mock",
        organization_name: membership.organization_name,
        home_href: "/lab/dashboard",
      },
    };
  }

  const memberships = clinicMemberships(db, userId);
  const activeOrg = await resolveActiveOrgId(memberships);
  const active =
    memberships.find((m) => m.organization_id === activeOrg) ?? memberships[0] ?? null;
  const needsPick = memberships.length > 1 && !jar.get(WORKSPACE_ORG_COOKIE)?.value;

  return {
    portal: "clinic",
    user_id: userId,
    full_name: profile?.full_name ?? "",
    email: cred?.email ?? null,
    role: active?.role ?? null,
    organization_id: active?.organization_id ?? null,
    memberships,
    active_membership_id: active?.id ?? null,
    needs_workspace_pick: needsPick,
    workspace: active
      ? buildClinicWorkspace(active)
      : {
          facility_type: "clinic",
          specialty: "dental",
          role: "doctor",
          permissions: [],
          modules: [],
          labels: { visit: "زيارة", visit_en: "Visit" },
          organization_id: null,
          organization_name: "",
          home_href: "/welcome",
        },
  };
}
