"use client";

import { useState } from "react";

export interface Bar3DItem {
  label: string;
  value: number;
  sublabel?: string;
  color?: string;
}

/**
 * Crisp isometric 3D extruded column chart (theme-aware, interactive hover tooltip).
 */
export function Chart3DBar({
  data,
  unit = "",
  height = 240,
}: {
  data: Bar3DItem[];
  unit?: string;
  height?: number;
}) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  // Kelipatan 4 supaya keempat garis skala jatuh di bilangan bulat yang berbeda
  const maxVal = Math.ceil(Math.max(...data.map((d) => d.value), 1) / 4) * 4;

  const svgW = 540;
  const svgH = height;
  const padL = 38;
  const padR = 20;
  const padT = 26;
  const padB = 40;
  const chartW = svgW - padL - padR;
  const chartH = svgH - padT - padB;
  const slotW = chartW / Math.max(data.length, 1);
  const barW = Math.min(44, slotW * 0.56);
  const depthX = 11;
  const depthY = 8;

  const gridLines = [0, 0.25, 0.5, 0.75, 1];

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${svgW} ${svgH}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label="Grafik batang 3D"
      >
        <defs>
          <linearGradient id="eaBarFront" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--brand)" stopOpacity="0.95" />
            <stop offset="100%" stopColor="var(--brand)" stopOpacity="0.45" />
          </linearGradient>
          <linearGradient id="eaBarSide" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--brand)" stopOpacity="0.58" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.35" />
          </linearGradient>
          <linearGradient id="eaBarTop" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.48" />
            <stop offset="100%" stopColor="var(--brand)" stopOpacity="0.88" />
          </linearGradient>
        </defs>

        {/* Horizontal depth grid */}
        {gridLines.map((ratio) => {
          const y = padT + chartH - ratio * chartH;
          return (
            <g key={ratio}>
              <line
                x1={padL}
                y1={y}
                x2={svgW - padR}
                y2={y}
                stroke="var(--line)"
                strokeDasharray={ratio === 0 ? undefined : "4 4"}
              />
              <text
                x={padL - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="10"
                fill="var(--muted)"
              >
                {Math.round(ratio * maxVal)}
              </text>
            </g>
          );
        })}

        {/* Isometric 3D floor base */}
        <polygon
          points={`${padL},${padT + chartH} ${svgW - padR},${padT + chartH} ${svgW - padR + depthX},${padT + chartH - depthY} ${padL + depthX},${padT + chartH - depthY}`}
          fill="var(--brand-soft)"
          opacity="0.5"
        />

        {/* 3D Bars */}
        {data.map((item, idx) => {
          const ratio = item.value / maxVal;
          const h = Math.max(8, ratio * chartH);
          const x = padL + idx * slotW + (slotW - barW) / 2;
          const y = padT + chartH - h;
          const isHovered = hoverIdx === idx;
          const lift = isHovered ? -5 : 0;

          return (
            <g
              key={item.label}
              onMouseEnter={() => setHoverIdx(idx)}
              onMouseLeave={() => setHoverIdx(null)}
              style={{
                transform: `translateY(${lift}px)`,
                transition: "transform 0.22s cubic-bezier(0.22,1,0.36,1)",
                cursor: "pointer",
              }}
            >
              {/* Soft base shadow */}
              <ellipse
                cx={x + barW / 2 + depthX / 2}
                cy={padT + chartH + 2}
                rx={barW * 0.62}
                ry={5}
                fill="rgba(0,0,0,0.22)"
                opacity={isHovered ? 0.45 : 0.24}
              />

              {/* Front Face */}
              <rect
                x={x}
                y={y}
                width={barW}
                height={h}
                rx={2}
                fill={item.color ? item.color : "url(#eaBarFront)"}
                opacity={isHovered ? 1 : 0.9}
              />

              {/* Right Extruded Side Face */}
              <polygon
                points={`${x + barW},${y} ${x + barW + depthX},${y - depthY} ${x + barW + depthX},${padT + chartH - depthY} ${x + barW},${padT + chartH}`}
                fill={item.color ? item.color : "url(#eaBarSide)"}
                style={item.color ? { filter: "brightness(0.68)" } : undefined}
              />

              {/* Top Isometric Cap */}
              <polygon
                points={`${x},${y} ${x + depthX},${y - depthY} ${x + barW + depthX},${y - depthY} ${x + barW},${y}`}
                fill={item.color ? item.color : "url(#eaBarTop)"}
                style={item.color ? { filter: "brightness(1.2)" } : undefined}
              />

              {/* Value label on top */}
              <text
                x={x + barW / 2 + depthX / 2}
                y={y - depthY - 6}
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill={isHovered ? "var(--brand)" : "var(--ink)"}
              >
                {item.value}
                {unit}
              </text>

              {/* Category label */}
              <text
                x={x + barW / 2}
                y={padT + chartH + 20}
                textAnchor="middle"
                fontSize="11"
                fontWeight={isHovered ? "700" : "500"}
                fill={isHovered ? "var(--ink)" : "var(--muted)"}
              >
                {item.label}
              </text>
            </g>
          );
        })}
      </svg>

      {hoverIdx !== null && data[hoverIdx] && (
        <div className="mt-1 flex items-center justify-between rounded-xl border border-line bg-surface-elevated px-3.5 py-2 text-xs">
          <span className="font-bold text-ink">{data[hoverIdx].label}</span>
          <span className="text-muted">
            {data[hoverIdx].sublabel ? `${data[hoverIdx].sublabel} · ` : ""}
            <strong className="text-brand">
              {data[hoverIdx].value}
              {unit}
            </strong>
          </span>
        </div>
      )}
    </div>
  );
}
