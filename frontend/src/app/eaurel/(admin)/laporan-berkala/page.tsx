"use client";

import { ErrorNotice, MockNotice } from "@/components/items/DataNotice";
import { formatNumber, formatRupiah, formatShortRupiah } from "@/utilities/format";
import { Metric, SumberBadge, SumberKosong } from "../_ringkasan/components";
import { useLaporanBerkala } from "../_ringkasan/useRingkasan";

const ROMAWI = ["I", "II", "III", "IV"];

export default function LaporanBerkalaPage() {
  const { data: result, isPending, error, refetch } = useLaporanBerkala();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand">
          Rencana &amp; Laporan
        </p>
        <h1 className="mt-1 text-2xl font-black tracking-[-0.04em]">
          Laporan Berkala untuk Bupati{result && ` · ${result.data.tahun}`}
        </h1>
        <p className="mt-1 text-xs text-muted">
          Ringkasan eksekutif yang menggabungkan capaian PKPT (e-Aurel), TLHP (read-only dari
          SIPATUH), dan SKBT (read-only dari Besti-Konsel).
        </p>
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
            <h2 className="text-lg font-extrabold tracking-tight">Capaian PKPT</h2>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <Metric label="Kegiatan" value={formatNumber(result.data.pkpt.total)} />
              <Metric label="Anggaran" value={formatShortRupiah(result.data.pkpt.anggaran)} />
              <Metric
                label="Rata-rata Realisasi"
                value={`${formatNumber(result.data.pkpt.rata_realisasi)}%`}
              />
              <Metric
                label="Kegiatan Selesai"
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

          <section className="ea-card overflow-x-auto p-4">
            <h2 className="mb-3 px-3 pt-2 text-lg font-extrabold tracking-tight">
              Surat Tugas dan SPJ per Triwulan
            </h2>
            <table className="w-full min-w-[640px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-line text-[10.5px] font-extrabold uppercase tracking-wider text-muted">
                  <th className="px-3 py-3">Triwulan</th>
                  <th className="px-3 py-3 text-right">Surat Tugas</th>
                  <th className="px-3 py-3 text-right">SPJ</th>
                  <th className="px-3 py-3 text-right">Pagu SPJ</th>
                  <th className="px-3 py-3 text-right">Realisasi SPJ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {result.data.triwulan.map((t) => (
                  <tr key={t.triwulan}>
                    <td className="px-3 py-3.5 font-bold text-ink">
                      Triwulan {ROMAWI[t.triwulan - 1]}
                    </td>
                    <td className="px-3 py-3.5 text-right font-mono">
                      {formatNumber(t.surat_tugas)}
                    </td>
                    <td className="px-3 py-3.5 text-right font-mono">{formatNumber(t.spj)}</td>
                    <td className="px-3 py-3.5 text-right font-mono">{formatRupiah(t.pagu)}</td>
                    <td className="px-3 py-3.5 text-right font-mono">
                      {formatRupiah(t.realisasi)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-extrabold tracking-tight">
                Tindak Lanjut Hasil Pemeriksaan
              </h2>
              <SumberBadge nama="SIPATUH" sumber={result.data.sipatuh} isMock={result.isMock} />
            </div>
            {result.data.sipatuh.data ? (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Metric
                  label="LHP"
                  value={formatNumber(result.data.sipatuh.data.metrics.total_lhp)}
                  sub={`${formatNumber(result.data.sipatuh.data.metrics.lhp_open)} masih terbuka`}
                />
                <Metric
                  label="Temuan"
                  value={formatNumber(result.data.sipatuh.data.metrics.total_temuan)}
                  sub={formatRupiah(result.data.sipatuh.data.metrics.total_nilai_temuan)}
                />
                <Metric
                  label="Rekomendasi Tuntas"
                  value={`${formatNumber(result.data.sipatuh.data.metrics.persentase_selesai)}%`}
                  sub={`${formatNumber(result.data.sipatuh.data.metrics.rekomendasi_belum_selesai)} belum selesai`}
                />
                <Metric
                  label="Sisa Nilai Rekomendasi"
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
              <h2 className="text-lg font-extrabold tracking-tight">Layanan SKBT (kumulatif)</h2>
              <SumberBadge nama="Besti-Konsel" sumber={result.data.besti} isMock={result.isMock} />
            </div>
            {result.data.besti.data ? (
              <div className="grid gap-4 sm:grid-cols-3">
                <Metric
                  label="Permohonan"
                  value={formatNumber(result.data.besti.data.total_permohonan)}
                />
                <Metric
                  label="SKBT Terbit"
                  value={formatNumber(result.data.besti.data.surat_terbit)}
                />
                <Metric
                  label="Temuan Tuntas"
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
