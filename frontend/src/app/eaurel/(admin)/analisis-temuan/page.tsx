"use client";

import { Chart3DBar } from "@/components/charts/Chart3DBar";
import { StatusBadge } from "@/components/items/UIPrimitives";

const POLA = [
  { label: "Admin", value: 18, sublabel: "Ketertiban administrasi" },
  { label: "SPJ", value: 14, sublabel: "Kelengkapan bukti SPJ" },
  { label: "PBJ", value: 9, sublabel: "Pengadaan barang/jasa" },
  { label: "Aset", value: 7, sublabel: "Penatausahaan BMD" },
  { label: "Keuangan", value: 11, sublabel: "Kelebihan bayar / pajak" },
];

export default function AnalisisTemuanPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand">Integrasi Read-Only</p>
          <h1 className="mt-1 text-2xl font-black tracking-[-0.04em]">Analisis Pola Temuan</h1>
          <p className="mt-1 text-xs text-muted">Data ditarik langsung secara <strong>read-only</strong> dari API internal <strong>SIPATUH</strong>.</p>
        </div>
        <StatusBadge label="Sumber: SIPATUH" tone="info" />
      </div>
      <div className="ea-card p-6">
        <h2 className="mb-4 text-lg font-extrabold tracking-tight">Kategori Temuan Terbanyak (Grafik 3D)</h2>
        <Chart3DBar data={POLA} unit=" temuan" />
      </div>
    </div>
  );
}
