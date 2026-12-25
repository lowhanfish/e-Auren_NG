"use client";

import { useState } from "react";
import { CheckCircle2, FileCheck2 } from "lucide-react";
import { toast } from "sonner";
import { BButton, StatusBadge } from "@/components/items/UIPrimitives";
import { useAuthStore } from "@/store/useAuthStore";

export default function BestiPengajuanPage() {
  const user = useAuthStore((s) => s.user);
  const [keperluan, setKeperluan] = useState("Persyaratan Kenaikan Pangkat / Promosi Jabatan");
  const [checked, setChecked] = useState(true);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand">
          Besti-Konsel · SKBT Elektronik
        </p>
        <h1 className="mt-1 text-2xl font-black tracking-[-0.04em]">Pengajuan Bebas Temuan</h1>
        <p className="mt-1 text-xs text-muted">
          Status temuan Inspektorat ditarik otomatis secara <strong>read-only</strong> dari{" "}
          <strong>SIPATUH</strong>.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="ea-card p-6 space-y-4">
          <h2 className="text-base font-extrabold">Formulir Permohonan SKBT</h2>
          <div className="grid gap-3 sm:grid-cols-2 text-xs">
            <div className="rounded-xl border border-line bg-canvas p-3">
              <span className="text-[10.5px] font-bold uppercase text-muted">Nama Pemohon</span>
              <p className="mt-1 font-bold text-ink">{user?.fullName ?? "Budi Santoso, S.Sos."}</p>
            </div>
            <div className="rounded-xl border border-line bg-canvas p-3">
              <span className="text-[10.5px] font-bold uppercase text-muted">Unit Kerja (SIMPEG)</span>
              <p className="mt-1 font-bold text-ink">{user?.unitKerja ?? "Inspektorat Daerah"}</p>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-muted">Keperluan SKBT</label>
            <input
              value={keperluan}
              onChange={(e) => setKeperluan(e.target.value)}
              className="h-11 w-full rounded-xl border border-line bg-canvas px-3.5 text-sm text-ink outline-none focus:border-brand"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <BButton variant="secondary" onClick={() => setChecked(true)}>
              Cek Ulang Temuan SIPATUH
            </BButton>
            <BButton
              onClick={() =>
                toast.success("Permohonan SKBT berhasil diajukan (preview frontend)")
              }
            >
              <FileCheck2 size={15} /> Ajukan Permohonan
            </BButton>
          </div>
        </div>

        <div className="ea-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold">Hasil Cek Otomatis</h2>
            <StatusBadge label="SIPATUH API" tone="info" />
          </div>
          {checked && (
            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3.5">
                <span className="flex items-center gap-2 font-bold text-ink">
                  <CheckCircle2 size={16} className="text-emerald-500" /> Temuan Inspektorat (SIPATUH)
                </span>
                <StatusBadge label="Bebas" tone="success" />
              </div>
              <div className="flex items-center justify-between rounded-xl border border-line bg-canvas p-3.5">
                <span className="font-semibold text-ink">Temuan Eksternal (BPK / APIP Lain)</span>
                <StatusBadge label="Nihil" tone="success" />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
