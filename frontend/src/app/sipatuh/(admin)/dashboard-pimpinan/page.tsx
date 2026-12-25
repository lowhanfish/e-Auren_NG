"use client";

import { Chart3DBar } from "@/components/charts/Chart3DBar";
import { Chart3DArea } from "@/components/charts/Chart3DArea";
import { StatusBadge } from "@/components/items/UIPrimitives";

const PER_IRBAN = [
  { label: "Irban I", value: 94, sublabel: "Penyelesaian TLHP" },
  { label: "Irban II", value: 89, sublabel: "Penyelesaian TLHP" },
  { label: "Irban III", value: 91, sublabel: "Penyelesaian TLHP" },
  { label: "Irban IV", value: 88, sublabel: "Penyelesaian TLHP" },
  { label: "Irves", value: 96, sublabel: "Penyelesaian TLHP" },
];

const TREND = [
  { label: "Jan", value: 78 },
  { label: "Feb", value: 81 },
  { label: "Mar", value: 85 },
  { label: "Apr", value: 87 },
  { label: "Mei", value: 90 },
  { label: "Jun", value: 92 },
];

const TOP_OPD = [
  { opd: "Dinas PUPR", irban: "Irban II", belum: 4, umur: "52 hari" },
  { opd: "Dinas Kesehatan", irban: "Irban I", belum: 3, umur: "34 hari" },
  { opd: "Dinas Perhubungan", irban: "Irban III", belum: 2, umur: "46 hari" },
];

export default function DashboardPimpinanPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand">SIPATUH · Eksekutif</p>
          <h1 className="mt-1 text-2xl font-black tracking-[-0.04em]">Dashboard Pimpinan</h1>
          <p className="mt-1 text-xs text-muted">Akses makro Inspektur &amp; Bupati (strictly read-only untuk Bupati).</p>
        </div>
        <StatusBadge label="5 Irban · 36 OPD" />
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <section className="ea-card p-6">
          <h2 className="mb-4 text-lg font-extrabold">Komparasi Kinerja Antar-Irban (3D)</h2>
          <Chart3DBar data={PER_IRBAN} unit="%" />
        </section>
        <section className="ea-card p-6">
          <h2 className="mb-4 text-lg font-extrabold">Tren Ketuntasan TLHP 2026</h2>
          <Chart3DArea points={TREND} />
        </section>
      </div>

      <section className="ea-card overflow-x-auto p-5">
        <h2 className="mb-3 text-base font-extrabold">OPD Tertunggak Prioritas</h2>
        <table className="w-full min-w-[560px] text-left text-xs">
          <thead>
            <tr className="border-b border-line text-[10.5px] font-extrabold uppercase tracking-wider text-muted">
              <th className="px-3 py-2.5">OPD</th>
              <th className="px-3 py-2.5">Irban</th>
              <th className="px-3 py-2.5">Rekomendasi Belum Selesai</th>
              <th className="px-3 py-2.5">Umur Tertinggi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {TOP_OPD.map((r) => (
              <tr key={r.opd} className="hover:bg-brand-soft/40">
                <td className="px-3 py-3 font-bold text-ink">{r.opd}</td>
                <td className="px-3 py-3 text-muted">{r.irban}</td>
                <td className="px-3 py-3"><StatusBadge label={`${r.belum} rekomendasi`} tone="warning" /></td>
                <td className="px-3 py-3 font-mono text-rose-500 font-bold">{r.umur}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
