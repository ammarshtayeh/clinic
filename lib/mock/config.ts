function hasValidSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
  if (!url || !key) return false;
  if (url.includes("placeholder") || url.includes("your-project")) return false;
  return true;
}

export function isMockMode(): boolean {
  // Explicit mock wins
  if (process.env.NEXT_PUBLIC_MOCK_MODE === "true") return true;
  // Real Supabase when keys are present (or MOCK_MODE=false with valid env)
  if (hasValidSupabaseEnv()) return false;
  // No keys → local demo fallback
  return true;
}

export const MOCK_SESSION_COOKIE = "ASNANY_MOCK_SESSION";
export const ADMIN_SESSION_COOKIE = "ASNANY_ADMIN_SESSION";
/** Isolated pharmacy portal session — never shared with clinic/lab/admin. */
export const PHARMACY_SESSION_COOKIE = "ASNANY_PHARMACY_SESSION";
/** Active organization / workspace for multi-membership clinic users (SRS FR-WS). */
export const WORKSPACE_ORG_COOKIE = "ASNANY_ACTIVE_WORKSPACE_ORG";
/** Client localStorage key mirroring WORKSPACE_ORG_COOKIE. */
export const ACTIVE_ORG_STORAGE_KEY = "nexclin_active_org_v1";
