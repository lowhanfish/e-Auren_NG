"use client";

import { Chart3DBar } from "@/components/charts/Chart3DBar";
import { ErrorNotice, MockNotice } from "@/components/items/DataNotice";
import {
  Metric,
  StatusTlhpDonut,
  SumberBadge,
  SumberKosong,
  TabelOpd,
} from "../../../eaurel/(admin)/_ringkasan/components";
import { formatNumber, formatShortRupiah } from "@/utilities/format";
import type { SipatuhSummary } from "../../../eaurel/(admin)/_ringkasan/types";
import { useAnalisisTemuan } from "../../../eaurel/(admin)/_ringkasan/useRingkasan";

/** Persentase per Irban dihitung dari jumlah rekomendasi, bukan rata-rata persen OPD. */
function tuntasPerIrban(data: SipatuhSummary) {
  const irban = new Map<string, { selesai: number; total: number }>();
  for (const o of data.opd_breakdown) {
    const n = irban.get(o.irban_nama) ?? { selesai: 0, total: 0 };
    irban.set(o.irban_nama, {
      selesai: n.selesai + o.selesai,
      total: n.total + o.total_rekomendasi,
    });
  }
  return [...irban]
    .filter(([, n]) => n.total > 0)
    .map(([nama, n]) => ({
      label: nama.replace("Inspektur Pembantu Wilayah", "Irban"),
      value: Math.round((n.selesai / n.total) * 1000) / 10,
    }))
    .sort((a, b) => a.label.localeCompare(b.label));
}

export default function SipatuhDashboardPage() {
  const { data: result, isPending, error, refetch } = useAnalisisTemuan();
  const sumber = result?.data.sipatuh;
  const data = sumber?.data;
  const perIrban = data ? tuntasPerIrban(data) : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand">Sumber Data LHP &amp; TLHP</p>
          <h1 className="mt-1 text-2xl font-black tracking-[-0.04em]">
            Dashboard SIPATUH{result && ` ${result.data.tahun}`}
          </h1>
        </div>
        {sumber && <SumberBadge nama="SIPATUH" sumber={sumber} isMock={result.isMock} />}
      </div>

      <MockNotice
        show={result?.isMock}
        text="Data contoh. Backend tidak terjangkau, jadi angka di halaman ini bukan data SIPATUH."
      />
      <ErrorNotice error={error} onRetry={() => refetch()} />
      {isPending && <p className="text-xs text-muted">Memuat data…</p>}
      {sumber && !data && (
        <div className="ea-card p-6">
          <SumberKosong pesan={sumber.pesan} />
        </div>
      )}

      {data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Metric
              label="LHP"
              value={formatNumber(data.metrics.total_lhp)}
              sub={`${formatNumber(data.metrics.lhp_open)} masih terbuka`}
            />
            <Metric
              label="Temuan"
              value={formatNumber(data.metrics.total_temuan)}
              sub={formatShortRupiah(data.metrics.total_nilai_temuan)}
            />
            <Metric
              label="Rekomendasi Tuntas"
              value={`${formatNumber(data.metrics.persentase_selesai)}%`}
              sub={`${formatNumber(data.metrics.rekomendasi_belum_selesai)} belum selesai`}
            />
            <Metric
              label="Sisa Nilai Rekomendasi"
              value={formatShortRupiah(data.metrics.sisa_nilai_rekomendasi)}
            />
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <section className="ea-card p-5 sm:p-6">
              <h2 className="mb-5 text-lg font-extrabold tracking-tight">Status Rekomendasi</h2>
              <StatusTlhpDonut data={data} />
            </section>
            <section className="ea-card p-5 sm:p-6">
              <h2 className="mb-5 text-lg font-extrabold tracking-tight">Penyelesaian Rekomendasi per Irban</h2>
              {perIrban.length > 0 ? (
                <Chart3DBar data={perIrban} unit="%" />
              ) : (
                <SumberKosong pesan="Belum ada rekomendasi tahun ini." />
              )}
            </section>
          </div>
          <section className="ea-card p-5 sm:p-6">
            <h2 className="mb-2 text-lg font-extrabold tracking-tight">OPD dengan Temuan Terbanyak</h2>
            <TabelOpd data={data} />
          </section>
        </>
      )}
    </div>
  );
}
