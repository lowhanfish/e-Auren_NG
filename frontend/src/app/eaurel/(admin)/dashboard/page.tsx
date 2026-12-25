"use client";

import Link from "next/link";
import { BatangMendatar } from "@/components/charts/BatangMendatar";
import { GarisTren } from "@/components/charts/GarisTren";
import { ErrorNotice, MockNotice } from "@/components/items/DataNotice";
import { StatusBadge } from "@/components/items/UIPrimitives";
import { useAuthStore } from "@/store/useAuthStore";
import { formatNumber, formatShortRupiah, formatTanggalID } from "@/utilities/format";
import {
  angkaBesti,
  DeretAngka,
  StatusTindakLanjut,
  SumberBadge,
  SumberKosong,
} from "../_ringkasan/components";
import type { DashboardSummary } from "../_ringkasan/types";
import { useDashboard } from "../_ringkasan/useRingkasan";

const TONE: Record<string, "success" | "info" | "danger" | "warning"> = {
  Selesai: "success",
  DITERIMA_AUDITOR: "success",
  DRAFT_AI: "info",
  Berjalan: "info",
  Dibatalkan: "danger",
  DITOLAK_AUDITOR: "danger",
  PERLU_KLARIFIKASI: "warning",
};

const LABEL_STATUS: Record<string, string> = {
  DRAFT_AI: "Draf AI",
  DITERIMA_AUDITOR: "Diterima",
  DITOLAK_AUDITOR: "Ditolak",
  PERLU_KLARIFIKASI: "Perlu klarifikasi",
};

function perluPerhatian(d: DashboardSummary) {
  const terlambat = d.pkpt.per_status.find((s) => s.label === "Terlambat")?.jumlah ?? 0;
  const items = [
    { jumlah: terlambat, teks: "kegiatan PKPT terlambat", href: "/eaurel/pkpt" },
    { jumlah: d.draft_ai, teks: "draf audit awal menunggu telaah", href: "/eaurel/audit-ai" },
  ];
  if (d.sipatuh.data) {
    const m = d.sipatuh.data.metrics;
    items.push(
      {
        jumlah: m.rekomendasi_belum_selesai,
        teks: "rekomendasi belum selesai",
        href: "/eaurel/analisis-temuan",
      },
      { jumlah: m.lhp_open, teks: "LHP masih terbuka", href: "/sipatuh/lhp" },
    );
  }
  return items.filter((i) => i.jumlah > 0);
}

