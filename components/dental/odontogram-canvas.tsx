"use client";

import { useMemo } from "react";
import {
  TOOTH_CONDITION_LABELS,
  type ToothCondition, type ToothRecord,
} from "@/lib/types/database";
import { getToothType } from "@/lib/dental/fdi";
import { buildArchPositions, VIEW_W, VIEW_H, CX, CY } from "@/lib/dental/arch-positions";
import { OcclusalTooth } from "@/components/dental/tooth-svg";

interface OdontogramCanvasProps {
  records: ToothRecord[];
  selectedTooth: number | null;
  filter: ToothCondition | "all";
  onToothClick: (n: number) => void;
}

export function OdontogramCanvas({
  records, selectedTooth, filter, onToothClick,
}: OdontogramCanvasProps) {
  const positions = useMemo(() => buildArchPositions(), []);

  const getCondition = (n: number): ToothCondition =>
    records.find((r) => r.tooth_number === n)?.condition ?? "healthy";

  return (
    <div className="relative mx-auto w-full max-w-[960px] overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_8px_40px_-16px_rgba(15,23,42,0.12)]">
      {/* Title */}
      <div className="border-b border-slate-100 px-4 py-3 text-center">
        <h3 className="text-lg font-black tracking-tight text-slate-800 md:text-xl">
          Odontogram
        </h3>
        <p className="text-[11px] font-semibold text-slate-400">FDI · ISO 3950 · إطلالة إطباقية تشريحية</p>
      </div>

      <div className="relative px-2 pb-4 pt-2 sm:px-4">
        <svg
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          className="mx-auto h-auto w-full select-none"
          role="img"
          aria-label="مخطط سني تفاعلي"
        >
          {/* Soft radial atmosphere */}
          <defs>
            <radialGradient id="odoGlow" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width={VIEW_W} height={VIEW_H} fill="url(#odoGlow)" />

          {/* Arch guide ellipses (subtle) */}
          <ellipse
            cx={CX} cy={CY - 28} rx={340} ry={195}
            fill="none" stroke="#e2e8f0" strokeWidth={1} strokeDasharray="4 6" opacity={0.7}
          />
          <ellipse
            cx={CX} cy={CY + 28} rx={340} ry={195}
            fill="none" stroke="#e2e8f0" strokeWidth={1} strokeDasharray="4 6" opacity={0.7}
          />

          {/* Quadrant crosshair */}
          <line x1={CX} y1={40} x2={CX} y2={VIEW_H - 40}
            stroke="#cbd5e1" strokeWidth={1.2} strokeDasharray="5 5" />
          <line x1={70} y1={CY} x2={VIEW_W - 70} y2={CY}
            stroke="#cbd5e1" strokeWidth={1.2} strokeDasharray="5 5" />
          <circle cx={CX} cy={CY} r={5} fill="#e2e8f0" />

          {/* Quadrant hints */}
          <text x={CX - 120} y={CY - 12} textAnchor="middle" fontSize={11} fill="#94a3b8" fontWeight={600}>UR</text>
          <text x={CX + 120} y={CY - 12} textAnchor="middle" fontSize={11} fill="#94a3b8" fontWeight={600}>UL</text>
          <text x={CX - 120} y={CY + 22} textAnchor="middle" fontSize={11} fill="#94a3b8" fontWeight={600}>LR</text>
          <text x={CX + 120} y={CY + 22} textAnchor="middle" fontSize={11} fill="#94a3b8" fontWeight={600}>LL</text>

          {/* Teeth + labels */}
          {positions.map((p) => {
            const condition = getCondition(p.number);
            const selected = selectedTooth === p.number;
            const dimmed = filter !== "all" && condition !== filter;
            // Scale by tooth type so molars read larger like the reference
            const type = getToothType(p.number);
            const scale = type === "molar" ? 1.05 : type === "premolar" ? 0.92 : type === "canine" ? 0.88 : 0.82;

            return (
              <g key={p.number}>
                {/* FDI number outside the arch */}
                <text
                  x={p.labelX}
                  y={p.labelY}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize={selected ? 15 : 13}
                  fontWeight={selected ? 800 : 600}
                  fill={selected ? "#1d4ed8" : "#475569"}
                  className="pointer-events-none"
                  style={{ fontFamily: "ui-sans-serif, system-ui, sans-serif" }}
                >
                  {p.number}
                </text>

                {/* Tooth glyph — rotate to follow arch */}
                <g transform={`translate(${p.x}, ${p.y}) rotate(${p.rotate}) scale(${scale})`}>
                  <title>{`${p.number} — ${TOOTH_CONDITION_LABELS[condition]}`}</title>
                  <OcclusalTooth
                    number={p.number}
                    condition={condition}
                    selected={selected}
                    dimmed={dimmed}
                    onClick={() => onToothClick(p.number)}
                  />
                </g>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
