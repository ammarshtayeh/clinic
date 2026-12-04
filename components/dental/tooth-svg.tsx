"use client";

import { getToothType, type ToothType } from "@/lib/dental/fdi";
import type { ToothCondition } from "@/lib/types/database";
import { TOOTH_CONDITION_COLORS } from "@/lib/types/database";

/** Local viewBox for each tooth glyph — centered at 0,0 for easy transform */
const VB = 44;

function fillFor(condition: ToothCondition, selected: boolean): string {
  if (selected) return "#93c5fd";
  if (condition === "healthy") return "#ffffff";
  if (condition === "missing") return "none";
  return TOOTH_CONDITION_COLORS[condition];
}

function strokeFor(condition: ToothCondition, selected: boolean): string {
  if (selected) return "#2563eb";
  if (condition === "missing") return "#94a3b8";
  if (condition === "healthy") return "#94a3b8";
  return TOOTH_CONDITION_COLORS[condition];
}

/** Occlusal silhouettes + fissure lines matching clinical odontogram style */
function ToothGlyph({ type, fill, stroke, strokeWidth, dashed }: {
  type: ToothType;
  fill: string;
  stroke: string;
  strokeWidth: number;
  dashed?: boolean;
}) {
  const dash = dashed ? "3 2.5" : undefined;
  const inner = stroke === "#94a3b8" ? "#cbd5e1" : stroke;

  if (type === "molar") {
    return (
      <g>
        {/* Rounded square crown */}
        <rect x={-15} y={-15} width={30} height={30} rx={7} ry={7}
          fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeDasharray={dash} />
        {/* Cusps / fissures — cross + corners */}
        <path d="M-8,-8 L8,8 M8,-8 L-8,8 M0,-12 L0,12 M-12,0 L12,0"
          fill="none" stroke={inner} strokeWidth={1.1} strokeLinecap="round" opacity={0.55} />
        <circle cx={-7} cy={-7} r={2.2} fill="none" stroke={inner} strokeWidth={0.9} opacity={0.45} />
        <circle cx={7} cy={-7} r={2.2} fill="none" stroke={inner} strokeWidth={0.9} opacity={0.45} />
        <circle cx={-7} cy={7} r={2.2} fill="none" stroke={inner} strokeWidth={0.9} opacity={0.45} />
        <circle cx={7} cy={7} r={2.2} fill="none" stroke={inner} strokeWidth={0.9} opacity={0.45} />
      </g>
    );
  }

  if (type === "premolar") {
    return (
      <g>
        <rect x={-11} y={-13} width={22} height={26} rx={8} ry={8}
          fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeDasharray={dash} />
        <path d="M0,-9 L0,9 M-6,0 L6,0"
          fill="none" stroke={inner} strokeWidth={1.1} strokeLinecap="round" opacity={0.5} />
        <circle cx={0} cy={-5} r={2} fill="none" stroke={inner} strokeWidth={0.9} opacity={0.4} />
        <circle cx={0} cy={5} r={2} fill="none" stroke={inner} strokeWidth={0.9} opacity={0.4} />
      </g>
    );
  }

  if (type === "canine") {
    return (
      <g>
        {/* Slightly pointed oval */}
        <path
          d="M0,-14 C7,-14 11,-7 11,0 C11,7 7,14 0,14 C-7,14 -11,7 -11,0 C-11,-7 -7,-14 0,-14 Z"
          fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeDasharray={dash}
        />
        <path d="M0,-8 L0,8" fill="none" stroke={inner} strokeWidth={1} strokeLinecap="round" opacity={0.45} />
      </g>
    );
  }

  // Incisor — rounded rectangle / capsule
  return (
    <g>
      <rect x={-8} y={-13} width={16} height={26} rx={5} ry={5}
        fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeDasharray={dash} />
    </g>
  );
}

export function OcclusalTooth({
  number, condition, selected, dimmed, onClick,
}: {
  number: number;
  condition: ToothCondition;
  selected: boolean;
  dimmed?: boolean;
  onClick: () => void;
}) {
  const type = getToothType(number);
  const isMissing = condition === "missing";
  const fill = fillFor(condition, selected);
  const stroke = strokeFor(condition, selected);
  const strokeWidth = selected ? 2.2 : 1.4;
  // Dashed outline for planned/extraction states (matches reference accent style)
  const dashed = !selected && (condition === "extraction" || condition === "other");

  return (
    <g
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") onClick(); }}
      style={{ cursor: "pointer", opacity: dimmed ? 0.18 : 1 }}
      className="transition-opacity"
    >
      <ToothGlyph
        type={type}
        fill={fill}
        stroke={stroke}
        strokeWidth={strokeWidth}
        dashed={dashed && !isMissing ? true : undefined}
      />
      {isMissing && (
        <g stroke="#94a3b8" strokeWidth={1.8} strokeLinecap="round" opacity={0.85}>
          <line x1={-8} y1={-8} x2={8} y2={8} />
          <line x1={8} y1={-8} x2={-8} y2={8} />
        </g>
      )}
      {/* Invisible hit target */}
      <circle r={VB / 2} fill="transparent" />
    </g>
  );
}

export { VB as TOOTH_VIEW };
