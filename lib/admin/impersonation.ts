export const IMPERSONATE_KEY = "asnany_impersonate_clinic";

export interface ImpersonationState {
  clinicId: string;
  clinicName: string;
  startedAt: string;
  adminEmail: string;
}

export function readImpersonation(): ImpersonationState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(IMPERSONATE_KEY);
    return raw ? (JSON.parse(raw) as ImpersonationState) : null;
  } catch {
    return null;
  }
}

export function startImpersonation(state: ImpersonationState) {
  sessionStorage.setItem(IMPERSONATE_KEY, JSON.stringify(state));
}

export function clearImpersonation() {
  sessionStorage.removeItem(IMPERSONATE_KEY);
}
