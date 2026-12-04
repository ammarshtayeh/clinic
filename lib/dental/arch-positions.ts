import { LOWER_LEFT, LOWER_RIGHT, UPPER_LEFT, UPPER_RIGHT } from "@/lib/dental/fdi";

export interface ToothPosition {
  number: number;
  x: number;
  y: number;
  /** Degrees — rotate tooth to follow the arch */
  rotate: number;
  /** Number sits outside the arch */
  labelX: number;
  labelY: number;
}

const UPPER = [...UPPER_RIGHT, ...UPPER_LEFT];
const LOWER = [...LOWER_RIGHT, ...LOWER_LEFT];

/** ViewBox of the odontogram SVG */
export const VIEW_W = 920;
export const VIEW_H = 620;
export const CX = VIEW_W / 2;
export const CY = VIEW_H / 2;

/**
 * Place 16 upper + 16 lower teeth on elliptical arches matching
 * the clinical odontogram layout in the reference UI.
 */
export function buildArchPositions(): ToothPosition[] {
  const positions: ToothPosition[] = [];

  // Upper arch: left→right = 18…11 | 21…28  (opens downward)
  UPPER.forEach((num, i) => {
    const t = i / (UPPER.length - 1); // 0 → 1
    // Sweep from ~198° to ~342° (slightly more than a semicircle for a natural smile curve)
    const angleDeg = 198 + t * 144;
    const rad = (angleDeg * Math.PI) / 180;
    const rx = 340;
    const ry = 195;
    const x = CX + rx * Math.cos(rad);
    const y = CY - 28 + ry * Math.sin(rad);
    // Label pushed further outward along the same ray
    const lx = CX + (rx + 46) * Math.cos(rad);
    const ly = CY - 28 + (ry + 40) * Math.sin(rad);
    // Keep glyphs upright like the clinical reference (occlusal facing camera)
    positions.push({ number: num, x, y, rotate: 0, labelX: lx, labelY: ly });
  });

  // Lower arch: left→right = 48…41 | 31…38  (opens upward)
  LOWER.forEach((num, i) => {
    const t = i / (LOWER.length - 1);
    // Sweep from ~162° down to ~18°
    const angleDeg = 162 - t * 144;
    const rad = (angleDeg * Math.PI) / 180;
    const rx = 340;
    const ry = 195;
    const x = CX + rx * Math.cos(rad);
    const y = CY + 28 + ry * Math.sin(rad);
    const lx = CX + (rx + 46) * Math.cos(rad);
    const ly = CY + 28 + (ry + 40) * Math.sin(rad);
    positions.push({ number: num, x, y, rotate: 0, labelX: lx, labelY: ly });
  });

  return positions;
}
