"use client";

import { formatNumber } from "@/utilities/format";
import { ErrorNotice, MockNotice } from "@/components/items/DataNotice";
import {
  Metric,
  SumberBadge,
  SumberKosong,
} from "../../../eaurel/(admin)/_ringkasan/components";
import { useDashboard } from "../../../eaurel/(admin)/_ringkasan/useRingkasan";

export default function BestiDashboardPage() {
  const { data: result, isPending, error, refetch } = useDashboard();
  const sumber = result?.data.besti;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand">Besti-Konsel · SKBT</p>
          <h1 className="mt-1 text-2xl font-black tracking-[-0.04em]">Layanan surat bebas temuan</h1>
          <p className="mt-1 text-xs text-muted">Angka sejak layanan dibuka.</p>
        </div>
        {sumber && <SumberBadge nama="Besti-Konsel" sumber={sumber} isMock={result.isMock} />}
      </div>
      <MockNotice show={result?.isMock} text="Data contoh. Backend tidak terjangkau." />
      <ErrorNotice error={error} onRetry={() => refetch()} />
      {isPending && <p className="text-xs text-muted">Memuat data…</p>}
      {sumber &&
        (sumber.data ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Metric label="Permohonan" value={formatNumber(sumber.data.total_permohonan)} />
            <Metric label="SKBT Terbit" value={formatNumber(sumber.data.surat_terbit)} />
            <Metric label="Temuan Tuntas" value={formatNumber(sumber.data.temuan_tuntas)} />
            <Metric
              label="Rata-rata Proses"
              value={
                sumber.data.rata_rata_sla_jam === null
                  ? "–"
                  : `${formatNumber(sumber.data.rata_rata_sla_jam)} jam`
              }
            />
          </div>
        ) : (
          <div className="ea-card p-6">
            <SumberKosong pesan={sumber.pesan} />
          </div>
        ))}
    </div>
  );
}
