"use client";

import { Chart3DBar } from "@/components/charts/Chart3DBar";
import { Chart3DDonut } from "@/components/charts/Chart3DDonut";
import { StatusBadge } from "@/components/items/UIPrimitives";

const PER_BULAN = [
  { label: "Jan", value: 18, sublabel: "SKBT terbit" },
  { label: "Feb", value: 24, sublabel: "SKBT terbit" },
  { label: "Mar", value: 31, sublabel: "SKBT terbit" },
  { label: "Apr", value: 22, sublabel: "SKBT terbit" },
  { label: "Mei", value: 29, sublabel: "SKBT terbit" },
  { label: "Jun", value: 34, sublabel: "SKBT terbit" },
];

const KATEGORI = [
  { label: "ASN (EGOV)", value: 112, color: "#10b981" },
  { label: "Kepala Desa", value: 31, color: "#f59e0b" },
  { label: "Non-ASN Lain", value: 15, color: "#38bdf8" },
];

export default function BestiDashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand">Besti-Konsel · SKBT</p>
          <h1 className="mt-1 text-2xl font-black tracking-[-0.04em]">Dashboard Layanan SKBT</h1>
          <p className="mt-1 text-xs text-muted">Ringkasan penerbitan Surat Keterangan Bebas Temuan yang terintegrasi dengan data temuan <strong>SIPATUH</strong>.</p>
        </div>
        <StatusBadge label="SLA Rata-rata 1,4 Hari" tone="success" />
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <section className="ea-card p-6">
          <h2 className="mb-4 text-lg font-extrabold">Penerbitan SKBT per Bulan (3D)</h2>
          <Chart3DBar data={PER_BULAN} unit=" surat" />
        </section>
        <section className="ea-card p-6">
          <h2 className="mb-4 text-lg font-extrabold">Komposisi Pemohon SKBT (3D)</h2>
          <Chart3DDonut slices={KATEGORI} centerValue="158" centerLabel="Total SKBT" />
        </section>
      </div>
    </div>
  );
}
