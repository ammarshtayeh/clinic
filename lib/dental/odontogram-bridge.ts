import type { ToothCondition, ToothRecord } from "@/lib/types/database";

/** Must match installed `react-advanced-odontogram` package version */
export const ODONTOGRAM_PAYLOAD_VERSION = "2.9.0";

/** Map our B/O/M/D/L surface codes → react-advanced-odontogram surface ids */
const SURFACE_MAP: Record<string, string> = {
  B: "buccal",
  L: "lingual",
  M: "mesial",
  D: "distal",
  O: "occlusal",
};

const SURFACE_REVERSE: Record<string, string> = {
  buccal: "B",
  lingual: "L",
  mesial: "M",
  distal: "D",
  occlusal: "O",
};

function mapSurfaces(surfaces: string | null | undefined): string[] {
  if (!surfaces) return [];
  return surfaces
    .split(/[,;\s]+/)
    .map((s) => s.trim().toUpperCase())
    .map((s) => SURFACE_MAP[s] ?? s.toLowerCase())
    .filter(Boolean);
}

function surfacesFromChart(tooth: Record<string, unknown>): string | null {
  const caries = Array.isArray(tooth.caries) ? (tooth.caries as string[]) : [];
  const fillings = Array.isArray(tooth.fillingSurfaces) ? (tooth.fillingSurfaces as string[]) : [];
  const codes = [...caries, ...fillings]
    .map((s) => SURFACE_REVERSE[String(s).toLowerCase()] ?? String(s).charAt(0).toUpperCase())
    .filter(Boolean);
  return codes.length ? [...new Set(codes)].join(",") : null;
}

function conditionFromChartTooth(tooth: Record<string, unknown>): ToothCondition {
  const sel = String(tooth.toothSelection ?? "");
  if (sel.includes("extraction") || sel.includes("no-tooth")) return "missing";
  if (sel === "implant") return "implant";
  if (tooth.restorationType === "crown" || tooth.restorationType === "bridge") return "crown";
  if (tooth.endo) return "root_canal";
  if (Array.isArray(tooth.caries) && (tooth.caries as unknown[]).length > 0) return "cavity";
  if (Array.isArray(tooth.fillingSurfaces) && (tooth.fillingSurfaces as unknown[]).length > 0) return "filling";
  if (sel && sel !== "tooth-base") return "other";
  return "healthy";
}

/** Build a status-chart payload the library can hydrate via importStatus() */
export function toothRecordsToStatusPayload(records: ToothRecord[]) {
  const teeth: Record<string, Record<string, unknown>> = {};

  for (const r of records) {
    if (r.condition === "healthy") continue;
    const tooth: Record<string, unknown> = {};

    switch (r.condition) {
      case "missing":
      case "extraction":
        tooth.toothSelection = "no-tooth-after-extraction";
        break;
      case "implant":
        tooth.toothSelection = "implant";
        break;
      case "crown":
        tooth.toothSelection = "tooth-base";
        tooth.restorationType = "crown";
        tooth.restorationMaterial = "zircon";
        break;
      case "root_canal":
        tooth.toothSelection = "tooth-base";
        tooth.endo = "endo-filling";
        break;
      case "cavity": {
        tooth.toothSelection = "tooth-base";
        const caries = mapSurfaces(r.surfaces);
        if (caries.length) tooth.caries = caries;
        break;
      }
      case "filling": {
        tooth.toothSelection = "tooth-base";
        const filled = mapSurfaces(r.surfaces);
        if (filled.length) {
          tooth.fillingSurfaces = filled;
          tooth.fillingMaterial = "composite";
        }
        break;
      }
      case "other":
        tooth.toothSelection = "tooth-base";
        break;
      default:
        continue;
    }

    if (r.notes?.trim()) tooth.note = r.notes.trim();
    teeth[String(r.tooth_number)] = tooth;
  }

  return {
    version: ODONTOGRAM_PAYLOAD_VERSION,
    globals: {},
    teeth,
  };
}

/**
 * Convert advanced-odontogram status payload → tooth_records rows
 * so legacy lists/reports stay in sync with the chart.
 */
export function statusPayloadToToothRecords(
  payload: OdontogramChartPayload,
  meta: { clinicId: string; patientId: string },
): Omit<ToothRecord, "id">[] {
  const teeth = payload.teeth ?? {};
  const now = new Date().toISOString();
  const rows: Omit<ToothRecord, "id">[] = [];

  for (const [num, raw] of Object.entries(teeth)) {
    const tooth = (raw ?? {}) as Record<string, unknown>;
    const condition = conditionFromChartTooth(tooth);
    if (condition === "healthy") continue;
    const tooth_number = Number(num);
    if (!Number.isFinite(tooth_number)) continue;
    rows.push({
      clinic_id: meta.clinicId,
      patient_id: meta.patientId,
      tooth_number,
      condition,
      surfaces: surfacesFromChart(tooth),
      notes: typeof tooth.note === "string" ? tooth.note : null,
      recorded_at: now,
    });
  }
  return rows;
}

export type OdontogramChartPayload = {
  version?: string;
  globals?: Record<string, unknown>;
  teeth?: Record<string, unknown>;
  plan?: Record<string, unknown>;
  case?: Record<string, unknown>;
};
