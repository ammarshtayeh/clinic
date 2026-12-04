"use client";

import { getToothType, type ToothType } from "@/lib/dental/fdi";
import type { ToothCondition } from "@/lib/types/database";
import { TOOTH_CONDITION_COLORS } from "@/lib/types/database";

/** Local viewBox radius for hit target */
const VB = 52;

function fillFor(condition: ToothCondition, selected: boolean): string {
  if (selected) return "#bfdbfe";
  if (condition === "healthy") return "#fffdf8";
  if (condition === "missing") return "none";
  return TOOTH_CONDITION_COLORS[condition];
}

function strokeFor(condition: ToothCondition, selected: boolean): string {
  if (selected) return "#1d4ed8";
  if (condition === "missing") return "#94a3b8";
  if (condition === "healthy") return "#64748b";
  return TOOTH_CONDITION_COLORS[condition];
}

function enamelGradientId(type: ToothType, condition: ToothCondition, selected: boolean) {
  return `enamel-${type}-${condition}-${selected ? "s" : "n"}`;
}

/**
 * Anatomical occlusal + subtle facial outline inspired by clinical odontogram plates:
 * molars (4 cusps + central fossae), premolars (2 cusps), canines (pointed),
 * incisors (incisal edge + cingulum hint). Root stubs shown below for chart context.
 */
