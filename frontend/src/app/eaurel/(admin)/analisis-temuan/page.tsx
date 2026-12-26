"use client";

import { Banknote, FileText, ListChecks, ShieldAlert } from "lucide-react";
import { ErrorNotice, MockNotice } from "@/components/items/DataNotice";
import { formatNumber, formatShortRupiah } from "@/utilities/format";
import { Metric } from "@/components/items/Metric";
import { StatusTlhpDonut, SumberBadge, SumberKosong, TabelOpd } from "../_ringkasan/components";
import { useAnalisisTemuan } from "../_ringkasan/useRingkasan";

export default function AnalisisTemuanPage() {
  const { data: result, isPending, error, refetch } = useAnalisisTemuan();
  const sumber = result?.data.sipatuh;
  const data = sumber?.data;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="ea-eyebrow">
            Integrasi Read-Only
          </p>
          <h1 className="mt-1 ea-judul">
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
            <Metric label="LHP" icon={FileText} value={formatNumber(data.metrics.total_lhp)} />
            <Metric label="Temuan" icon={ShieldAlert} nada="kuning" value={formatNumber(data.metrics.total_temuan)} />
            <Metric label="Rekomendasi" icon={ListChecks} nada="hijau" value={formatNumber(data.metrics.total_rekomendasi)} />
            <Metric label="Nilai Temuan" icon={Banknote} nada="merah" value={formatShortRupiah(data.metrics.total_nilai_temuan)} />
          </div>

          <section className="ea-card p-6">
            <h2 className="mb-4 ea-bagian">Status Rekomendasi</h2>
            <StatusTlhpDonut data={data} />
          </section>

          <section className="ea-card overflow-x-auto">
            <h2 className="px-3.5 py-4 ea-bagian">
              OPD dengan Temuan Terbanyak
            </h2>
            <TabelOpd data={data} />
          </section>
        </>
      )}
    </div>
  );
}