export default function EAurelDashboardPage() {
  const { data: result, error, refetch } = useDashboard();
  const role = useAuthStore((s) => s.user?.role);

  if (error) return <ErrorNotice error={error} onRetry={() => refetch()} />;
  if (!result) return <p className="text-sm text-muted">Memuat data…</p>;

  const { data, isMock } = result;
  const { pkpt, sipatuh, besti } = data;
  const perhatian = perluPerhatian(data);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Dasbor pengawasan {data.tahun}</h1>

      <MockNotice
        show={isMock}
        text="Data contoh. Backend tidak terjangkau, jadi semua angka di halaman ini bukan data sebenarnya."
      />

      <DeretAngka
        items={[
          {
            label: "Kegiatan PKPT",
            nilai: formatNumber(pkpt.total),
            ket: `Realisasi rata-rata ${formatNumber(pkpt.rata_realisasi)}%`,
          },
          { label: "Anggaran pengawasan", nilai: formatShortRupiah(pkpt.anggaran) },
          { label: "Hari-orang", nilai: formatNumber(pkpt.hari_orang) },
          {
            label: "Rekomendasi tuntas",
            nilai: sipatuh.data
              ? `${formatNumber(sipatuh.data.metrics.persentase_selesai)}%`
              : "–",
            ket: sipatuh.data
              ? `${formatNumber(sipatuh.data.metrics.rekomendasi_selesai)} dari ${formatNumber(sipatuh.data.metrics.total_rekomendasi)}`
              : sipatuh.pesan,
          },
        ]}
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <section className="ea-card p-5 sm:p-6">
          <h2 className="text-base font-semibold">Perlu perhatian</h2>
          {perhatian.length === 0 ? (
            <p className="mt-3 text-sm text-muted">Tidak ada pekerjaan yang tertunda.</p>
          ) : (
            <ul className="mt-2 divide-y divide-line">
              {perhatian.map((p) => {
                const isi = (
                  <>
                    <span className="w-12 shrink-0 text-xl font-semibold tabular-nums">
                      {formatNumber(p.jumlah)}
                    </span>
                    <span className="text-sm">{p.teks}</span>
                  </>
                );
                return (
                  <li key={p.teks}>
                    {/* Halaman tujuannya tidak dibuka untuk Bupati */}
                    {role === "BUPATI" ? (
                      <span className="flex items-baseline gap-3 py-3">{isi}</span>
                    ) : (
                      <Link
                        href={p.href}
                        className="flex items-baseline gap-3 py-3 hover:text-brand hover:underline"
                      >
                        {isi}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="ea-card p-5 sm:p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold">Tindak lanjut rekomendasi</h2>
            <SumberBadge nama="SIPATUH" sumber={sipatuh} isMock={isMock} />
          </div>
          {sipatuh.data ? (
            <StatusTindakLanjut data={sipatuh.data} />
          ) : (
            <SumberKosong pesan={sipatuh.pesan} />
          )}
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="ea-card p-5 sm:p-6">
          <h2 className="mb-5 text-base font-semibold">Kegiatan PKPT menurut jenis</h2>
          {pkpt.per_jenis.length > 0 ? (
            <BatangMendatar data={pkpt.per_jenis.map((j) => ({ label: j.label, nilai: j.jumlah }))} />
          ) : (
            <SumberKosong pesan={`Belum ada kegiatan PKPT tahun ${data.tahun}.`} />
          )}
        </section>
        <section className="ea-card p-5 sm:p-6">
          <h2 className="mb-3 text-base font-semibold">Realisasi SPJ terhadap pagu</h2>
          {data.penyerapan_spj.length > 0 ? (
            <GarisTren
              nama="Realisasi SPJ terhadap pagu per bulan"
              data={data.penyerapan_spj.map((p) => ({
                label: new Intl.DateTimeFormat("id-ID", { month: "short" }).format(
                  new Date(data.tahun, Number(p.periode.slice(5, 7)) - 1, 1),
                ),
                nilai: p.persen,
              }))}
            />
          ) : (
            <SumberKosong pesan={`Belum ada SPJ tahun ${data.tahun}.`} />
          )}
        </section>
      </div>

      <section className="ea-card p-5 sm:p-6">
        <h2 className="text-base font-semibold">Aktivitas terbaru</h2>
        {data.aktivitas.length === 0 ? (
          <p className="mt-3 text-sm text-muted">Belum ada aktivitas.</p>
        ) : (
          <ul className="mt-2 divide-y divide-line">
            {data.aktivitas.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3 text-sm">
                <span className="w-24 shrink-0 text-xs tabular-nums text-muted">
                  {formatTanggalID(a.waktu)}
                </span>
                <span className="min-w-0 flex-1 basis-60">{a.judul}</span>
                <StatusBadge
                  label={LABEL_STATUS[a.status] ?? a.status}
                  tone={TONE[a.status] ?? "neutral"}
                />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold">Layanan SKBT, sejak awal layanan</h2>
          <SumberBadge nama="Besti-Konsel" sumber={besti} isMock={isMock} />
        </div>
        {besti.data ? (
          <DeretAngka items={angkaBesti(besti.data)} />
        ) : (
          <div className="ea-card p-4">
            <SumberKosong pesan={besti.pesan} />
          </div>
        )}
      </section>
    </div>
  );
}
