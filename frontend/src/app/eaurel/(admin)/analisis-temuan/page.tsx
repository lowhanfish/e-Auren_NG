"use client";

import { ErrorNotice, MockNotice, TableStateRow } from "@/components/items/DataNotice";
import { formatNumber, formatRupiah, formatShortRupiah } from "@/utilities/format";
import { Metric, StatusTlhpDonut, SumberBadge, SumberKosong } from "../_ringkasan/components";
import { useAnalisisTemuan } from "../_ringkasan/useRingkasan";

export default function AnalisisTemuanPage() {
  const { data: result, isPending, error, refetch } = useAnalisisTemuan();
  const sumber = result?.data.sipatuh;
  const data = sumber?.data;
  const opd = [...(data?.opd_breakdown ?? [])].sort((a, b) => b.total_temuan - a.total_temuan);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand">
            Integrasi Read-Only
          </p>
          <h1 className="mt-1 text-2xl font-black tracking-[-0.04em]">
            Analisis Pola Temuan{result && ` · ${result.data.tahun}`}
          </h1>
          <p className="mt-1 text-xs text-muted">
            Sebaran temuan per OPD dan status rekomendasi, ditarik secara{" "}
            <strong>read-only</strong> dari <strong>SIPATUH</strong>.
          </p>
        </div>
        {sumber && <SumberBadge nama="SIPATUH" sumber={sumber} isMock={result.isMock} />}
      </div>

      <MockNotice
        show={result?.isMock}
        text="Data contoh. Backend tidak terjangkau, jadi angka di halaman ini bukan data SIPATUH."
      />
      <ErrorNotice error={error} onRetry={() => refetch()} />
      {isPending && <p className="ea-card p-8 text-center text-xs text-muted">Memuat data...</p>}
      {sumber && !data && (
        <div className="ea-card p-6">
          <SumberKosong pesan={sumber.pesan} />
        </div>
      )}

      {data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Metric label="LHP" value={formatNumber(data.metrics.total_lhp)} />
            <Metric label="Temuan" value={formatNumber(data.metrics.total_temuan)} />
            <Metric label="Rekomendasi" value={formatNumber(data.metrics.total_rekomendasi)} />
            <Metric label="Nilai Temuan" value={formatShortRupiah(data.metrics.total_nilai_temuan)} />
          </div>

          <section className="ea-card p-6">
            <h2 className="mb-4 text-lg font-extrabold tracking-tight">Status Rekomendasi</h2>
            <StatusTlhpDonut data={data} />
          </section>

          <section className="ea-card overflow-x-auto p-4">
            <h2 className="mb-3 px-3 pt-2 text-lg font-extrabold tracking-tight">
              OPD dengan Temuan Terbanyak
            </h2>
            <table className="w-full min-w-[720px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-line text-[10.5px] font-extrabold uppercase tracking-wider text-muted">
                  <th className="px-3 py-3">OPD</th>
                  <th className="px-3 py-3 text-right">Temuan</th>
                  <th className="px-3 py-3 text-right">Rekomendasi</th>
                  <th className="px-3 py-3 text-right">Belum Selesai</th>
                  <th className="px-3 py-3 text-right">Tuntas</th>
                  <th className="px-3 py-3 text-right">Sisa Nilai</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {opd.length === 0 && (
                  <TableStateRow colSpan={6} loading={false} text="Belum ada LHP tahun ini." />
                )}
                {opd.map((o) => (
                  <tr key={`${o.nama_opd}-${o.irban_nama}`} className="hover:bg-brand-soft/40">
                    <td className="px-3 py-3.5">
                      <p className="font-bold text-ink">{o.nama_opd}</p>
                      <p className="mt-0.5 text-muted">{o.irban_nama}</p>
                    </td>
                    <td className="px-3 py-3.5 text-right font-mono">
                      {formatNumber(o.total_temuan)}
                    </td>
                    <td className="px-3 py-3.5 text-right font-mono">
                      {formatNumber(o.total_rekomendasi)}
                    </td>
                    <td className="px-3 py-3.5 text-right font-mono">
                      {formatNumber(o.belum_selesai)}
                    </td>
                    <td className="px-3 py-3.5 text-right font-mono">
                      {formatNumber(o.persen_selesai)}%
                    </td>
                    <td className="px-3 py-3.5 text-right font-mono">
                      {formatRupiah(o.sisa_rekomendasi)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </>
      )}
    </div>
  );
}
