"use client";

import { ErrorNotice, MockNotice } from "@/components/items/DataNotice";
import { formatNumber, formatRupiah, formatShortRupiah } from "@/utilities/format";
import { angkaBesti, angkaSipatuh, DeretAngka, SumberBadge, SumberKosong } from "../_ringkasan/components";
import { useLaporanBerkala } from "../_ringkasan/useRingkasan";

const ROMAWI = ["I", "II", "III", "IV"];

export default function LaporanBerkalaPage() {
  const { data: result, isPending, error, refetch } = useLaporanBerkala();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Laporan berkala{result && ` ${result.data.tahun}`}
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-muted">
          Ringkasan untuk Bupati: capaian rencana, surat tugas dan SPJ, tindak lanjut, dan layanan
          SKBT.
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
            <h2 className="text-base font-semibold">Capaian PKPT</h2>
            <DeretAngka
              items={[
                { label: "Kegiatan", nilai: formatNumber(result.data.pkpt.total) },
                { label: "Anggaran", nilai: formatShortRupiah(result.data.pkpt.anggaran) },
                {
                  label: "Rata-rata realisasi",
                  nilai: `${formatNumber(result.data.pkpt.rata_realisasi)}%`,
                },
                {
                  label: "Kegiatan selesai",
                  nilai: formatNumber(
                    result.data.pkpt.per_status.find((s) => s.label === "Selesai")?.jumlah ?? 0,
                  ),
                  ket: result.data.pkpt.per_status
                    .filter((s) => s.label !== "Selesai")
                    .map((s) => `${s.jumlah} ${s.label.toLowerCase()}`)
                    .join(", "),
                },
              ]}
            />
          </section>

          <section className="ea-card overflow-x-auto p-4">
            <h2 className="mb-3 px-3 pt-2 text-base font-semibold">
              Surat tugas dan SPJ per triwulan
            </h2>
            <table className="w-full min-w-[640px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-line text-xs font-semibold text-muted">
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
                    <td className="px-3 py-3.5 text-right tabular-nums">
                      {formatNumber(t.surat_tugas)}
                    </td>
                    <td className="px-3 py-3.5 text-right tabular-nums">{formatNumber(t.spj)}</td>
                    <td className="px-3 py-3.5 text-right tabular-nums">{formatRupiah(t.pagu)}</td>
                    <td className="px-3 py-3.5 text-right tabular-nums">
                      {formatRupiah(t.realisasi)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-semibold">
                Tindak lanjut hasil pemeriksaan
              </h2>
              <SumberBadge nama="SIPATUH" sumber={result.data.sipatuh} isMock={result.isMock} />
            </div>
            {result.data.sipatuh.data ? (
              <DeretAngka items={angkaSipatuh(result.data.sipatuh.data)} />
            ) : (
              <div className="ea-card p-4">
                <SumberKosong pesan={result.data.sipatuh.pesan} />
              </div>
            )}
          </section>

          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-semibold">Layanan SKBT, sejak awal layanan</h2>
              <SumberBadge nama="Besti-Konsel" sumber={result.data.besti} isMock={result.isMock} />
            </div>
            {result.data.besti.data ? (
              <DeretAngka items={angkaBesti(result.data.besti.data)} />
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
