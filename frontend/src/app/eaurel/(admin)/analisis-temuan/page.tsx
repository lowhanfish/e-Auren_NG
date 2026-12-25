"use client";

import { ErrorNotice, MockNotice } from "@/components/items/DataNotice";
import { angkaSipatuh, DeretAngka, StatusTindakLanjut, SumberBadge, SumberKosong, TabelOpd } from "../_ringkasan/components";
import { useAnalisisTemuan } from "../_ringkasan/useRingkasan";

export default function AnalisisTemuanPage() {
  const { data: result, isPending, error, refetch } = useAnalisisTemuan();
  const sumber = result?.data.sipatuh;
  const data = sumber?.data;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Analisis temuan{result && ` ${result.data.tahun}`}
          </h1>
          <p className="mt-1 text-sm text-muted">Temuan dan tunggakan rekomendasi per OPD, dari SIPATUH.</p>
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
          <DeretAngka items={angkaSipatuh(data)} />
          <section className="ea-card p-5 sm:p-6">
            <h2 className="mb-4 text-base font-semibold">Status rekomendasi</h2>
            <StatusTindakLanjut data={data} />
          </section>
          <section className="ea-card p-5 sm:p-6">
            <h2 className="mb-2 text-base font-semibold">Tunggakan per OPD</h2>
            <TabelOpd data={data} />
          </section>
        </>
      )}
    </div>
  );
}
