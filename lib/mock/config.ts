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
