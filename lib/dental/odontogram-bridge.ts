import type { ToothRecord } from "@/lib/types/database";

/** Map our B/O/M/D/L surface codes → react-advanced-odontogram surface ids */
const SURFACE_MAP: Record<string, string> = {
  B: "buccal",
  L: "lingual",
  M: "mesial",
  D: "distal",
  O: "occlusal",
};

function mapSurfaces(surfaces: string | null | undefined): string[] {
  if (!surfaces) return [];
  return surfaces
    .split(/[,;\s]+/)
    .map((s) => s.trim().toUpperCase())
    .map((s) => SURFACE_MAP[s] ?? s.toLowerCase())
    .filter(Boolean);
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
    version: "2.22",
    globals: {},
    teeth,
  };
}

export type OdontogramChartPayload = {
  version?: string;
  globals?: Record<string, unknown>;
  teeth?: Record<string, unknown>;
  plan?: Record<string, unknown>;
  case?: Record<string, unknown>;
};
