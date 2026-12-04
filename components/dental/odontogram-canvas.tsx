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
    <div className="clinical-svg-frame relative mx-auto w-full max-w-[960px] overflow-hidden">
      {/* Title */}
      <div className="border-b border-slate-200 px-4 py-3 text-center dark:border-slate-700">
        <h3 className="text-lg font-black tracking-tight text-slate-800 md:text-xl dark:text-slate-100">
          Odontogram
        </h3>
        <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">FDI · ISO 3950 · إطلالة إطباقية تشريحية</p>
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

          {/* Arch guide ellipses */}
          <ellipse
            cx={CX} cy={CY - 28} rx={340} ry={195}
            fill="none" stroke="#94a3b8" strokeWidth={1.75} strokeDasharray="5 5" opacity={0.85}
          />
          <ellipse
            cx={CX} cy={CY + 28} rx={340} ry={195}
            fill="none" stroke="#94a3b8" strokeWidth={1.75} strokeDasharray="5 5" opacity={0.85}
          />

          {/* Quadrant crosshair */}
          <line x1={CX} y1={40} x2={CX} y2={VIEW_H - 40}
            stroke="#64748b" strokeWidth={1.6} strokeDasharray="5 5" opacity={0.75} />
          <line x1={70} y1={CY} x2={VIEW_W - 70} y2={CY}
            stroke="#64748b" strokeWidth={1.6} strokeDasharray="5 5" opacity={0.75} />
          <circle cx={CX} cy={CY} r={5} fill="#64748b" opacity={0.55} />

          {/* Quadrant hints */}
          <text x={CX - 120} y={CY - 12} textAnchor="middle" fontSize={12} fill="#475569" fontWeight={700}>UR</text>
          <text x={CX + 120} y={CY - 12} textAnchor="middle" fontSize={12} fill="#475569" fontWeight={700}>UL</text>
          <text x={CX - 120} y={CY + 22} textAnchor="middle" fontSize={12} fill="#475569" fontWeight={700}>LR</text>
          <text x={CX + 120} y={CY + 22} textAnchor="middle" fontSize={12} fill="#475569" fontWeight={700}>LL</text>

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
                  fill={selected ? "#1d4ed8" : "#1e293b"}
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