function ToothGlyph({
  type, fill, stroke, strokeWidth, dashed, condition, selected,
}: {
  type: ToothType;
  fill: string;
  stroke: string;
  strokeWidth: number;
  dashed?: boolean;
  condition: ToothCondition;
  selected: boolean;
}) {
  const dash = dashed ? "3 2.5" : undefined;
  const gid = enamelGradientId(type, condition, selected);
  const groove = selected ? "#1e40af" : condition === "healthy" ? "#94a3b8" : stroke;
  const rootFill = condition === "missing" ? "none" : "#f1e7d8";
  const rootStroke = "#a8a29e";

  return (
    <g>
      <defs>
        <linearGradient id={gid} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={selected ? "#dbeafe" : fill === "#fffdf8" ? "#ffffff" : fill} />
          <stop offset="55%" stopColor={fill === "none" ? "#ffffff" : fill} />
          <stop offset="100%" stopColor={selected ? "#93c5fd" : fill === "#fffdf8" ? "#f8fafc" : fill} stopOpacity={0.92} />
        </linearGradient>
        <radialGradient id={`${gid}-shine`} cx="35%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft root stubs (facial context under occlusal crown) */}
      {condition !== "missing" && type === "molar" && (
        <g opacity={0.55}>
          <path d="M-10,12 Q-12,26 -9,34 Q-6,28 -4,18 Z" fill={rootFill} stroke={rootStroke} strokeWidth={0.8} />
          <path d="M-2,14 Q-1,28 0,36 Q1,28 2,14 Z" fill={rootFill} stroke={rootStroke} strokeWidth={0.8} />
          <path d="M4,18 Q6,28 9,34 Q12,26 10,12 Z" fill={rootFill} stroke={rootStroke} strokeWidth={0.8} />
        </g>
      )}
      {condition !== "missing" && type === "premolar" && (
        <g opacity={0.55}>
          <path d="M-6,12 Q-8,28 -5,34 Q-2,26 0,14 Z" fill={rootFill} stroke={rootStroke} strokeWidth={0.8} />
          <path d="M0,14 Q2,26 5,34 Q8,28 6,12 Z" fill={rootFill} stroke={rootStroke} strokeWidth={0.8} />
        </g>
      )}
      {condition !== "missing" && (type === "canine" || type === "incisor") && (
        <path
          d="M-3,12 Q-2,30 0,38 Q2,30 3,12 Z"
          fill={rootFill}
          stroke={rootStroke}
          strokeWidth={0.8}
          opacity={0.55}
        />
      )}

      {type === "molar" && (
        <g>
          {/* Anatomical molar crown — rounded with buccal/lingual bulge */}
          <path
            d="M-16,-14
               C-18,-8 -18,6 -15,12
               C-10,16 -4,17 0,17
               C4,17 10,16 15,12
               C18,6 18,-8 16,-14
               C12,-18 4,-18 0,-18
               C-4,-18 -12,-18 -16,-14 Z"
            fill={`url(#${gid})`}
            stroke={stroke}
            strokeWidth={strokeWidth}
            strokeDasharray={dash}
          />
          <ellipse cx="0" cy="-2" rx="14" ry="13" fill={`url(#${gid}-shine)`} />
          {/* Four cusps */}
          <ellipse cx={-7} cy={-7} rx={4.2} ry={3.6} fill="none" stroke={groove} strokeWidth={1} opacity={0.55} />
          <ellipse cx={7} cy={-7} rx={4.2} ry={3.6} fill="none" stroke={groove} strokeWidth={1} opacity={0.55} />
          <ellipse cx={-7} cy={6} rx={4.2} ry={3.6} fill="none" stroke={groove} strokeWidth={1} opacity={0.55} />
          <ellipse cx={7} cy={6} rx={4.2} ry={3.6} fill="none" stroke={groove} strokeWidth={1} opacity={0.55} />
          {/* Central fossa + developmental grooves */}
          <path
            d="M-9,-1 Q0,-4 9,-1 M0,-10 L0,10 M-11,0 Q0,2 11,0"
            fill="none"
            stroke={groove}
            strokeWidth={1.15}
            strokeLinecap="round"
            opacity={0.65}
          />
          <circle cx="0" cy="0" r="2.2" fill={groove} opacity={0.25} />
        </g>
      )}

      {type === "premolar" && (
        <g>
          <path
            d="M-12,-15
               C-14,-8 -14,6 -11,13
               C-6,17 6,17 11,13
               C14,6 14,-8 12,-15
               C8,-18 0,-18 -12,-15 Z"
            fill={`url(#${gid})`}
            stroke={stroke}
            strokeWidth={strokeWidth}
            strokeDasharray={dash}
          />
          <ellipse cx="0" cy="-1" rx="10" ry="12" fill={`url(#${gid}-shine)`} />
          <ellipse cx="0" cy={-6} rx={3.5} ry={3} fill="none" stroke={groove} strokeWidth={1} opacity={0.5} />
          <ellipse cx="0" cy={6} rx={3.5} ry={3} fill="none" stroke={groove} strokeWidth={1} opacity={0.5} />
          <path d="M0,-11 L0,11 M-7,0 Q0,1 7,0" fill="none" stroke={groove} strokeWidth={1.1} strokeLinecap="round" opacity={0.6} />
        </g>
      )}

      {type === "canine" && (
        <g>
          <path
            d="M0,-18
               C8,-16 12,-8 12,0
               C12,8 8,15 0,17
               C-8,15 -12,8 -12,0
               C-12,-8 -8,-16 0,-18 Z"
            fill={`url(#${gid})`}
            stroke={stroke}
            strokeWidth={strokeWidth}
            strokeDasharray={dash}
          />
          <ellipse cx="0" cy="-2" rx="9" ry="12" fill={`url(#${gid}-shine)`} />
          <path d="M0,-12 L0,10" fill="none" stroke={groove} strokeWidth={1.15} strokeLinecap="round" opacity={0.55} />
          <path d="M-5,2 Q0,6 5,2" fill="none" stroke={groove} strokeWidth={0.9} opacity={0.4} />
          {/* Cusp tip */}
          <circle cx="0" cy="-12" r="1.6" fill={groove} opacity={0.35} />
        </g>
      )}

      {type === "incisor" && (
        <g>
          <path
            d="M-9,-16
               C-11,-10 -11,8 -8,14
               C-4,17 4,17 8,14
               C11,8 11,-10 9,-16
               C5,-18 -5,-18 -9,-16 Z"
            fill={`url(#${gid})`}
            stroke={stroke}
            strokeWidth={strokeWidth}
            strokeDasharray={dash}
          />
          <ellipse cx="0" cy="-1" rx="7.5" ry="12" fill={`url(#${gid}-shine)`} />
          {/* Incisal edge + mamelon hints */}
          <path d="M-6,-14 Q0,-16 6,-14" fill="none" stroke={groove} strokeWidth={1.2} strokeLinecap="round" opacity={0.55} />
          <path d="M-3,-14 L-3,-6 M0,-15 L0,-5 M3,-14 L3,-6" fill="none" stroke={groove} strokeWidth={0.7} opacity={0.35} />
          <path d="M-5,8 Q0,11 5,8" fill="none" stroke={groove} strokeWidth={0.9} opacity={0.35} />
        </g>
      )}

      {/* Crown rim highlight */}
      {condition !== "missing" && (
        <ellipse
          cx="0"
          cy={type === "molar" ? -1 : -2}
          rx={type === "molar" ? 13 : type === "premolar" ? 9 : 7}
          ry={type === "molar" ? 12 : type === "premolar" ? 11 : 11}
          fill="none"
          stroke="#ffffff"
          strokeWidth={0.7}
          opacity={0.35}
        />
      )}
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
  const strokeWidth = selected ? 2.4 : 1.5;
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
        condition={condition}
        selected={selected}
      />
      {isMissing && (
        <g stroke="#94a3b8" strokeWidth={2} strokeLinecap="round" opacity={0.9}>
          <line x1={-10} y1={-10} x2={10} y2={10} />
          <line x1={10} y1={-10} x2={-10} y2={10} />
        </g>
      )}
      {condition === "implant" && !isMissing && (
        <g opacity={0.85}>
          <rect x={-3} y={8} width={6} height={14} rx={1} fill="#0e7490" stroke="#155e75" strokeWidth={0.8} />
          <line x1={-2} y1={11} x2={2} y2={11} stroke="#67e8f9" strokeWidth={0.6} />
          <line x1={-2} y1={14} x2={2} y2={14} stroke="#67e8f9" strokeWidth={0.6} />
          <line x1={-2} y1={17} x2={2} y2={17} stroke="#67e8f9" strokeWidth={0.6} />
        </g>
      )}
      <circle r={VB / 2} fill="transparent" />
    </g>
  );
}

export { VB as TOOTH_VIEW };
