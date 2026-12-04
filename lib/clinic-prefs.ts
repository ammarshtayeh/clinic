/** Local clinic UI preferences (logo accent / hours) — works with mock and live. */

export interface ClinicPrefs {
  accent: string;
  workingHours: string;
  rooms: string;
  currency: string;
  timezone: string;
}

const DEFAULTS: ClinicPrefs = {
  accent: "",
  workingHours: "أحد–خميس 09:00–17:00",
  rooms: "غرفة 1 · غرفة 2",
  currency: "ILS",
  timezone: "Asia/Hebron",
};

function key(clinicId: string) {
  return `clinic_ps_prefs_${clinicId}`;
}

export function readClinicPrefs(clinicId: string): ClinicPrefs {
  if (typeof window === "undefined") return { ...DEFAULTS };
  try {
    const raw = localStorage.getItem(key(clinicId));
    if (!raw) return { ...DEFAULTS };
    return { ...DEFAULTS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULTS };
  }
}

export function writeClinicPrefs(clinicId: string, prefs: Partial<ClinicPrefs>) {
  const next = { ...readClinicPrefs(clinicId), ...prefs };
  localStorage.setItem(key(clinicId), JSON.stringify(next));
  if (next.accent) {
    document.documentElement.style.setProperty("--clinic-accent", next.accent);
  }
  return next;
}
