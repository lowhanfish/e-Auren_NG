"use client";

import { useState } from "react";

export interface Donut3DSlice {
  label: string;
  value: number;
  color: string;
}

/**
 * Tactile 3D-layered extruded donut chart with perspective tilt & soft ambient depth.
 */
export function Chart3DDonut({
  slices,
  centerValue,
  centerLabel,
}: {
  slices: Donut3DSlice[];
  centerValue: string;
  centerLabel: string;
}) {
  const [active, setActive] = useState<number | null>(null);
  const total = slices.reduce((sum, s) => sum + s.value, 0) || 1;
  const r = 64;
  const circ = 2 * Math.PI * r;

  const segments = slices.reduce<
    Array<Donut3DSlice & { pct: number; dash: number; offset: number }>
  >((acc, slice) => {
    const prevOffset = acc.length > 0 ? acc[acc.length - 1].offset - acc[acc.length - 1].dash : 0;
    const pct = slice.value / total;
    const dash = pct * circ;
    acc.push({ ...slice, pct, dash, offset: prevOffset });
    return acc;
  }, []);

  const layers = [14, 11, 8, 5, 2];

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="relative h-52 w-56 shrink-0 flex items-center justify-center">
        <div
          className="relative h-48 w-48"
          style={{
            transform: "perspective(650px) rotateX(48deg)",
            transformStyle: "preserve-3d",
          }}
        >
          {/* Ambient drop shadow */}
          <div
            className="absolute inset-4 rounded-full"
            style={{
              background: "rgba(0,0,0,0.34)",
              filter: "blur(14px)",
              transform: "translateY(26px)",
            }}
          />

          {/* Extruded underside depth stack */}
          {layers.map((dy) => (
            <svg
              key={dy}
              viewBox="0 0 180 180"
              className="absolute inset-0 h-full w-full"
              style={{ transform: `translateY(${dy}px)`, filter: "brightness(0.55)" }}
              aria-hidden="true"
            >
              {segments.map((seg) => (
                <circle
                  key={seg.label}
                  cx="90"
                  cy="90"
                  r={r}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth="26"
                  strokeDasharray={`${Math.max(seg.dash - 2, 0)} ${circ}`}
                  strokeDashoffset={seg.offset}
                  transform="rotate(-90 90 90)"
                />
              ))}
            </svg>
          ))}

          {/* Lit Top Surface Ring */}
          <svg viewBox="0 0 180 180" className="relative h-full w-full">
            {segments.map((seg, i) => (
              <circle
                key={seg.label}
                cx="90"
                cy="90"
                r={r}
                fill="none"
                stroke={seg.color}
                strokeWidth={active === i ? "30" : "26"}
                strokeDasharray={`${Math.max(seg.dash - 2, 0)} ${circ}`}
                strokeDashoffset={seg.offset}
                transform="rotate(-90 90 90)"
                onMouseEnter={() => setActive(i)}
                onMouseLeave={() => setActive(null)}
                style={{ transition: "stroke-width 0.18s ease", cursor: "pointer" }}
              />
            ))}
            <circle cx="90" cy="90" r="46" fill="var(--surface)" stroke="var(--line)" strokeWidth="1" />
          </svg>
        </div>

        {/* Crisp flat center KPI readout */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pb-2 text-center">
          <span className="text-2xl font-black tracking-tight text-ink">
            {active !== null ? `${Math.round(segments[active].pct * 100)}%` : centerValue}
          </span>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-muted">
            {active !== null ? segments[active].label : centerLabel}
          </span>
        </div>
      </div>

      {/* Interactive Legend */}
      <ul className="w-full space-y-2">
        {segments.map((seg, i) => (
          <li
            key={seg.label}
            onMouseEnter={() => setActive(i)}
            onMouseLeave={() => setActive(null)}
            className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2 text-xs transition-colors cursor-pointer ${
              active === i
                ? "border-brand bg-brand-soft"
                : "border-line bg-canvas/60 hover:border-line"
            }`}
          >
            <span className="flex items-center gap-2 font-semibold text-ink">
              <span
                className="h-2.5 w-2.5 rounded-full shrink-0"
                style={{ background: seg.color }}
              />
              {seg.label}
            </span>
            <span className="shrink-0 whitespace-nowrap font-mono font-bold text-muted">
              {seg.value} <span className="text-[10px]">({Math.round(seg.pct * 100)}%)</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
