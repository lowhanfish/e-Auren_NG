"use client";

import { useState } from "react";
import { formatNumber } from "@/utilities/format";

export interface TitikTren {
  label: string;
  nilai: number;
}

const W = 560;
const H = 210;
const KIRI = 40;
const KANAN = 24;
const ATAS = 24;
const BAWAH = 28;

/** Perubahan persentase dari waktu ke waktu. Arahkan kursor atau fokus untuk melihat nilainya. */
export function GarisTren({ data, nama }: { data: TitikTren[]; nama: string }) {
  const [pilih, setPilih] = useState<number | null>(null);
  const lebar = W - KIRI - KANAN;
  const tinggi = H - ATAS - BAWAH;
  const puncak = Math.max(100, ...data.map((d) => d.nilai));
  const jarak = data.length > 1 ? lebar / (data.length - 1) : lebar;
  const x = (i: number) => (data.length > 1 ? KIRI + i * jarak : KIRI + lebar / 2);
  const y = (n: number) => ATAS + tinggi - (n / puncak) * tinggi;
  const aktif = pilih ?? data.length - 1;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="h-auto w-full"
      role="group"
      aria-label={nama}
      onMouseLeave={() => setPilih(null)}
    >
      {[0, 50, 100].map((t) => (
        <g key={t}>
          <line x1={KIRI} x2={W - KANAN} y1={y(t)} y2={y(t)} stroke="var(--line)" />
          <text x={KIRI - 8} y={y(t) + 4} textAnchor="end" fontSize="12" fill="var(--muted)">
            {t}%
          </text>
        </g>
      ))}
      <line x1={x(aktif)} x2={x(aktif)} y1={ATAS} y2={ATAS + tinggi} stroke="var(--line)" />
      <polyline
        points={data.map((d, i) => `${x(i)},${y(d.nilai)}`).join(" ")}
        fill="none"
        stroke="var(--brand)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {data.map((d, i) => (
        <g key={d.label}>
          <circle
            cx={x(i)}
            cy={y(d.nilai)}
            r={i === aktif ? 5 : 4}
            fill="var(--brand)"
            stroke="var(--surface)"
            strokeWidth="2"
          />
          <text x={x(i)} y={H - 8} textAnchor="middle" fontSize="12" fill="var(--muted)">
            {d.label}
          </text>
          {i === aktif && (
            <text
              x={x(i)}
              y={y(d.nilai) - 11}
              textAnchor="middle"
              fontSize="13"
              fontWeight="600"
              fill="var(--ink)"
            >
              {formatNumber(d.nilai)}%
            </text>
          )}
          <rect
            x={x(i) - jarak / 2}
            y={0}
            width={jarak}
            height={H}
            fill="transparent"
            tabIndex={0}
            role="img"
            aria-label={`${d.label}: ${formatNumber(d.nilai)}%`}
            onMouseEnter={() => setPilih(i)}
            onFocus={() => setPilih(i)}
          />
        </g>
      ))}
    </svg>
  );
}
