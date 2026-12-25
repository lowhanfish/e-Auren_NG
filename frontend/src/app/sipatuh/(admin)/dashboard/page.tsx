"use client";

import { BatangMendatar } from "@/components/charts/BatangMendatar";
import { ErrorNotice, MockNotice } from "@/components/items/DataNotice";
import {
  angkaSipatuh,
  DeretAngka,
  StatusTindakLanjut,
  SumberBadge,
  SumberKosong,
  TabelOpd,
} from "../../../eaurel/(admin)/_ringkasan/components";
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
      nilai: Math.round((n.selesai / n.total) * 1000) / 10,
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
        <h1 className="text-2xl font-semibold tracking-tight">
          Tindak lanjut hasil pengawasan{result && ` ${result.data.tahun}`}
        </h1>
        {sumber && <SumberBadge nama="SIPATUH" sumber={sumber} isMock={result.isMock} />}
      </div>

      <MockNotice
        show={result?.isMock}
        text="Data contoh. Backend tidak terjangkau, jadi angka di halaman ini bukan data SIPATUH."
      />
      <ErrorNotice error={error} onRetry={() => refetch()} />
      {isPending && <p className="text-sm text-muted">Memuat data…</p>}
      {sumber && !data && (
        <div className="ea-card p-6">
          <SumberKosong pesan={sumber.pesan} />
        </div>
      )}

      {data && (
        <>
          <DeretAngka items={angkaSipatuh(data)} />
          <div className="grid gap-6 lg:grid-cols-2">
            <section className="ea-card p-5 sm:p-6">
              <h2 className="mb-5 text-base font-semibold">Status rekomendasi</h2>
              <StatusTindakLanjut data={data} />
            </section>
            <section className="ea-card p-5 sm:p-6">
              <h2 className="mb-5 text-base font-semibold">Rekomendasi tuntas per Irban</h2>
              {perIrban.length > 0 ? (
                <BatangMendatar data={perIrban} satuan="%" maks={100} />
              ) : (
                <SumberKosong pesan="Belum ada rekomendasi tahun ini." />
              )}
            </section>
          </div>
          <section className="ea-card p-5 sm:p-6">
            <h2 className="mb-2 text-base font-semibold">Tunggakan per OPD</h2>
            <TabelOpd data={data} />
          </section>
        </>
      )}
    </div>
  );
}
