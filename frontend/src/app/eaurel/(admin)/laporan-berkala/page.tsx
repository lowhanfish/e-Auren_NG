"use client";

import {
  Award,
  CircleCheck,
  ClipboardList,
  Banknote,
  FileCheck2,
  FileText,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { useState } from "react";
import { ErrorNotice, MockNotice } from "@/components/items/DataNotice";
import { formatNumber, formatRupiah, formatShortRupiah } from "@/utilities/format";
import { Metric } from "@/components/items/Metric";
import { SumberBadge, SumberKosong } from "../_ringkasan/components";
import { useLaporanBerkala } from "../_ringkasan/useRingkasan";

import { PilihTahun, TAHUN_INI } from "../_tahunan/tahunan";
import { StatusTriwulan } from "./StatusTriwulan";

const ROMAWI = ["I", "II", "III", "IV"];

export default function LaporanBerkalaPage() {
  const [tahun, setTahun] = useState(TAHUN_INI);
  const { data: result, isPending, error, refetch } = useLaporanBerkala(tahun);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
        <p className="ea-eyebrow">
          Rencana &amp; Laporan
        </p>
        <h1 className="mt-1 ea-judul">
          Laporan Berkala untuk Bupati · {tahun}
        </h1>
        <p className="mt-1 text-xs text-muted">
          Ringkasan eksekutif yang menggabungkan capaian PKPT (e-Aurel), TLHP (read-only dari
          SIPATUH), dan SKBT (read-only dari Besti-Konsel).
        </p>
        </div>
        <PilihTahun value={tahun} onChange={setTahun} />
      </div>

      <MockNotice
        show={result?.isMock}
        text="Data contoh. Backend tidak terjangkau, jadi jangan gunakan angka di halaman ini untuk laporan resmi."
      />
      <ErrorNotice error={error} onRetry={() => refetch()} />
      {isPending && <p className="ea-card p-8 text-center text-xs text-muted">Memuat data...</p>}

      {result && (
        <>
          <section className="space-y-3">
            <h2 className="ea-bagian">Capaian PKPT</h2>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <Metric label="Kegiatan" icon={ClipboardList} value={formatNumber(result.data.pkpt.total)} />
              <Metric label="Anggaran" icon={Wallet} nada="kuning" value={formatShortRupiah(result.data.pkpt.anggaran)} />
              <Metric
                label="Rata-rata Realisasi"
                icon={TrendingUp}
                nada="hijau"
                value={`${formatNumber(result.data.pkpt.rata_realisasi)}%`}
              />
              <Metric
                label="Kegiatan Selesai"
                icon={CircleCheck}
                nada="hijau"
                value={formatNumber(
                  result.data.pkpt.per_status.find((s) => s.label === "Selesai")?.jumlah ?? 0,
                )}
                sub={result.data.pkpt.per_status
                  .filter((s) => s.label !== "Selesai")
                  .map((s) => `${s.jumlah} ${s.label.toLowerCase()}`)
                  .join(", ")}
              />
            </div>
          </section>

          <section className="ea-card overflow-x-auto">
            <h2 className="px-3.5 py-4 ea-bagian">
              Surat Tugas dan SPJ per Triwulan
            </h2>
            <table className="w-full min-w-[820px] border-collapse text-left text-xs">
              <thead>
                <tr>
                  <th>Triwulan</th>
                  <th className="text-right">Surat Tugas</th>
                  <th className="text-right">SPJ</th>
                  <th className="text-right">Pagu SPJ</th>
                  <th className="text-right">Realisasi SPJ</th>
                  <th>Laporan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {result.data.triwulan.map((t) => (
                  <tr key={t.triwulan}>
                    <td className="font-bold text-ink">
                      Triwulan {ROMAWI[t.triwulan - 1]}
                    </td>
                    <td className="text-right font-mono">
                      {formatNumber(t.surat_tugas)}
                    </td>
                    <td className="text-right font-mono">{formatNumber(t.spj)}</td>
                    <td className="text-right font-mono">{formatRupiah(t.pagu)}</td>
                    <td className="text-right font-mono">
                      {formatRupiah(t.realisasi)}
                    </td>
                    <StatusTriwulan item={t} tahun={result.data.tahun} />
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="ea-bagian">
                Tindak Lanjut Hasil Pemeriksaan
              </h2>
              <SumberBadge nama="SIPATUH" sumber={result.data.sipatuh} isMock={result.isMock} />
            </div>
            {result.data.sipatuh.data ? (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Metric
                  label="LHP"
                  icon={FileText}
                  value={formatNumber(result.data.sipatuh.data.metrics.total_lhp)}
                  sub={`${formatNumber(result.data.sipatuh.data.metrics.lhp_open)} masih terbuka`}
                />
                <Metric
                  label="Temuan"
                  icon={ShieldAlert}
                  nada="kuning"
                  value={formatNumber(result.data.sipatuh.data.metrics.total_temuan)}
                  sub={formatRupiah(result.data.sipatuh.data.metrics.total_nilai_temuan)}
                />
                <Metric
                  label="Rekomendasi Tuntas"
                  icon={CircleCheck}
                  nada="hijau"
                  value={`${formatNumber(result.data.sipatuh.data.metrics.persentase_selesai)}%`}
                  sub={`${formatNumber(result.data.sipatuh.data.metrics.rekomendasi_belum_selesai)} belum selesai`}
                />
                <Metric
                  label="Sisa Nilai Rekomendasi"
                  icon={Banknote}
                  nada="merah"
                  value={formatShortRupiah(
                    result.data.sipatuh.data.metrics.sisa_nilai_rekomendasi,
                  )}
                />
              </div>
            ) : (
              <div className="ea-card p-4">
                <SumberKosong pesan={result.data.sipatuh.pesan} />
              </div>
            )}
          </section>

          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="ea-bagian">Layanan SKBT (kumulatif)</h2>
              <SumberBadge nama="Besti-Konsel" sumber={result.data.besti} isMock={result.isMock} />
            </div>
            {result.data.besti.data ? (
              <div className="grid gap-4 sm:grid-cols-3">
                <Metric
                  label="Permohonan"
                  icon={FileCheck2}
                  value={formatNumber(result.data.besti.data.total_permohonan)}
                />
                <Metric
                  label="SKBT Terbit"
                  icon={Award}
                  nada="hijau"
                  value={formatNumber(result.data.besti.data.surat_terbit)}
                />
                <Metric
                  label="Temuan Tuntas"
                  icon={ShieldCheck}
                  nada="kuning"
                  value={formatNumber(result.data.besti.data.temuan_tuntas)}
                />
              </div>
            ) : (
              <div className="ea-card p-4">
                <SumberKosong pesan={result.data.besti.pesan} />
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
