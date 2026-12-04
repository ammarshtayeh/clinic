"use client";

import { useState } from "react";

const FREQS = [250, 500, 1000, 2000, 4000, 8000];

export interface AudiogramData {
  air_r: number[];
  air_l: number[];
  bone_r: number[];
  bone_l: number[];
}

export function emptyAudiogram(): AudiogramData {
  return {
    air_r: FREQS.map(() => 20),
    air_l: FREQS.map(() => 20),
    bone_r: FREQS.map(() => 15),
    bone_l: FREQS.map(() => 15),
  };
}

export function AudiogramChart({
  value, onChange, accent = "#059669",
}: {
  value: AudiogramData;
  onChange: (v: AudiogramData) => void;
  accent?: string;
}) {
  const [ear, setEar] = useState<"r" | "l">("r");
  const air = ear === "r" ? value.air_r : value.air_l;
  const bone = ear === "r" ? value.bone_r : value.bone_l;

  const setAir = (i: number, v: number) => {
    const next = { ...value };
    const arr = [...(ear === "r" ? next.air_r : next.air_l)];
    arr[i] = v;
    if (ear === "r") next.air_r = arr; else next.air_l = arr;
    onChange(next);
  };

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-black">Audiogram</h3>
        <div className="flex gap-1 rounded-xl bg-slate-100 p-0.5 dark:bg-slate-800">
          {(["r", "l"] as const).map((e) => (
            <button key={e} type="button" onClick={() => setEar(e)}
              className={`rounded-lg px-3 py-1 text-xs font-bold ${ear === e ? "bg-white shadow dark:bg-slate-700" : ""}`}>
              {e === "r" ? "Right" : "Left"}
            </button>
          ))}
        </div>
      </div>
      <svg viewBox="0 0 320 180" className="w-full">
        {[0, 20, 40, 60, 80, 100].map((db) => (
          <g key={db}>
            <line x1="40" x2="300" y1={20 + db * 1.4} y2={20 + db * 1.4} stroke="#e2e8f0" />
            <text x="8" y={24 + db * 1.4} fontSize="10" fill="#94a3b8">{db}</text>
          </g>
        ))}
        {FREQS.map((f, i) => {
          const x = 50 + i * 42;
          const yAir = 20 + air[i] * 1.4;
          const yBone = 20 + bone[i] * 1.4;
          return (
            <g key={f}>
              <text x={x - 8} y={172} fontSize="9" fill="#64748b">{f}</text>
              <circle cx={x} cy={yAir} r="5" fill={accent} />
              <rect x={x - 4} y={yBone - 4} width="8" height="8" fill="none" stroke="#64748b" strokeWidth="2" />
            </g>
          );
        })}
        <polyline
          fill="none"
          stroke={accent}
          strokeWidth="2"
          points={FREQS.map((_, i) => `${50 + i * 42},${20 + air[i] * 1.4}`).join(" ")}
        />
      </svg>
      <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
        {FREQS.map((f, i) => (
          <label key={f} className="text-[10px] font-bold text-slate-500">
            {f}Hz
            <input
              type="number"
              min={0}
              max={120}
              value={air[i]}
              onChange={(e) => setAir(i, Number(e.target.value))}
              className="mt-1 w-full rounded-lg border px-1 py-1 text-xs"
            />
          </label>
        ))}
      </div>
    </div>
  );
}
