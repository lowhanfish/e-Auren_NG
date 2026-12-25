"use client";

import { Chart3DBar } from "@/components/charts/Chart3DBar";
import { Chart3DDonut } from "@/components/charts/Chart3DDonut";
import { StatusBadge } from "@/components/items/UIPrimitives";

const PER_IRBAN = [
  { label: "Irban I", value: 94, sublabel: "Penyelesaian TLHP" },
  { label: "Irban II", value: 89, sublabel: "Penyelesaian TLHP" },
  { label: "Irban III", value: 91, sublabel: "Penyelesaian TLHP" },
  { label: "Irban IV", value: 88, sublabel: "Penyelesaian TLHP" },
  { label: "Irves", value: 96, sublabel: "Penyelesaian TLHP" },
];

const STATUS_SLICE = [
  { label: "Sesuai", value: 142, color: "#10b981" },
  { label: "Dalam Proses", value: 28, color: "#f59e0b" },
  { label: "Belum TL", value: 12, color: "#f43f5e" },
  { label: "TPTD", value: 4, color: "#64748b" },
];

export default function SipatuhDashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand">
            Single Source of Truth · TLHP
          </p>
          <h1 className="mt-1 text-2xl font-black tracking-[-0.04em]">Dashboard SIPATUH</h1>
          <p className="mt-1 text-xs text-muted">
            Mengelola LHP, Temuan, Rekomendasi, Tindak Lanjut, SP1–SP3, &amp; TTE BSrE. Referensi
            PKPT &amp; Surat Tugas ditarik <strong>read-only</strong> dari <strong>e-Aurel</strong>.
          </p>
        </div>
        <StatusBadge label="Scoping 5 Irban" />
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <section className="ea-card p-6">
          <h2 className="mb-4 text-lg font-extrabold tracking-tight">
            Komparasi Kinerja Penyelesaian per Irban (3D)
          </h2>
          <Chart3DBar data={PER_IRBAN} unit="%" />
        </section>

        <section className="ea-card p-6">
          <h2 className="mb-4 text-lg font-extrabold tracking-tight">
            Status Verifikasi Manual Rekomendasi (3D)
          </h2>
          <Chart3DDonut slices={STATUS_SLICE} centerValue="92%" centerLabel="Sesuai" />
        </section>
      </div>
    </div>
  );
}
