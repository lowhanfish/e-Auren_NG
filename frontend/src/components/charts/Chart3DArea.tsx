"use client";

import { useState } from "react";

export interface AreaPoint {
  label: string;
  value: number;
}

/**
 * Dimensional area-trend chart with extruded drop shadow plane & hover markers.
 */
export function Chart3DArea({
  points,
  unit = "%",
  height = 200,
}: {
  points: AreaPoint[];
  unit?: string;
  height?: number;
}) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const w = 540;
  const h = height;
  const padL = 36;
  const padR = 18;
  const padT = 22;
  const padB = 34;
  const cw = w - padL - padR;
  const ch = h - padT - padB;
  const maxVal = Math.max(...points.map((p) => p.value), 100);

  const coords = points.map((p, i) => ({
    x: padL + (i / Math.max(points.length - 1, 1)) * cw,
    y: padT + ch - (p.value / maxVal) * ch,
    ...p,
  }));

  const linePath = coords.map((c, i) => `${i === 0 ? "M" : "L"} ${c.x} ${c.y}`).join(" ");
  const shadowPath = coords
    .map((c, i) => `${i === 0 ? "M" : "L"} ${c.x} ${c.y + 8}`)
    .join(" ");
  const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${padT + ch} L ${coords[0].x} ${padT + ch} Z`;

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto overflow-visible">
        <defs>
          <linearGradient id="eaAreaFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--brand)" stopOpacity="0.34" />
            <stop offset="100%" stopColor="var(--brand)" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {[0, 50, 100].map((tick) => {
          const y = padT + ch - (tick / maxVal) * ch;
          return (
            <g key={tick}>
              <line x1={padL} y1={y} x2={w - padR} y2={y} stroke="var(--line)" strokeDasharray="4 4" />
              <text x={padL - 8} y={y + 4} textAnchor="end" fontSize="10" fill="var(--muted)">
                {tick}
              </text>
            </g>
          );
        })}

        <path d={areaPath} fill="url(#eaAreaFill)" />
        {/* 3D offset line shadow */}
        <path d={shadowPath} fill="none" stroke="rgba(0,0,0,0.22)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        {/* Main line */}
        <path d={linePath} fill="none" stroke="var(--brand)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

        {coords.map((c, i) => {
          const active = hoverIdx === i;
          return (
            <g
              key={c.label}
              onMouseEnter={() => setHoverIdx(i)}
              onMouseLeave={() => setHoverIdx(null)}
              style={{ cursor: "pointer" }}
            >
              <circle cx={c.x} cy={c.y} r={active ? 7 : 4.5} fill="var(--surface)" stroke="var(--brand)" strokeWidth="2.5" />
              {active && (
                <text x={c.x} y={c.y - 12} textAnchor="middle" fontSize="11" fontWeight="800" fill="var(--brand)">
                  {c.value}
                  {unit}
                </text>
              )}
              <text x={c.x} y={padT + ch + 20} textAnchor="middle" fontSize="10.5" fill={active ? "var(--ink)" : "var(--muted)"} fontWeight={active ? "700" : "500"}>
                {c.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
